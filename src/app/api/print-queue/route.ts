import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendPushToSupplier } from "@/lib/push-notifications";
import { requireAuth } from "@/lib/api-auth";
import { isDemoUser } from "@/lib/auth-utils";
import { getDemoPrintQueueResponse } from "@/lib/demo-data";

export async function GET(req: Request) {
  try {
    const { getSession } = await import("@/lib/auth-utils");
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "PENDING";

    if (isDemoUser(session.user)) {
      return NextResponse.json(
        getDemoPrintQueueResponse(status, session.user.role === "SUPPLIER")
      );
    }

    const where: { status?: string; supplierId?: string } = {};
    if (status !== "ALL") {
      where.status = status;
    }

    if (session.user.role === "SUPPLIER") {
      where.supplierId = session.user.supplierId || "INVALID";
    }

    const items = await prisma.labelPrint.findMany({
      where,
      include: { supplier: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(items);
  } catch (error: unknown) {
    console.error("GET /api/print-queue error:", error);
    return NextResponse.json({ error: "Failed to fetch print queue" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { session, response } = await requireAuth();
    if (response || !session) return response!;

    const items = await req.json(); // Array of { name, code, qty, supplierId? }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    const supplierId = session.user.supplierId;

    // Use transaction to save all items
    const result = await prisma.$transaction(
      items.map((item: { name: string; code?: string; qty: number; supplierId?: string }) => {
        const finalSupplierId = supplierId || item.supplierId;
        if (!finalSupplierId) {
          throw new Error(`Produk "${item.name}" tidak memiliki data suplier.`);
        }
        return prisma.labelPrint.create({
          data: {
            name: item.name,
            code: item.code || null,
            qty: item.qty || 1,
            supplierId: finalSupplierId,
          }
        });
      })
    );

    return NextResponse.json({ message: "Saved to queue", count: result.length });
  } catch (error: any) {
    console.error("POST /api/print-queue error:", error);
    return NextResponse.json({
      error: "Gagal menyimpan antrean",
      details: error.message
    }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { session, response } = await requireAuth();
    if (response || !session) return response!;

    const { id, status, qty, all } = await req.json();

    if (all) {
      const where: { status: string; supplierId?: string } = { status: "PENDING" };
      if (session.user.role === "SUPPLIER") {
        where.supplierId = session.user.supplierId || "INVALID";
      }

      // Fetch items before marking them as DONE to record history
      const pendingItems = await prisma.labelPrint.findMany({
        where,
        select: { name: true, code: true, qty: true, supplierId: true }
      });

      const count = await prisma.$transaction(async (tx) => {
        const updated = await tx.labelPrint.updateMany({
          where,
          data: { status: "DONE" }
        });

        // Record history grouped by supplier
        if (pendingItems.length > 0) {
          const grouped = new Map<string, { name: string; code: string | null; qty: number }[]>();
          for (const item of pendingItems) {
            const sid = item.supplierId;
            if (!grouped.has(sid)) grouped.set(sid, []);
            grouped.get(sid)!.push({ name: item.name, code: item.code, qty: item.qty });
          }

          for (const [supplierId, items] of grouped.entries()) {
            const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
            await tx.labelPrintHistory.create({
              data: {
                supplierId,
                itemCount: items.length,
                totalQty,
                items: items as any,
              }
            });
          }
        }

        return updated.count;
      });

      // Send push notification to suppliers for completed batch prints
      try {
        if (pendingItems.length > 0) {
          const groupedCount = new Map<string, number>();
          for (const item of pendingItems) {
            groupedCount.set(item.supplierId, (groupedCount.get(item.supplierId) || 0) + item.qty);
          }
          for (const [supplierId, totalQty] of groupedCount.entries()) {
            sendPushToSupplier(supplierId, {
              title: "🏷️ Barcode Selesai Dicetak",
              body: `Total ${totalQty} pcs label barcode produk Anda telah selesai dicetak.`,
              url: "/cetak",
              tag: `print-batch-${supplierId}-${Date.now()}`,
            }).catch(() => {});
          }
        }
      } catch (err) {
        console.error("Error sending push notification for batch print:", err);
      }

      return NextResponse.json({ message: "All items marked as done", count });
    }

    // Single item update
    if (status === "DONE") {
      // Fetch the item first to record history
      const item = await prisma.labelPrint.findUnique({
        where: { id },
        select: { name: true, code: true, qty: true, supplierId: true }
      });

      if (item) {
        await prisma.$transaction([
          prisma.labelPrint.update({
            where: { id },
            data: { status: "DONE" }
          }),
          prisma.labelPrintHistory.create({
            data: {
              supplierId: item.supplierId,
              itemCount: 1,
              totalQty: item.qty,
              items: [{ name: item.name, code: item.code, qty: item.qty }] as any,
            }
          })
        ]);

        // Send push notification to supplier for single item print
        try {
          sendPushToSupplier(item.supplierId, {
            title: "🏷️ Barcode Selesai Dicetak",
            body: `Label "${item.name}" (${item.qty} pcs) telah selesai dicetak.`,
            url: "/cetak",
            tag: `print-single-${item.supplierId}-${Date.now()}`,
          }).catch(() => {});
        } catch (err) {
          console.error("Error sending push notification for single print:", err);
        }

        return NextResponse.json({ message: "Marked as done and recorded in history" });
      }
    }

    const updated = await prisma.labelPrint.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(qty !== undefined && { qty: parseInt(qty) })
      }
    });

    // Auto-cleanup old items asynchronously without blocking the response
    if (all || status === "DONE") {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const startOfYesterday = new Date(startOfToday);
      startOfYesterday.setDate(startOfYesterday.getDate() - 1);

      prisma.labelPrint.deleteMany({
        where: {
          status: "DONE",
          createdAt: { lt: startOfToday }
        }
      }).catch((cleanupErr) => {
        console.error("Auto-cleanup labelPrint error in PUT:", cleanupErr);
      });

      prisma.labelPrintHistory.deleteMany({
        where: {
          completedAt: { lt: startOfYesterday }
        }
      }).catch((cleanupErr) => {
        console.error("Auto-cleanup labelPrintHistory error in PUT:", cleanupErr);
      });
    }

    return NextResponse.json(updated);
  } catch (error: unknown) {
    console.error("PUT /api/print-queue error:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { session, response } = await requireAuth();
    if (response || !session) return response!;

    const { id, all } = await req.json();

    if (all) {
      const where: { status: string; supplierId?: string } = { status: "PENDING" };
      if (session.user.role === "SUPPLIER") {
        where.supplierId = session.user.supplierId || "INVALID";
      }
      await prisma.labelPrint.deleteMany({ where });
    } else {
      await prisma.labelPrint.delete({ where: { id } });
    }

    return NextResponse.json({ message: "Deleted" });
  } catch (error: unknown) {
    console.error("DELETE /api/print-queue error:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
