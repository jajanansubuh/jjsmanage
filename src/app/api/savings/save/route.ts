import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { revalidatePath } from "next/cache";
import { sendPushToSupplier, formatRupiah } from "@/lib/push-notifications";

export async function POST(req: Request) {
  try {
    const { session, response } = await requireAuth();
    if (response) return response;

    const body = await req.json();
    const isEdit = Boolean(body.isEdit);
    const data: {
      supplierId: string;
      startDate: string;
      endDate: string;
      tabungan: number;
      savingsDate?: string;
      savingsNoteNumber?: string;
    }[] = body.data;

    if (!Array.isArray(data) || data.length === 0) {
      return NextResponse.json({ error: "Data tabungan kosong" }, { status: 400 });
    }

    // Filter: hanya proses supplier yang menabung (tabungan > 0)
    // Jika dalam mode edit (isEdit), proses juga supplier yang tabungannya diubah ke 0 untuk unbind
    const itemsToProcess = isEdit
      ? data
      : data.filter((item) => Number(item.tabungan || 0) > 0);

    if (itemsToProcess.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada mitra dengan tabungan > 0 untuk disimpan" },
        { status: 400 }
      );
    }

    await prisma.$transaction(
      async (tx) => {
        // 1. Kumpulkan seluruh ID supplier unik yang akan diproses
        const supplierIds = Array.from(new Set(itemsToProcess.map((item) => item.supplierId)));

        // 2. Ambil rentang tanggal
        const dates = itemsToProcess
          .map((item) => ({
            start: new Date(item.startDate),
            end: new Date(item.endDate),
          }))
          .filter((d) => !isNaN(d.start.getTime()) && !isNaN(d.end.getTime()));

        const minStart =
          dates.length > 0
            ? new Date(Math.min(...dates.map((d) => d.start.getTime())))
            : new Date();
        minStart.setHours(0, 0, 0, 0);

        const maxEnd =
          dates.length > 0
            ? new Date(Math.max(...dates.map((d) => d.end.getTime())))
            : new Date();
        maxEnd.setHours(23, 59, 59, 999);

        const noteNumbers = Array.from(
          new Set(
            itemsToProcess
              .map((item) => item.savingsNoteNumber)
              .filter(Boolean) as string[]
          )
        );

        // 3. Tarik seluruh laporan transaksi yang relevan dalam 1 kali query batch
        const allReports = await tx.consignmentReport.findMany({
          where: {
            supplierId: { in: supplierIds },
            OR: [
              ...(noteNumbers.length > 0
                ? [{ savingsNoteNumber: { in: noteNumbers } }]
                : []),
              {
                date: {
                  gte: minStart,
                  lte: maxEnd,
                },
              },
            ],
          },
          orderBy: { date: "asc" },
        });

        // Kelompokkan laporan per supplierId di memori
        const reportsBySupplier = new Map<string, typeof allReports>();
        for (const r of allReports) {
          const list = reportsBySupplier.get(r.supplierId) || [];
          list.push(r);
          reportsBySupplier.set(r.supplierId, list);
        }

        const reportUpdates: Promise<any>[] = [];
        const supplierUpdates: Promise<any>[] = [];

        // 4. Hitung kalkulasi tabungan dan penyesuaian saldo di memori
        for (const item of itemsToProcess) {
          const reports = reportsBySupplier.get(item.supplierId) || [];
          if (reports.length === 0) continue;

          let totalAdjustment = 0;
          let totalValidatedAdjustment = 0;
          const inputTabungan = Math.max(0, Number(item.tabungan || 0));

          for (let i = 0; i < reports.length; i++) {
            const report = reports[i];
            const isFirst = i === 0;

            const sc = Number(report.serviceCharge || 0);
            const kukuluban = Number(report.kukuluban || 0);
            // Tabungan ditempatkan pada laporan pertama dari supplier tersebut
            const tabungan = isFirst ? inputTabungan : 0;

            const cost = Number(report.cost);
            const barcode = Number(report.barcode);
            const oldProfit80 = Number(report.profit80);

            const newProfit80 = cost - (barcode + sc + kukuluban + tabungan);
            const adjustment = newProfit80 - oldProfit80;
            totalAdjustment += adjustment;
            if (report.isValidated) {
              totalValidatedAdjustment += adjustment;
            }

            const hasSavings = tabungan > 0;
            const updatedSavingsDate = hasSavings
              ? item.savingsDate
                ? new Date(item.savingsDate)
                : new Date()
              : null;
            const updatedNoteNumber = hasSavings
              ? item.savingsNoteNumber || null
              : null;

            reportUpdates.push(
              tx.consignmentReport.update({
                where: { id: report.id },
                data: {
                  tabungan: tabungan,
                  profit80: newProfit80,
                  savingsDate: updatedSavingsDate,
                  savingsNoteNumber: updatedNoteNumber,
                },
              })
            );
          }

          if (totalAdjustment !== 0 || totalValidatedAdjustment !== 0) {
            const supplierDataToUpdate: any = {};
            if (totalAdjustment !== 0) {
              supplierDataToUpdate.balance = { increment: totalAdjustment };
            }
            if (totalValidatedAdjustment !== 0) {
              supplierDataToUpdate.validatedBalance = {
                increment: totalValidatedAdjustment,
              };
            }
            supplierUpdates.push(
              tx.supplier.update({
                where: { id: item.supplierId },
                data: supplierDataToUpdate,
              })
            );
          }
        }

        // 5. Jalankan update secara paralel
        await Promise.all(reportUpdates);
        await Promise.all(supplierUpdates);
      },
      {
        timeout: 30000, // 30 detik sudah lebih dari cukup karena telah dioptimasi
      }
    );

    revalidatePath("/savings");
    revalidatePath("/potongan");
    revalidatePath("/reports");
    revalidatePath("/master");
    revalidatePath("/");

    // Send push notification to suppliers for updated savings
    try {
      for (const item of itemsToProcess) {
        if (Number(item.tabungan || 0) > 0) {
          const supplier = await prisma.supplier.findUnique({
            where: { id: item.supplierId },
            select: { name: true, balance: true },
          });
          if (supplier) {
            await sendPushToSupplier(item.supplierId, {
              title: "🪙 Tabungan Berhasil Disimpan",
              body: `Tabungan: ${formatRupiah(item.tabungan)}\nSaldo Terkini: ${formatRupiah(supplier.balance)}`,
              url: "/savings",
              tag: `savings-${item.supplierId}-${Date.now()}`,
            });
          }
        }
      }
    } catch (pushErr) {
      console.error("Error sending push notification for savings:", pushErr);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/savings/save error:", error);
    return NextResponse.json(
      {
        error: "Gagal memperbarui tabungan",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
