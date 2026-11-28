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
    const data: {
      supplierId: string;
      startDate: string;
      endDate: string;
      serviceCharge: number;
      kukuluban: number;
      tabungan: number;
      deductionDate?: string;
      deductionNoteNumber?: string;
    }[] = body.data;

    if (!Array.isArray(data) || data.length === 0) {
      return NextResponse.json({ error: "Data potongan kosong" }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      for (const item of data) {
        // 1. Find all reports for this supplier in the range
        const start = new Date(item.startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(item.endDate);
        end.setHours(23, 59, 59, 999);

        const reports = await tx.consignmentReport.findMany({
          where: {
            supplierId: item.supplierId,
            date: {
              gte: start,
              lte: end
            }
          },
          orderBy: { date: 'asc' }
        });

        if (reports.length === 0) continue;

        // 2. Aggregate deductions and calculate total adjustment for the supplier
        let totalAdjustment = 0;
        let totalValidatedAdjustment = 0;

        for (let i = 0; i < reports.length; i++) {
          const report = reports[i];
          const isFirst = i === 0;

          const sc = isFirst ? (item.serviceCharge ?? Number(report.serviceCharge || 0)) : 0;
          const kukuluban = isFirst ? (item.kukuluban ?? Number(report.kukuluban || 0)) : 0;
          // Preserve existing tabungan on report
          const tabungan = Number(report.tabungan || 0);

          // New Profit80 calculation for this specific report
          const cost = Number(report.cost);
          const barcode = Number(report.barcode);
          const oldProfit80 = Number(report.profit80);
          
          const newProfit80 = cost - (barcode + sc + kukuluban + tabungan);
          const adjustment = newProfit80 - oldProfit80;
          totalAdjustment += adjustment;
          if (report.isValidated) {
            totalValidatedAdjustment += adjustment;
          }

          // Update this report
          await tx.consignmentReport.update({
            where: { id: report.id },
            data: {
              serviceCharge: sc,
              kukuluban: kukuluban,
              profit80: newProfit80,
              deductionDate: item.deductionDate ? new Date(item.deductionDate) : null,
              deductionNoteNumber: item.deductionNoteNumber || null
            }
          });
        }

        // 3. Update supplier balance ONCE per supplier (Efficiency)
        if (totalAdjustment !== 0 || totalValidatedAdjustment !== 0) {
          const supplierDataToUpdate: any = {};
          if (totalAdjustment !== 0) {
            supplierDataToUpdate.balance = { increment: totalAdjustment };
          }
          if (totalValidatedAdjustment !== 0) {
            supplierDataToUpdate.validatedBalance = { increment: totalValidatedAdjustment };
          }
          await tx.supplier.update({
            where: { id: item.supplierId },
            data: supplierDataToUpdate
          });
        }
      }
    }, {
      timeout: 60000 // 60 seconds timeout for potentially large batch updates
    });

    revalidatePath("/potongan");
    revalidatePath("/reports");
    revalidatePath("/master");
    revalidatePath("/");

    // Send push notification to suppliers for deductions
    try {
      for (const item of data) {
        const sc = Number(item.serviceCharge || 0);
        const kukuluban = Number(item.kukuluban || 0);
        const totalDeduction = sc + kukuluban;

        if (totalDeduction > 0) {
          const supplier = await prisma.supplier.findUnique({
            where: { id: item.supplierId },
            select: { name: true, balance: true },
          });
          if (supplier) {
            const parts: string[] = [];
            if (sc > 0) parts.push(`Service Charge: ${formatRupiah(sc)}`);
            if (kukuluban > 0) parts.push(`Kukuluban: ${formatRupiah(kukuluban)}`);
            parts.push(`Saldo Terkini: ${formatRupiah(supplier.balance)}`);

            await sendPushToSupplier(item.supplierId, {
              title: "✂️ Potongan Biaya Diperbarui",
              body: parts.join("\n"),
              url: "/potongan",
              tag: `deduction-${item.supplierId}-${Date.now()}`,
            });
          }
        }
      }
    } catch (pushErr) {
      console.error("Error sending push notification for deductions:", pushErr);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/deductions/save error:", error);
    return NextResponse.json({
      error: "Gagal memperbarui potongan",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
