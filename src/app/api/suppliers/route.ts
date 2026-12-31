import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-auth";
import { isDemoUser } from "@/lib/auth-utils";
import { DEMO_SUPPLIERS } from "@/lib/demo-data";

export async function GET() {
  try {
    const { session, response } = await requireAdmin({ allowDemo: true });
    if (response) return response;

    if (isDemoUser(session?.user)) {
      return NextResponse.json(DEMO_SUPPLIERS);
    }

    const suppliers = await prisma.supplier.findMany({
      include: {
        users: {
          select: {
            id: true,
            isCredentialsChanged: true
          }
        }
      },
      orderBy: { updatedAt: "desc" },
    });
    
    const formattedSuppliers = suppliers.map(s => ({
      ...s,
      balance: Number(s.balance),
      validatedBalance: Number(s.validatedBalance)
    }));
    
    return NextResponse.json(formattedSuppliers);
  } catch (error: unknown) {
    console.error("GET /api/suppliers error:", error);
    // Jika gagal dengan include, coba ambil data dasar saja
    try {
      const basicSuppliers = await prisma.supplier.findMany({
        orderBy: { updatedAt: "desc" },
      });
      const formattedBasicSuppliers = basicSuppliers.map(s => ({
        ...s,
        balance: Number(s.balance),
        validatedBalance: Number(s.validatedBalance)
      }));
      return NextResponse.json(formattedBasicSuppliers);
    } catch (innerError) {
      console.error("GET /api/suppliers inner error:", innerError);
      return NextResponse.json([], { status: 500 });
    }
  }
}

export async function POST(req: Request) {
  try {
    const { response } = await requireAdmin();
    if (response) return response;

    const body = (await req.json()) as { name?: string; ownerName?: string; phone?: string; bankName?: string; accountNumber?: string };
    const { name, ownerName, phone, bankName, accountNumber } = body ?? {};
    if (!name) return NextResponse.json({ error: "Nama UMKM is required" }, { status: 400 });

    const supplier = await prisma.supplier.create({
      data: { 
        name, 
        ownerName, 
        phone: phone?.trim() || null,
        bankName,
        accountNumber,
        balance: 0,
        validatedBalance: 0
      },
    });
    return NextResponse.json(supplier);
  } catch (error: unknown) {
    console.error(error);
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Failed to create supplier", details: message }, { status: 500 });
  }
}
