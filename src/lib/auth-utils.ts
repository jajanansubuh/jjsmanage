import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const secretKey = process.env.JWT_SECRET;

if (!secretKey) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be set in production");
  }

  console.warn("JWT_SECRET is not set. Using a development-only session secret.");
}

const resolvedSecretKey = secretKey || "development_session_secret_do_not_use_in_production";
const key = new TextEncoder().encode(resolvedSecretKey);

export async function encrypt(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("2h")
    .sign(key);
}

export async function decrypt(input: string): Promise<any> {
  const { payload } = await jwtVerify(input, key, {
    algorithms: ["HS256"],
  });
  return payload;
}

export const DEMO_READ_ONLY_MESSAGE =
  "Mode Demo (Read-Only): Anda tidak dapat menambah, mengubah, atau menghapus data di JjsManage.";

export interface SessionUser {
  id: string;
  username: string;
  name: string | null;
  role: string;
  actualRole?: string;
  isDemo?: boolean;
  supplierId: string | null;
  permissions?: string[];
}

export function isDemoUser(
  user?: { isDemo?: boolean; role?: string | null; actualRole?: string | null } | null
): boolean {
  if (!user) return false;
  return (
    user.isDemo === true ||
    user.actualRole?.toUpperCase() === "DEMOAKUN" ||
    user.role?.toUpperCase() === "DEMOAKUN"
  );
}

export async function login(formData: FormData) {
  // logic will be in server actions
}

export async function getSession() {
  const session = (await cookies()).get("session")?.value;
  if (!session) return null;
  return await decrypt(session);
}

export async function updateSession(request: NextRequest) {
  const session = request.cookies.get("session")?.value;
  if (!session) return;

  // Refresh the session so it doesn't expire
  const parsed = await decrypt(session);
  parsed.expires = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours
  const res = NextResponse.next();
  res.cookies.set({
    name: "session",
    value: await encrypt(parsed),
    httpOnly: true,
    expires: parsed.expires,
  });
  return res;
}
