import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getSession, encrypt, isDemoUser } from "@/lib/auth-utils";
import { requireAuth } from "@/lib/api-auth";

interface ProfileUpdateBody {
  username?: string | null;
  password?: string | null;
}

export async function PUT(req: Request) {
  try {
    const { session, response } = await requireAuth();
    if (response || !session) return response!;

    const body = (await req.json()) as ProfileUpdateBody;
    const { username, password } = body ?? {};
    const userId = session.user.id;

    console.log(`[Profile Update] Attempting update for user ID: ${userId}, new username: ${username}`);

    if (!userId) {
      return NextResponse.json({ error: "User ID tidak ditemukan dalam sesi" }, { status: 400 });
    }

    if (!username && !password) {
      return NextResponse.json({ error: "Tidak ada data yang diubah" }, { status: 400 });
    }

    const updateData: Partial<{ username: string; password: string; plainPassword: string; isCredentialsChanged: boolean }> = {};

    if (username) {
      // Check if username already exists for other users
      const existing = await prisma.user.findFirst({
        where: {
          username,
          NOT: { id: userId }
        }
      });
      if (existing) {
        return NextResponse.json({ error: "Username sudah digunakan" }, { status: 400 });
      }
      updateData.username = username;
    }

    if (password) {
      try {
        console.log("[Profile Update] Hashing new password...");
        updateData.password = await bcrypt.hash(password, 10);
        updateData.plainPassword = password;
        console.log("[Profile Update] Password hashed successfully.");
      } catch (hashError) {
        console.error("[Profile Update] Password hashing failed:", hashError);
        return NextResponse.json({ error: "Gagal memproses password" }, { status: 500 });
      }
    }

    // Set isCredentialsChanged to true if supplier
    if (session.user.role === "SUPPLIER") {
      updateData.isCredentialsChanged = true;
    }

    try {
      console.log("[Profile Update] Updating database with data:", JSON.stringify(updateData));
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: updateData,
      });
      console.log("[Profile Update] Database updated successfully.");

      // Refresh session cookie with the updated username
      try {
        const expires = new Date(Date.now() + 2 * 60 * 60 * 1000);
        const newSessionToken = await encrypt({
          ...session,
          user: {
            ...session.user,
            username: updatedUser.username,
            name: updatedUser.name,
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
        console.error("[Profile Update] Failed to update session cookie:", sessionErr);
      }

      return NextResponse.json({
        message: "Profil berhasil diperbarui",
        user: {
          id: updatedUser.id,
          username: updatedUser.username,
          isCredentialsChanged: updatedUser.isCredentialsChanged
        }
      });
    } catch (dbError: unknown) {
      console.error("[Profile Update] Database update failed:", dbError);
      const message = dbError instanceof Error ? dbError.message : String(dbError);
      return NextResponse.json({
        error: "Gagal memperbarui database",
        details: message
      }, { status: 500 });
    }
  } catch (error: unknown) {
    console.error("Profile Update Overall Error:", error);
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({
      error: "Gagal memperbarui profil",
      details: message
    }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (isDemoUser(session.user)) {
      return NextResponse.json({
        id: session.user.id,
        username: session.user.username,
        name: session.user.name,
        role: session.user.role,
        actualRole: "DEMOAKUN",
        isDemo: true,
        isCredentialsChanged: true,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        isCredentialsChanged: true
      }
    });

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data profil" }, { status: 500 });
  }
}
