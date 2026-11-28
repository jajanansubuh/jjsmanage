import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { sendPushToAllSuppliers, sendPushToSupplier, sendPushToUser } from "@/lib/push-notifications";

export async function POST(req: Request) {
  try {
    const { session, response } = await requireAuth();
    if (response || !session) return response!;

    const { supplierId, id: userId, name, username, role } = session.user;
    const isAdmin = role?.toUpperCase() === "ADMIN";

    let body = {};
    try {
      body = await req.json();
    } catch {
      // empty body is allowed
    }

    const target = (body as any)?.target;

    // If Admin is requesting, default target is ALL SUPPLIERS
    if (isAdmin && target !== "self") {
      const result = await sendPushToAllSuppliers({
        title: "🔔 Tes Notifikasi JJS Manage",
        body: "Halo Mitra, koneksi push notifikasi handphone Anda telah terverifikasi aktif!",
        url: "/payouts",
      });

      if (result.total === 0) {
        return NextResponse.json(
          {
            error: "Belum ada handphone suplier yang mengaktifkan notifikasi. Minta suplier untuk mengaktifkan notifikasi di HP mereka terlebih dahulu.",
            result,
          },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: `Tes notifikasi berhasil dikirim ke ${result.sent} perangkat handphone suplier!`,
        result,
      });
    }

    // Individual test (e.g. self)
    const displayName = name || username || "Pengguna";
    let result = { sent: 0, failed: 0 };

    if (supplierId) {
      result = await sendPushToSupplier(supplierId, {
        title: "🔔 Tes Notifikasi JJS Manage",
        body: `Halo ${displayName}, notifikasi HP Anda sudah aktif dan berhasil terhubung!`,
        url: "/payouts",
      });
    } else {
      result = await sendPushToUser(userId, {
        title: "🔔 Tes Notifikasi JJS Manage",
        body: `Halo ${displayName}, notifikasi HP Anda sudah aktif dan berhasil terhubung!`,
        url: "/",
      });
    }

    if (result.sent === 0) {
      return NextResponse.json(
        {
          error: "Perangkat ini belum terdaftar untuk menerima notifikasi. Silakan klik 'Aktifkan Notifikasi di HP Ini' terlebih dahulu.",
          result,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Notifikasi tes berhasil dikirim ke ${result.sent} perangkat.`,
      result,
    });
  } catch (error: any) {
    console.error("POST /api/push/test error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim notifikasi tes", details: error.message },
      { status: 500 }
    );
  }
}
