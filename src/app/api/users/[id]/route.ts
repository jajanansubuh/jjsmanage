import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { encrypt } from "@/lib/auth-utils";
import { requireAdmin } from "@/lib/api-auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, response } = await requireAdmin();
    if (response || !session) return response!;

    const { id } = await params;
    const data = await req.json();
    const { username, password, name, role, supplierId, permissions } = data;

    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    }

    if (username && username !== existingUser.username) {
      const duplicate = await prisma.user.findUnique({ where: { username } });
      if (duplicate) {
        return NextResponse.json({ error: "Username sudah digunakan" }, { status: 400 });
      }
    }

    let userPermissions = Array.isArray(permissions) ? [...permissions] : [];
    if (role === "SUPPLIER" && userPermissions.length > 0 && !userPermissions.includes("/panduan")) {
      userPermissions.push("/panduan");
    }

    const updateData: any = {
      username,
      name,
      role,
      supplierId: supplierId || null,
      permissions: userPermissions,
    };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
      updateData.plainPassword = password;
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    const { password: _, ...safeUser } = updatedUser;

    if (session.user.id === id) {
      try {
        const expires = new Date(Date.now() + 2 * 60 * 60 * 1000);
        const newSessionToken = await encrypt({
          ...session,
          user: {
            ...session.user,
            username: safeUser.username,
            name: safeUser.name,
            role: safeUser.role,
          },
          expires,
        });

        const cookieStore = await cookies();
        cookieStore.set("session", newSessionToken, {
          expires,
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          path: "/",
        });
      } catch (sessionErr) {
        console.error("[User Update] Failed to update session cookie:", sessionErr);
      }
    }

    return NextResponse.json(safeUser);
  } catch (error) {
    console.error("Update User Error:", error);
    return NextResponse.json({ error: "Gagal memperbarui user" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, response } = await requireAdmin();
    if (response || !session) return response!;

    const { id } = await params;

    // Prevent deleting self
    if (session.user.id === id) {
      return NextResponse.json({ error: "Tidak dapat menghapus akun sendiri" }, { status: 400 });
    }

    await prisma.user.delete({ where: { id } });

    return NextResponse.json({ message: "User berhasil dihapus" });
  } catch (error) {
    console.error("Delete User Error:", error);
    return NextResponse.json({ error: "Gagal menghapus user" }, { status: 500 });
  }
}
