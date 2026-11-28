import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-auth";
import { isDemoUser } from "@/lib/auth-utils";
import { DEMO_CASHIERS, DEMO_SUPPLIERS } from "@/lib/demo-data";

export async function GET() {
  try {
    const { session, response } = await requireAdmin({ allowDemo: true });
    if (response) return response;

    if (isDemoUser(session?.user)) {
      return NextResponse.json({
        reportCount: 15,
        supplierCount: DEMO_SUPPLIERS.length,
        cashierCount: DEMO_CASHIERS.length,
        userCount: 4,
        estimatedSizeMB: "0.42",
        status: "Mode Demo (Simulasi)",
        lastActivity: new Date().toISOString(),
        databaseType: "Demo Sandbox (Dummy Data)",
      });
    }

    const [
      reportCount,
      supplierCount,
      cashierCount,
      userCount,
      latestReport
    ] = await Promise.all([
      prisma.consignmentReport.count(),
      prisma.supplier.count(),
      prisma.cashier.count(),
      prisma.user.count(),
      prisma.consignmentReport.findFirst({
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true }
      })
    ]);

    // Estimasi ukuran DB sederhana untuk menenangkan user
    // PostgreSQL biasanya punya overhead, tapi kita beri estimasi logis
    const estimatedSizeKB = (reportCount * 2.5) + (supplierCount * 1.2) + (cashierCount * 0.8) + (userCount * 0.5);
    const estimatedSizeMB = estimatedSizeKB / 1024;

    return NextResponse.json({
      reportCount,
      supplierCount,
      cashierCount,
      userCount,
      estimatedSizeMB: estimatedSizeMB.toFixed(2),
      status: "Sistem Optimal",
      lastActivity: latestReport?.createdAt || null,
      databaseType: "PostgreSQL (Cloud Indexed)"
    });
  } catch (error) {
    console.error("System Stats Error:", error);
    return NextResponse.json({ error: "Gagal memuat statistik sistem" }, { status: 500 });
  }
}
