import { NextResponse } from "next/server";
import { DEMO_READ_ONLY_MESSAGE, getSession, isDemoUser } from "@/lib/auth-utils";

interface AuthOptions {
  allowDemo?: boolean;
}

export async function requireAuth(options: AuthOptions = {}) {
  const session = await getSession();

  if (!session?.user) {
    return {
      session: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (!options.allowDemo && isDemoUser(session.user)) {
    return {
      session,
      response: NextResponse.json({ error: DEMO_READ_ONLY_MESSAGE }, { status: 403 }),
    };
  }

  return { session, response: null };
}

export async function requireAdmin(options: AuthOptions = {}) {
  const session = await getSession();

  if (!session?.user) {
    return {
      session: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (session.user.role?.toUpperCase() !== "ADMIN") {
    return {
      session,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  if (!options.allowDemo && isDemoUser(session.user)) {
    return {
      session,
      response: NextResponse.json({ error: DEMO_READ_ONLY_MESSAGE }, { status: 403 }),
    };
  }

  return { session, response: null };
}

/**
 * Guard for Server Actions that mutate state.
 * Rejects unauthenticated users and any demoakun/read-only sessions.
 */
export async function requireNonDemoAction() {
  const session = await getSession();

  if (!session?.user) {
    return {
      session: null,
      error: "Sesi tidak valid. Silakan login terlebih dahulu.",
    };
  }

  if (isDemoUser(session.user)) {
    return {
      session: null,
      error: DEMO_READ_ONLY_MESSAGE,
    };
  }

  return { session, error: null };
}
