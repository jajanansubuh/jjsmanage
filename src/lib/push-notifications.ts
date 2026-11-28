import { sendNotification, setVapidDetails } from "web-push";
import prisma from "@/lib/prisma";

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
const vapidSubject = process.env.VAPID_SUBJECT || "mailto:admin@jjsmanage.com";

if (vapidPublicKey && vapidPrivateKey) {
  try {
    setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
  } catch (err) {
    console.error("Failed to set VAPID details for web-push:", err);
  }
}

export interface NotificationPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
  icon?: string;
  badge?: string;
  sound?: string;
}

export interface PushSubscriptionRecord {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  userId: string | null;
  supplierId: string | null;
  userAgent?: string | null;
}

/**
 * Format currency to IDR string (e.g. Rp 150.000)
 */
export function formatRupiah(amount: number | string | { toString(): string } | null | undefined): string {
  if (amount === null || amount === undefined) return "Rp 0";
  const num = typeof amount === "number" ? amount : Number(amount.toString());
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(isNaN(num) ? 0 : num);
}

/**
 * Send push notification to all active devices registered for a specific supplier
 */
export async function sendPushToSupplier(
  supplierId: string,
  payload: NotificationPayload
): Promise<{ sent: number; failed: number }> {
  if (!vapidPublicKey || !vapidPrivateKey) {
    console.warn("VAPID keys not configured, skipping push notification.");
    return { sent: 0, failed: 0 };
  }

  try {
    const subscriptions: PushSubscriptionRecord[] = await prisma.pushSubscription.findMany({
      where: { supplierId },
    });

    if (!subscriptions || subscriptions.length === 0) {
      return { sent: 0, failed: 0 };
    }

    const payloadString = JSON.stringify({
      title: payload.title,
      body: payload.body,
      url: payload.url || "/payouts",
      tag: payload.tag || `jjs-supplier-${supplierId}-${Date.now()}`,
      icon: payload.icon || "/icon-192x192.png",
      badge: payload.badge || "/favicon-32x32.png",
      sound: payload.sound || "/sounds/notification.wav",
    });

    let sent = 0;
    let failed = 0;

    await Promise.allSettled(
      subscriptions.map(async (sub: PushSubscriptionRecord) => {
        const pushConfig = {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth,
          },
        };

        try {
          await sendNotification(pushConfig, payloadString);
          sent++;
        } catch (error: any) {
          failed++;
          console.error(`Failed to send push to subscription ${sub.id}:`, error?.statusCode || error?.message);
          // 404 (Not Found) or 410 (Gone) means subscription is expired or unsubscribed
          if (error?.statusCode === 404 || error?.statusCode === 410) {
            await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => { });
          }
        }
      })
    );

    return { sent, failed };
  } catch (error) {
    console.error("sendPushToSupplier error:", error);
    return { sent: 0, failed: 0 };
  }
}

/**
 * Send push notification to a specific user by userId
 */
export async function sendPushToUser(
  userId: string,
  payload: NotificationPayload
): Promise<{ sent: number; failed: number }> {
  if (!vapidPublicKey || !vapidPrivateKey) {
    return { sent: 0, failed: 0 };
  }

  try {
    const subscriptions: PushSubscriptionRecord[] = await prisma.pushSubscription.findMany({
      where: { userId },
    });

    if (!subscriptions || subscriptions.length === 0) {
      return { sent: 0, failed: 0 };
    }

    const payloadString = JSON.stringify({
      title: payload.title,
      body: payload.body,
      url: payload.url || "/",
      tag: payload.tag || `jjs-user-${userId}-${Date.now()}`,
      icon: payload.icon || "/icon-192x192.png",
      badge: payload.badge || "/favicon-32x32.png",
      sound: payload.sound || "/sounds/notification.wav",
    });

    let sent = 0;
    let failed = 0;

    await Promise.allSettled(
      subscriptions.map(async (sub: PushSubscriptionRecord) => {
        try {
          await sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            payloadString
          );
          sent++;
        } catch (error: any) {
          failed++;
          if (error?.statusCode === 404 || error?.statusCode === 410) {
            await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => { });
          }
        }
      })
    );

    return { sent, failed };
  } catch (error) {
    console.error("sendPushToUser error:", error);
    return { sent: 0, failed: 0 };
  }
}

/**
 * Send broadcast push notification to all devices registered to suppliers
 */
export async function sendPushToAllSuppliers(
  payload: NotificationPayload
): Promise<{ sent: number; failed: number; total: number }> {
  if (!vapidPublicKey || !vapidPrivateKey) {
    return { sent: 0, failed: 0, total: 0 };
  }

  try {
    const subscriptions: PushSubscriptionRecord[] = await prisma.pushSubscription.findMany({
      where: {
        OR: [
          { supplierId: { not: null } },
          { user: { role: "SUPPLIER" } },
        ],
      },
    });

    if (!subscriptions || subscriptions.length === 0) {
      return { sent: 0, failed: 0, total: 0 };
    }

    const payloadString = JSON.stringify({
      title: payload.title,
      body: payload.body,
      url: payload.url || "/payouts",
      tag: payload.tag || `jjs-broadcast-${Date.now()}`,
      icon: payload.icon || "/icon-192x192.png",
      badge: payload.badge || "/favicon-32x32.png",
      sound: payload.sound || "/sounds/notification.wav",
    });

    let sent = 0;
    let failed = 0;

    await Promise.allSettled(
      subscriptions.map(async (sub: PushSubscriptionRecord) => {
        try {
          await sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            payloadString
          );
          sent++;
        } catch (error: any) {
          failed++;
          if (error?.statusCode === 404 || error?.statusCode === 410) {
            await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => { });
          }
        }
      })
    );

    return { sent, failed, total: subscriptions.length };
  } catch (error) {
    console.error("sendPushToAllSuppliers error:", error);
    return { sent: 0, failed: 0, total: 0 };
  }
}

/**
 * Get statistics on registered push devices
 */
export async function getPushStats() {
  try {
    const [supplierDevices, adminDevices] = await Promise.all([
      prisma.pushSubscription.count({
        where: {
          OR: [
            { supplierId: { not: null } },
            { user: { role: "SUPPLIER" } },
          ],
        },
      }),
      prisma.pushSubscription.count({
        where: {
          user: { role: "ADMIN" },
        },
      }),
    ]);

    return {
      supplierDevices: Number(supplierDevices || 0),
      adminDevices: Number(adminDevices || 0),
    };
  } catch (err) {
    console.error("getPushStats error:", err);
    return { supplierDevices: 0, adminDevices: 0 };
  }
}

