import "server-only";
import { cookies } from "next/headers";

export const ACCESS = "sl_access";
export const REFRESH = "sl_refresh";

export type Claims = {
  sub: string;
  school_id?: string | null;
  role: string;
  kind: "staff" | "student" | "parent" | "platform_admin";
  exp: number;
};

export type SessionState =
  | { status: "signed-in"; accessToken: string; claims: Claims }
  | { status: "needs-refresh" }
  | { status: "signed-out" };

// Unverified decode, for UX only. The API verifies every token.
export function decodeClaims(token: string): Claims | null {
  try {
    return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

export async function setTokens(access: string, refresh: string) {
  const jar = await cookies();
  const base = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
  const a = decodeClaims(access);
  const r = decodeClaims(refresh);
  // No `domain`: host-only cookies keep each school's session on its own subdomain.
  jar.set(ACCESS, access, { ...base, expires: a ? new Date(a.exp * 1000) : undefined });
  jar.set(REFRESH, refresh, { ...base, expires: r ? new Date(r.exp * 1000) : undefined });
}

export async function clearTokens() {
  const jar = await cookies();
  jar.delete(ACCESS);
  jar.delete(REFRESH);
}

export async function readSession(): Promise<SessionState> {
  const jar = await cookies();
  const access = jar.get(ACCESS)?.value;
  if (access) {
    const claims = decodeClaims(access);
    if (claims && claims.exp * 1000 > Date.now() + 10_000) {
      return { status: "signed-in", accessToken: access, claims };
    }
  }
  return jar.get(REFRESH)?.value ? { status: "needs-refresh" } : { status: "signed-out" };
}