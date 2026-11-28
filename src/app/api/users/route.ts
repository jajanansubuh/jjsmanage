import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/api-auth";

export async function GET() {
  try {
    const { response } = await requireAdmin();
    if (response) return response;

    const users = await prisma.user.findMany({
      include: {
        supplier: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    // Remove passwords from response
    const safeUsers = users.map(user => {
      const { password, ...safeUser } = user;
      return safeUser;
    });

    return NextResponse.json(safeUsers);
  } catch (error) {
    console.error("List Users Error:", error);
    return NextResponse.json({ error: "Gagal mengambil daftar user" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { response } = await requireAdmin();
    if (response) return response;

    const data = await req.json();
    const { username, password, name, role, supplierId, permissions } = data;

    if (!username || !password) {
      return NextResponse.json({ error: "Username dan password wajib diisi" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json({ error: "Username sudah digunakan" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let userPermissions = Array.isArray(permissions) ? [...permissions] : [];
    if (role === "SUPPLIER" && userPermissions.length > 0 && !userPermissions.includes("/panduan")) {
      userPermissions.push("/panduan");
    }

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        plainPassword: password,
        name,
        role: role || "ADMIN",
        supplierId: supplierId || null,
        permissions: userPermissions,
      },
    });

    const { password: _, ...safeUser } = user;
    return NextResponse.json(safeUser);
  } catch (error) {
    console.error("Create User Error:", error);
    return NextResponse.json({ error: "Gagal membuat user" }, { status: 500 });
  }
}
