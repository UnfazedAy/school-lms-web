export type Tenant =
  | { kind: "school"; subdomain: string }
  | { kind: "platform" }
  | { kind: "none" };

const RESERVED = new Set([
  "www", "api", "app", "mail", "static", "assets", "cdn", "docs", "status", "support", "help",
  "login", "dashboard", "staging", "dev", "test", "smtp", "billing", "portal", "platform",
  "parents", "localhost",
]);
const VALID = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;

export function resolveTenant(host: string | null, baseDomain: string): Tenant {
  if (!host) return { kind: "none" };
  const hostname = host.split(":")[0].toLowerCase();
  const suffix = "." + baseDomain.toLowerCase();
  if (!hostname.endsWith(suffix)) return { kind: "none" };
  const label = hostname.slice(0, -suffix.length);
  if (label === "admin") return { kind: "platform" };
  if (!VALID.test(label) || label.includes("--") || RESERVED.has(label)) return { kind: "none" };
  return { kind: "school", subdomain: label };
}