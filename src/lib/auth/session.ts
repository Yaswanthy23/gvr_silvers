import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminAuthConfig } from "../env";
import type { AdminSession } from "../types";

export const ADMIN_COOKIE_NAME = "gvr_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

function signPayload(payloadB64: string, secret: string): string {
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function createSessionToken(email: string, secret: string, nowMs = Date.now()): string {
  const payload: AdminSession = {
    email: email.toLowerCase(),
    issuedAt: Math.floor(nowMs / 1000),
    expiresAt: Math.floor(nowMs / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const signature = signPayload(payloadB64, secret);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined | null,
  secret: string,
  nowMs = Date.now()
): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, signatureB64] = parts;
  if (!payloadB64 || !signatureB64) return null;

  const expectedSig = signPayload(payloadB64, secret);
  const actualBuf = Buffer.from(signatureB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(payloadB64)) as AdminSession;
    const nowSec = Math.floor(nowMs / 1000);
    if (!parsed.email || typeof parsed.expiresAt !== "number" || parsed.expiresAt <= nowSec) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function attachSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const { secret, email } = getAdminAuthConfig();
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    const session = verifySessionToken(token, secret);
    if (!session || session.email !== email) return null;
    return session;
  } catch {
    return null;
  }
}

export async function requireAdminApi(): Promise<
  { session: AdminSession; errorResponse: null } | { session: null; errorResponse: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Please sign in to the GVR Admin Dashboard." },
        { status: 401 }
      ),
    };
  }
  return { session, errorResponse: null };
}

