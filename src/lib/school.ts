import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { api } from "./api";
import { resolveTenant, type Tenant } from "./tenant";

export type PublicSchool = { name: string; subdomain: string };

export async function currentTenant(): Promise<Tenant> {
  const h = await headers();
  // Used for routing and branding only; isolation is enforced by the token's school_id.
  const host = h.get("x-forwarded-host") ?? h.get("host");
  return resolveTenant(host, process.env.BASE_DOMAIN ?? "localhost");
}

const lookup = cache((subdomain: string) =>
  api<PublicSchool>(`/public/schools/${encodeURIComponent(subdomain)}`, { revalidate: 60 }),
);

export async function loadSchool(subdomain: string): Promise<PublicSchool> {
  const res = await lookup(subdomain);
  if (res.ok) return res.data;
  if (res.status === 404) notFound();
  throw new Error(res.message);
}

export async function portalUrl(subdomain: string): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const port = host.split(":")[1];
  const proto = h.get("x-forwarded-proto") ?? (process.env.NODE_ENV === "production" ? "https" : "http");
  return `${proto}://${subdomain}.${process.env.BASE_DOMAIN ?? "localhost"}${port ? ":" + port : ""}`;
}
