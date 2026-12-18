import "server-only";
import { headers } from "next/headers";

export type PageMeta = {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  next_page: number | null;
  previous_page: number | null;
};

export type ApiResult<T> =
  | { ok: true; status: number; message: string; data: T; meta?: PageMeta }
  | { ok: false; status: number; message: string; retryAfter?: number };

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  json?: unknown;
  accessToken?: string;
  revalidate?: number; // seconds; omit for no caching
};

function messageFrom(body: unknown, fallback: string): string {
  const b = body as { message?: unknown; detail?: unknown } | null;
  if (typeof b?.message === "string" && b.message) return b.message;
  if (typeof b?.detail === "string" && b.detail) return b.detail;
  return fallback;
}

export async function api<T>(path: string, opts: Options = {}): Promise<ApiResult<T>> {
  const base = process.env.API_URL;
  if (!base) throw new Error("API_URL is not set");

  const incoming = await headers();
  const reqHeaders: Record<string, string> = { Accept: "application/json" };
  if (opts.json !== undefined) reqHeaders["Content-Type"] = "application/json";
  if (opts.accessToken) reqHeaders.Authorization = `Bearer ${opts.accessToken}`;
  const forwarded = incoming.get("x-forwarded-for");
  if (forwarded) reqHeaders["X-Forwarded-For"] = forwarded;

  try {
    const res = await fetch(base + path, {
      method: opts.method ?? (opts.json !== undefined ? "POST" : "GET"),
      headers: reqHeaders,
      body: opts.json !== undefined ? JSON.stringify(opts.json) : undefined,
      ...(opts.revalidate
        ? { next: { revalidate: opts.revalidate } }
        : { cache: "no-store" as const }),
    });

    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      // non-JSON body; fall through to generic messages
    }

    if (res.ok) {
      const env = body as { message?: string; data: T; meta?: PageMeta | null };
      return { ok: true, status: res.status, message: env?.message ?? "", data: env?.data, meta: env?.meta ?? undefined };
    }
    const retry = Number(res.headers.get("Retry-After"));
    return {
      ok: false,
      status: res.status,
      message: messageFrom(body, "Something went wrong."),
      retryAfter: retry > 0 ? retry : undefined,
    };
  } catch {
    return { ok: false, status: 0, message: "Can't reach the server. Check your connection and try again." };
  }
}