import { NextRequest, NextResponse } from "next/server";
import { decrypt, DEMO_READ_ONLY_MESSAGE, isDemoUser } from "@/lib/auth-utils";
import { logUserActivity } from "@/lib/activity-logger";

// List of public routes that don't require authentication
const publicRoutes = ["/login"];

interface MaintenanceStatus {
  enabled: boolean;
  message: string;
  estimatedFinish: string | null;
}

let edgeCachedStatus: MaintenanceStatus | null = null;
let edgeCacheExpiresAt = 0;
const CACHE_DURATION_MS = 5000; // 5 seconds in-memory Edge cache

async function fetchMaintenanceStatus(): Promise<MaintenanceStatus> {
  const now = Date.now();
  if (edgeCachedStatus && edgeCacheExpiresAt > now) {
    return edgeCachedStatus;
  }

  try {
    // Always query local loopback instead of public domain to avoid Cloudflare Tunnel hairpin loops
    const localPort = process.env.PORT || "3000";
    const res = await fetch(`http://127.0.0.1:${localPort}/api/maintenance/status`, {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });

    if (res.ok) {
      const data = (await res.json()) as MaintenanceStatus;
      edgeCachedStatus = data;
      edgeCacheExpiresAt = Date.now() + CACHE_DURATION_MS;
      return data;
    }
  } catch {
    // Silent fallback when fetching maintenance status fails or times out
  }

  // Safe fallback if the status API fails or db is down
  return edgeCachedStatus ?? {
    enabled: false,
    message: "System is under maintenance.",
    estimatedFinish: null,
  };
}

export default async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Standard static assets and system endpoint bypasses
  const isBypass =
    path === "/maintenance" ||
    path === "/favicon.ico" ||
    path === "/robots.txt" ||
    path === "/manifest.json" ||
    path === "/site.webmanifest" ||
    path === "/sw.js" ||
    path.startsWith("/api/telegram/webhook") ||
    path.startsWith("/api/maintenance/status") ||
    path.startsWith("/_next") ||
    path.startsWith("/sounds/") ||
    /\.(?:png|jpg|jpeg|gif|svg|ico|webp|json|webmanifest|js|css|map|wav|mp3|ogg)$/.test(path);

  if (isBypass) {
    return NextResponse.next();
  }

  const maintenance = await fetchMaintenanceStatus();

  if (maintenance.enabled) {
    const cookie = req.cookies.get("session")?.value;
    const session = cookie ? await decrypt(cookie).catch(() => null) : null;
    const isAdmin = session?.user?.role?.toUpperCase() === "ADMIN" && !isDemoUser(session?.user);

    if (!isAdmin) {
      if (path.startsWith("/api")) {
        return NextResponse.json(
          {
            success: false,
            message: maintenance.message || "System is under maintenance.",
          },
          { status: 503 }
        );
      }
      return NextResponse.redirect(new URL("/maintenance", req.nextUrl));
    }
  }

  const isPublicRoute = publicRoutes.includes(path);

  // Get session from cookies
  const cookie = req.cookies.get("session")?.value;
  const session = cookie ? await decrypt(cookie).catch(() => null) : null;

  // Record user activity for live monitor
  const clientIp =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1";
  logUserActivity(
    clientIp,
    session?.user
      ? {
        ...session.user,
        role: isDemoUser(session.user)
          ? `DEMOAKUN (${session.user.role})`
          : session.user.role,
      }
      : null,
    path
  );

  // Redirect to /login if the user is not authenticated and trying to access a protected route
  if (!isPublicRoute && !session) {
    if (path.startsWith("/api")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  // Redirect to / if the user is authenticated and trying to access /login
  if (isPublicRoute && session) {
    const homePath = session?.user?.role?.toUpperCase() === "SUPPLIER" ? "/deposits" : "/";
    return NextResponse.redirect(new URL(homePath, req.nextUrl));
  }

  // Demo Account (DEMOAKUN): Strictly read-only across all API routes and block sensitive endpoints
  if (session?.user && isDemoUser(session.user) && path.startsWith("/api")) {
    const method = req.method.toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
      return NextResponse.json(
        { error: DEMO_READ_ONLY_MESSAGE },
        { status: 403 }
      );
    }

    const sensitiveDemoBlockedGetPaths = [
      "/api/backup",
      "/api/print-queue/recover-history",
      "/api/admin/maintenance",
    ];
    const isSensitiveUserList =
      path === "/api/users" ||
      (path.startsWith("/api/users/") && !path.startsWith("/api/users/profile"));

    if (
      isSensitiveUserList ||
      sensitiveDemoBlockedGetPaths.some((p) => path.startsWith(p))
    ) {
      return NextResponse.json(
        { error: "Akses data sensitif dibatasi pada Mode Demo." },
        { status: 403 }
      );
    }
  }

  // Supplier Role Based Access Control
  if (session?.user?.role?.toUpperCase() === "SUPPLIER") {
    const allowedPaths = ['/deposits', '/settings', '/payouts', '/savings', '/produk', '/cetak', '/potongan', '/panduan'];

    // Protect UI routes
    if (path === '/' || (!allowedPaths.includes(path) && !path.startsWith('/api'))) {
      return NextResponse.redirect(new URL('/deposits', req.nextUrl));
    }

    // Protect API routes
    if (path.startsWith('/api')) {
      const allowedApiPaths = [
        '/api/reports',
        '/api/users/profile',
        '/api/auth',
        '/api/savings',
        '/api/stats',
        '/api/print-queue',
        '/api/products',
        '/api/deductions',
        '/api/push',
        '/api/payouts',
      ];
      const isAllowedApi = allowedApiPaths.some(p => path.startsWith(p));
      if (!isAllowedApi) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|json|webmanifest|js|css|map)).*)",
  ],
};
