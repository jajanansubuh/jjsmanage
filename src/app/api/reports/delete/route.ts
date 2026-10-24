import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/api-auth";
import { revalidatePath } from "next/cache";

export async function POST(req: Request) {
  try {
    const { response } = await requireAdmin();
    if (response) return response;

    const { noteNumber, type, username, password } = await req.json();

    // 1. Validate credentials against database
    const user = await prisma.user.findFirst({
      where: { 
        username: username,
      }
    });

    if (!user) {
      return NextResponse.json({ error: "Username tidak ditemukan" }, { status: 401 });
    }

    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Akun tidak memiliki akses admin" }, { status: 403 });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json({ error: "Password salah" }, { status: 401 });
    }

    const isSavings = type === "savings" || (type !== "transaction" && noteNumber?.startsWith("TAB-"));

    if (isSavings) {
      // Find all reports under this savings note number
      const reports = await prisma.consignmentReport.findMany({
        where: {
          OR: [
            { savingsNoteNumber: noteNumber },
            { noteNumber: noteNumber, tabungan: { gt: 0 } }
          ]
        }
      });

      if (reports.length === 0) {
        return NextResponse.json({ error: "Data tabungan tidak ditemukan" }, { status: 404 });
      }

      await prisma.$transaction(async (tx: any) => {
        const supplierAdjustments = new Map<string, { balance: number; validatedBalance: number }>();

        for (const report of reports) {
          const tabunganAmount = Number(report.tabungan || 0);
          const cost = Number(report.cost);
          const barcode = Number(report.barcode);
          const sc = Number(report.serviceCharge || 0);
          const kukuluban = Number(report.kukuluban || 0);
          const oldProfit80 = Number(report.profit80);

          // Profit80 restored without tabungan
          const newProfit80 = cost - (barcode + sc + kukuluban);
          const adjustment = newProfit80 - oldProfit80;

          await tx.consignmentReport.update({
            where: { id: report.id },
            data: {
              tabungan: 0,
              profit80: newProfit80,
              savingsDate: null,
              savingsNoteNumber: null
            }
          });

          if (adjustment !== 0) {
            const current = supplierAdjustments.get(report.supplierId) || { balance: 0, validatedBalance: 0 };
            current.balance += adjustment;
            if (report.isValidated) {
              current.validatedBalance += adjustment;
            }
            supplierAdjustments.set(report.supplierId, current);
          }
        }

        // Apply balance refunds to suppliers
        for (const [supplierId, adj] of supplierAdjustments.entries()) {
          const dataToUpdate: any = {};
          if (adj.balance !== 0) {
            dataToUpdate.balance = { increment: adj.balance };
          }
          if (adj.validatedBalance !== 0) {
            dataToUpdate.validatedBalance = { increment: adj.validatedBalance };
          }
          if (Object.keys(dataToUpdate).length > 0) {
            await tx.supplier.update({
              where: { id: supplierId },
              data: dataToUpdate
            });
          }
        }
      }, {
        timeout: 30000,
      });

      revalidatePath("/reports");
      revalidatePath("/savings");
      revalidatePath("/potongan");
      revalidatePath("/deposits");
      revalidatePath("/");

      return NextResponse.json({ success: true, message: "Nota tabungan berhasil dihapus" });
    }

    // Default: Delete transaction reports
    // 2. Find all reports under this note number to get the refund amounts
    const reports = await prisma.consignmentReport.findMany({
      where: { noteNumber: noteNumber }
    });

    if (reports.length === 0) {
      return NextResponse.json({ error: "Data transaksi tidak ditemukan" }, { status: 404 });
    }

    // 3. Start a transaction to delete and update balances
    await prisma.$transaction(async (tx: any) => {
      // For each report, we need to subtract the profit80 from the supplier's balance
      for (const report of reports) {
        const dataToUpdate: any = {
          balance: { decrement: report.profit80 }
        };
        if (report.isValidated) {
          dataToUpdate.validatedBalance = { decrement: report.profit80 };
        }
        await tx.supplier.update({
          where: { id: report.supplierId },
          data: dataToUpdate
        });
      }

      // 4. Delete the reports
      await tx.consignmentReport.deleteMany({
        where: { noteNumber: noteNumber }
      });
    }, {
      timeout: 30000,
    });

    revalidatePath("/reports");
    revalidatePath("/savings");
    revalidatePath("/potongan");
    revalidatePath("/deposits");
    revalidatePath("/");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete error:", error);
    return NextResponse.json({ error: "Gagal menghapus data" }, { status: 500 });
  }
}
