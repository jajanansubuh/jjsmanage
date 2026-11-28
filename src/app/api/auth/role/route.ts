import { NextResponse } from "next/server";
import { getSession, isDemoUser } from "@/lib/auth-utils";

export async function GET() {
  const session = await getSession();
  return NextResponse.json({ 
    role: session?.user?.role || null,
    actualRole: session?.user?.actualRole || session?.user?.role || null,
    isDemo: isDemoUser(session?.user),
    username: session?.user?.username || null,
    name: session?.user?.name || null,
    supplierId: session?.user?.supplierId || null 
  });
}
