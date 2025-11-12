import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminSessionToken, validateAdminCredentials } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 422 });
    }

    if (!validateAdminCredentials(email, password)) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    const sessionMs = Number(process.env.ADMIN_SESSION_DURATION_MS ?? 1000 * 60 * 60 * 12);
    const maxAgeSeconds = Math.floor(sessionMs / 1000);
    const token = createAdminSessionToken(email);
    const response = NextResponse.json({ data: { email } });

    const cookieStore = cookies();
    cookieStore.set("admin-auth", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: maxAgeSeconds,
    });

    return response;
  } catch (error) {
    console.error("Admin login failed", error);
    return NextResponse.json({ error: "Unable to login right now." }, { status: 500 });
  }
}
