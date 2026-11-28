import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";

export async function POST(req: Request) {
  try {
    const { session, response } = await requireAuth();
    if (response || !session) return response!;

    const body = await req.json();
    const { endpoint, keys, userAgent } = body;

    if (!endpoint || !keys?.p256dh || !keys?.auth) {
      return NextResponse.json({ error: "Data subscription tidak valid" }, { status: 400 });
    }

    const userId = session.user.id;
    const supplierId = session.user.supplierId || null;

    // Upsert subscription based on endpoint
    const subscription = await prisma.pushSubscription.upsert({
      where: { endpoint },
      create: {
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        userId,
        supplierId,
        userAgent: userAgent || null,
      },
      update: {
        p256dh: keys.p256dh,
        auth: keys.auth,
        userId,
        supplierId,
        userAgent: userAgent || null,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, subscriptionId: subscription.id });
  } catch (error: any) {
    console.error("POST /api/push/subscribe error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan push subscription", details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { response } = await requireAuth();
    if (response) return response;

    const body = await req.json();
    const { endpoint } = body;

    if (endpoint) {
      await prisma.pushSubscription.deleteMany({
        where: { endpoint },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE /api/push/subscribe error:", error);
    return NextResponse.json({ error: "Gagal menghapus subscription" }, { status: 500 });
  }
}

