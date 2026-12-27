import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { getAdminAuthConfig } from "@/lib/env";
import { loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid login details." },
        { status: 400 }
      );
    }

    const { email, passwordHash, secret } = getAdminAuthConfig();
    const inputEmail = parsed.data.email.toLowerCase();

    const emailMatches = inputEmail === email;
    const passwordValid = await verifyPassword(parsed.data.password, passwordHash);

    if (!emailMatches || !passwordValid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken(email, secret);
    const response = NextResponse.json({
      authenticated: true,
      email,
    });
    attachSessionCookie(response, token);
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentication service error.";
    console.error("Admin login error:", message);
    return NextResponse.json(
      { error: "Admin login is not configured on the server." },
      { status: 500 }
    );
  }
}

