import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-auth";
import { isDemoUser } from "@/lib/auth-utils";
import { DEMO_CASHIERS } from "@/lib/demo-data";

export async function GET() {
  try {
    const { session, response } = await requireAdmin({ allowDemo: true });
    if (response) return response;

    if (isDemoUser(session?.user)) {
      return NextResponse.json(DEMO_CASHIERS);
    }

    const cashiers = await prisma.cashier.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(cashiers);
  } catch {
    return NextResponse.json({ error: "Failed to fetch cashiers" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { response } = await requireAdmin();
    if (response) return response;

    const { name, code } = await req.json();
    if (!name || !code) return NextResponse.json({ error: "Name and code are required" }, { status: 400 });

    const cashier = await prisma.cashier.create({
      data: { name, code },
    });
    return NextResponse.json(cashier);
  } catch {
    return NextResponse.json({ error: "Failed to create cashier" }, { status: 500 });
  }
}
