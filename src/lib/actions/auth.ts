"use server";
// Auth actions

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { encrypt, getSession, isDemoUser } from "@/lib/auth-utils";
import { DEMO_SUPPLIER_ID } from "@/lib/demo-data";

export type DemoMode = "ADMIN" | "SUPPLIER";

async function setSessionCookie(userPayload: {
  id: string;
  username: string;
  name: string | null;
  role: string;
  actualRole: string;
  isDemo: boolean;
  supplierId: string | null;
  permissions: string[];
}) {
  const expires = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours
  const session = await encrypt({
    user: userPayload,
    expires,
  });

  const cookieStore = await cookies();
  cookieStore.set("session", session, {
    expires,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function loginAction(prevState: any, formData: FormData) {
  let targetRedirect = "/";

  try {
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;
    const requestedDemoMode = (formData.get("demoMode") as string | null)?.toUpperCase();

    if (!username || !password) {
      return { error: "Username dan password wajib diisi" };
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return { error: "Username atau password salah" };
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return { error: "Username atau password salah" };
    }

    const actualRole = user.role.toUpperCase();
    const isDemo = actualRole === "DEMOAKUN";

    let effectiveRole = actualRole;
    let effectiveSupplierId = user.supplierId || null;

    if (isDemo) {
      const mode: DemoMode =
        requestedDemoMode === "SUPPLIER"
          ? "SUPPLIER"
          : requestedDemoMode === "ADMIN"
          ? "ADMIN"
          : user.supplierId
          ? "SUPPLIER"
          : "ADMIN";

      effectiveRole = mode;
      // Never leak real supplier data or real supplierId into demo mode
      effectiveSupplierId = mode === "SUPPLIER" ? DEMO_SUPPLIER_ID : null;
      targetRedirect = mode === "SUPPLIER" ? "/deposits" : "/";
    }

    // Create session
    let userPermissions = Array.isArray(user.permissions) ? (user.permissions as string[]) : [];
    // Only append /panduan if the user has non-empty granular permissions
    if (!isDemo && effectiveRole === "SUPPLIER" && userPermissions.length > 0 && !userPermissions.includes("/panduan")) {
      userPermissions = [...userPermissions, "/panduan"];
    }

    await setSessionCookie({
      id: user.id,
      username: user.username,
      name: user.name,
      role: effectiveRole,
      actualRole,
      isDemo,
      supplierId: effectiveSupplierId,
      permissions: isDemo ? [] : userPermissions,
    });
  } catch (error) {
    console.error("Login Action Error:", error);
    return { error: "Terjadi kesalahan pada server saat login" };
  }

  // Redirect MUST be called outside the try/catch block in some Next.js versions
  redirect(targetRedirect);
}

export async function demoLoginAction(mode: DemoMode) {
  const targetMode: DemoMode = mode === "SUPPLIER" ? "SUPPLIER" : "ADMIN";

  try {
    const supplierId = targetMode === "SUPPLIER" ? DEMO_SUPPLIER_ID : null;
    const displayName =
      targetMode === "SUPPLIER"
        ? "Demo Supplier (UMKM Kue Subuh Nusantara)"
        : "Demo Admin (Read-Only)";

    await setSessionCookie({
      id: targetMode === "SUPPLIER" ? "demo-supplier" : "demo-admin",
      username: targetMode === "SUPPLIER" ? "demo_supplier" : "demo_admin",
      name: displayName,
      role: targetMode,
      actualRole: "DEMOAKUN",
      isDemo: true,
      supplierId,
      permissions: [],
    });
  } catch (error) {
    console.error("Demo Login Action Error:", error);
    return { error: "Gagal memulai sesi demo" };
  }

  redirect(targetMode === "SUPPLIER" ? "/deposits" : "/");
}

export async function switchDemoModeAction(mode: DemoMode) {
  const session = await getSession();
  if (!session?.user || !isDemoUser(session.user)) {
    redirect("/login");
  }

  const targetMode: DemoMode = mode === "SUPPLIER" ? "SUPPLIER" : "ADMIN";
  const supplierId = targetMode === "SUPPLIER" ? DEMO_SUPPLIER_ID : null;
  const displayName =
    targetMode === "SUPPLIER"
      ? "Demo Supplier (UMKM Kue Subuh Nusantara)"
      : "Demo Admin (Read-Only)";

  await setSessionCookie({
    id: session.user.id || (targetMode === "SUPPLIER" ? "demo-supplier" : "demo-admin"),
    username: session.user.username || (targetMode === "SUPPLIER" ? "demo_supplier" : "demo_admin"),
    name: displayName,
    role: targetMode,
    actualRole: "DEMOAKUN",
    isDemo: true,
    supplierId,
    permissions: [],
  });

  redirect(targetMode === "SUPPLIER" ? "/deposits" : "/");
}

export async function logoutAction() {
  (await cookies()).set("session", "", { expires: new Date(0), path: "/" });
  redirect("/login");
}
