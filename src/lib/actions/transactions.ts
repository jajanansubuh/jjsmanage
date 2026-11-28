"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { saveTransactionSchema, SaveTransactionData } from "@/lib/validations/transaction";
import { sendPushToSupplier, formatRupiah } from "@/lib/push-notifications";
import { requireNonDemoAction } from "@/lib/api-auth";

// Helper: Normalize product name
const normalizeProductName = (val: string | null | undefined) =>
  String(val || "")
    .trim()
    .toUpperCase()
    .replace(/[.,\-\s]+$/, "")
    .replace(/\s+/g, " ");

// Helper: Auto-sync products from report items to Product master
async function syncProductsFromReportItems(
  tx: any,
  supplierId: string,
  items: any[]
) {
  if (!Array.isArray(items) || items.length === 0) return;

  const productNames = new Set<string>();
  items.forEach((item: any) => {
    const name = String(item.name || "").trim();
    if (name) {
      productNames.add(normalizeProductName(name));
    }
  });

  // For each product name, ensure it exists in Product master
  for (const name of productNames) {
    if (!name) continue;

    const existing = await tx.product.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
        supplierId,
      },
    });

    if (!existing) {
      await tx.product.create({
        data: {
          name,
          supplierId,
        },
      });
    }
  }
}

export async function saveTransactionAction(rawData: any) {
  try {
    const auth = await requireNonDemoAction();
    if (auth.error) {
      return { error: auth.error };
    }

    // 1. Zod Validation
    const validationResult = saveTransactionSchema.safeParse(rawData);
    if (!validationResult.success) {
      const errorMessages = validationResult.error.issues.map((err: any) => err.message).join(", ");
      return { error: "Validasi gagal", details: errorMessages };
    }

    const data: SaveTransactionData = validationResult.data;

    const validRows = data.rows.filter(
      (r) => r.supplierId && (r.revenue > 0 || r.cost > 0 || r.barcode > 0 || (r.items && r.items.length > 0))
    );

    if (validRows.length === 0) {
      return { error: "Tidak ada data transaksi untuk disimpan" };
    }

    // Verify all suppliers exist
    const supplierIds = validRows.map((r) => r.supplierId);
    const existingSuppliers = await prisma.supplier.findMany({
      where: { id: { in: supplierIds } },
      select: { id: true },
    });

    if (existingSuppliers.length !== new Set(supplierIds).size) {
      return { error: "Beberapa suplier tidak valid atau tidak ditemukan di database." };
    }

    const targetDate = data.date ? new Date(data.date) : new Date();

    // 3. Pre-calculate new balance additions per supplier
    const newBalanceMap = new Map<string, number>();
    for (const r of validRows) {
      const profit = Number(r.profit80) || 0;
      newBalanceMap.set(
        r.supplierId,
        (newBalanceMap.get(r.supplierId) || 0) + profit
      );
    }

    await prisma.$transaction(
      async (tx) => {
        // 1. If edit mode, delete old records and reverse balances
        if (data.isEditMode && data.editNoteNumber) {
          const oldReports = await tx.consignmentReport.findMany({
            where: { noteNumber: data.editNoteNumber },
          });

          if (oldReports.length > 0) {
            const oldBalanceMap = new Map<string, number>();
            const oldValidatedBalanceMap = new Map<string, number>();
            for (const report of oldReports) {
              const profit80 = typeof report.profit80 === 'object' && report.profit80 !== null && 'toNumber' in report.profit80 
                ? (report.profit80 as any).toNumber() 
                : Number(report.profit80);

              oldBalanceMap.set(
                report.supplierId,
                (oldBalanceMap.get(report.supplierId) || 0) + profit80
              );

              if (report.isValidated) {
                oldValidatedBalanceMap.set(
                  report.supplierId,
                  (oldValidatedBalanceMap.get(report.supplierId) || 0) + profit80
                );
              }
            }

            for (const [supplierId, totalProfit] of oldBalanceMap) {
              const totalValidatedProfit = oldValidatedBalanceMap.get(supplierId) || 0;
              const updateData: any = {
                balance: { decrement: totalProfit }
              };
              if (totalValidatedProfit !== 0) {
                updateData.validatedBalance = { decrement: totalValidatedProfit };
              }

              await tx.supplier.update({
                where: { id: supplierId },
                data: updateData,
              });
            }

            await tx.consignmentReport.deleteMany({
              where: { noteNumber: data.editNoteNumber },
            });
          }
        }

        // 2. Insert new records
        for (const r of validRows) {
          // Sync products from report items to Product master
          await syncProductsFromReportItems(tx, r.supplierId, r.items || []);

          await tx.consignmentReport.create({
            data: {
              supplierId: r.supplierId,
              noteNumber: data.noteNumber,
              date: targetDate,
              revenue: Number(r.revenue) || 0,
              profit80: Number(r.profit80) || 0,
              profit20: Number(r.profit20) || 0,
              barcode: Number(r.barcode) || 0,
              cost: Number(r.cost) || 0,
              serviceCharge: Number(r.serviceCharge) || 0,
              kukuluban: Number(r.kukuluban) || 0,
              tabungan: Number(r.tabungan) || 0,
              notes: data.notes || null,
              items: r.items || [],
            },
          });
        }

        // 3. Update new balances
        for (const [supplierId, totalProfit] of newBalanceMap) {
          await tx.supplier.update({
            where: { id: supplierId },
            data: { balance: { increment: totalProfit } },
          });
        }
      },
      {
        timeout: 30000,
      }
    );

    revalidatePath("/transactions");
    revalidatePath("/reports");
    revalidatePath("/master");
    revalidatePath("/");

    // Send push notification to involved suppliers
    try {
      for (const [supplierId, profit] of newBalanceMap) {
        const supplier = await prisma.supplier.findUnique({
          where: { id: supplierId },
          select: { name: true, balance: true },
        });

        if (supplier) {
          const balanceNum = Number(supplier.balance);
          await sendPushToSupplier(supplierId, {
            title: "💰 Transaksi Baru Berhasil Diinput",
            body: `Nota: ${data.noteNumber || "-"}\nBagi Hasil: ${formatRupiah(profit)}\nSaldo Terkini: ${formatRupiah(balanceNum)}`,
            url: "/payouts",
            tag: `tx-${data.noteNumber}-${supplierId}`,
          });
        }
      }
    } catch (pushErr) {
      console.error("Error sending push notifications for transaction:", pushErr);
    }

    return { success: true, noteNumber: data.noteNumber };
  } catch (error) {
    console.error("saveTransactionAction error:", error);
    return {
      error: "Gagal menyimpan transaksi",
      details: error instanceof Error ? error.message : String(error),
    };
  }
}
