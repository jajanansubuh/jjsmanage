import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { getPushStats } from "@/lib/push-notifications";
import { isDemoUser } from "@/lib/auth-utils";

export async function GET() {
  try {
    const { session, response } = await requireAuth({ allowDemo: true });
    if (response) return response;

    if (isDemoUser(session?.user)) {
      return NextResponse.json({
        supplierDevices: 3,
        adminDevices: 1,
      });
    }

    const stats = await getPushStats();
    return NextResponse.json(stats);
  } catch (error: any) {
    console.error("GET /api/push/stats error:", error);
    return NextResponse.json({ error: "Gagal memuat statistik push", details: error.message }, { status: 500 });
  }
}

