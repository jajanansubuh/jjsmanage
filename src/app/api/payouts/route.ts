import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendPushToSupplier, formatRupiah } from "@/lib/push-notifications";
import { requireAdmin } from "@/lib/api-auth";
import { isDemoUser } from "@/lib/auth-utils";
import { getDemoPayoutsResponse } from "@/lib/demo-data";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let supplierId = searchParams.get("supplierId");

    const { getSession } = await import("@/lib/auth-utils");
    const session = await getSession();

    if (isDemoUser(session?.user)) {
      return NextResponse.json(
        getDemoPayoutsResponse(session?.user?.role === "SUPPLIER", supplierId)
      );
    }

    if (session?.user?.role === "SUPPLIER") {
      supplierId = session.user.supplierId;
    }

    if (!supplierId && session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Supplier ID is required" }, { status: 400 });
    }

    const whereClause: any = {};
    if (supplierId) whereClause.supplierId = supplierId;

    const payouts = await prisma.supplierPayout.findMany({
      where: whereClause,
      include: { supplier: true },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(payouts);
  } catch (error) {
    console.error("GET /api/payouts error:", error);
    return NextResponse.json({ error: "Failed to fetch payouts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { response } = await requireAdmin();
    if (response) return response;

    const { supplierId, amount, notes, date } = await request.json();

    if (!supplierId || !amount) {
      return NextResponse.json({ error: "Supplier ID and amount are required" }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create payout record
      const payout = await tx.supplierPayout.create({
        data: {
          supplierId,
          amount: parseFloat(amount),
          notes,
          date: date ? new Date(date) : new Date(),
        },
      });

      // 2. Decrease supplier balance and validatedBalance
      await tx.supplier.update({
        where: { id: supplierId },
        data: {
          balance: { decrement: parseFloat(amount) },
          validatedBalance: { decrement: parseFloat(amount) },
        },
      });

      return payout;
    });

    // Send push notification to supplier for payout
    try {
      const supplier = await prisma.supplier.findUnique({
        where: { id: supplierId },
        select: { name: true, balance: true },
      });
      if (supplier) {
        await sendPushToSupplier(supplierId, {
          title: "💸 Pencairan Saldo Berhasil",
          body: `Pencairan: ${formatRupiah(amount)}\nSisa Saldo: ${formatRupiah(supplier.balance)}`,
          url: "/payouts",
          tag: `payout-${supplierId}-${Date.now()}`,
        });
      }
    } catch (pushErr) {
      console.error("Error sending push notification for payout:", pushErr);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/payouts error:", error);
    return NextResponse.json({ error: "Failed to create payout" }, { status: 500 });
  }
}
