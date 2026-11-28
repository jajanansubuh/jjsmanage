import fs from "fs/promises";
import path from "path";

export interface ActiveUserRecord {
  ip: string;
  username: string;
  name: string;
  role: string;
  path: string;
  lastSeen: number;
}

const logFilePath = path.join(process.cwd(), "active_users.json");
const activeRecords = new Map<string, ActiveUserRecord>();

let isWriting = false;
let hasPendingWrite = false;

async function flushToDisk() {
  if (isWriting) {
    hasPendingWrite = true;
    return;
  }
  isWriting = true;
  hasPendingWrite = false;

  try {
    // Keep active records within last 2 hours
    const cutoff = Date.now() - 2 * 60 * 60 * 1000;
    for (const [key, record] of activeRecords.entries()) {
      if (record.lastSeen < cutoff) {
        activeRecords.delete(key);
      }
    }

    const list = Array.from(activeRecords.values()).sort(
      (a, b) => b.lastSeen - a.lastSeen
    );

    await fs.writeFile(logFilePath, JSON.stringify(list, null, 2), "utf8");
  } catch {
    // Silent fail for logging errors
  } finally {
    isWriting = false;
    if (hasPendingWrite) {
      setTimeout(flushToDisk, 1500);
    }
  }
}

export function logUserActivity(
  ip: string,
  user: { username?: string; name?: string; role?: string } | null,
  reqPath: string
) {
  try {
    const key = user?.username ? `user:${user.username}` : `ip:${ip}`;
    activeRecords.set(key, {
      ip,
      username: user?.username || "-",
      name: user?.name || user?.username || "Tamu / Belum Login",
      role: user?.role || "-",
      path: reqPath,
      lastSeen: Date.now(),
    });

    flushToDisk().catch(() => {});
  } catch {
    // Ignore logging errors
  }
}

