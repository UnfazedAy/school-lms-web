"use server";

import { cookies, headers } from "next/headers";
import { parseSchoolInput } from "@/lib/school-input";
import { redirect } from "next/navigation";
import { api, type ApiResult } from "@/lib/api";
import { refreshOnce, type Tokens } from "@/lib/refresh";
import { currentTenant } from "@/lib/school";
import { readSession, ACCESS, REFRESH, clearTokens, setTokens } from "@/lib/session";
import { revalidatePath } from "next/cache";

export type SignInState = { error?: string };
export type ResetRequestState = { error?: string; done?: boolean; wait?: number };
export type PasswordState = { error?: string; done?: boolean; expired?: boolean };

type Failure = Extract<ApiResult<unknown>, { ok: false }>;

function friendly(res: Failure, unauthorized?: string): string {
  switch (res.status) {
    case 401:
      return unauthorized ?? "Those details didn't match. Please check them and try again.";
    case 422:
      return "Please check the details you entered.";
    case 429:
      return res.retryAfter
        ? `Too many attempts. Try again in ${res.retryAfter} seconds.`
        : "Too many attempts. Please wait a moment and try again.";
    case 503:
      return "This is temporarily unavailable. Please try again shortly.";
    default:
      return res.message;
  }
}

const SCHOOL_ROUTES: Record<string, string> = {
  staff: "/auth/login",
  student: "/auth/student-login",
  parent: "/parents/login",
};

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const tenant = await currentTenant();
  if (tenant.kind === "none") return { error: "Open your school's address to sign in." };

  const identifier = String(form.get("identifier") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!identifier || !password) return { error: "Enter your details and password." };

  let res: ApiResult<Tokens>;
  if (tenant.kind === "platform") {
    res = await api<Tokens>("/platform-admin/login", { json: { email: identifier, password } });
  } else {
    const as = String(form.get("as") ?? "");
    const route = SCHOOL_ROUTES[as];
    if (!route) return { error: "Choose how you're signing in." };
    const body =
      as === "student"
        ? { username: identifier, password, school_subdomain: tenant.subdomain }
        : { email: identifier, password, school_subdomain: tenant.subdomain };
    res = await api<Tokens>(route, { json: body });
  }
  if (!res.ok) return { error: friendly(res) };

  await setTokens(res.data.access_token, res.data.refresh_token);
  redirect("/"); // redirect() throws; keep it outside try/catch
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  let access = jar.get(ACCESS)?.value;
  const refresh = jar.get(REFRESH)?.value;

  // An expired access cookie vanishes; refresh first so logout can really revoke the session.
  if (!access && refresh) {
    const r = await refreshOnce(refresh);
    if (r.ok) access = r.data.access_token;
  }
  if (access) await api("/auth/logout", { method: "POST", accessToken: access });

  await clearTokens();
  redirect("/sign-in");
}

// The API answers the same whether or not the account exists; so do we.
export async function requestReset(_prev: ResetRequestState, form: FormData): Promise<ResetRequestState> {
  const as = form.get("as") === "parent" ? "parent" : "staff";
  const email = String(form.get("email") ?? "").trim();
  const resend = form.get("resend") === "1";
  if (!email) return { error: "Enter your email address." };

  const tenant = await currentTenant();
  const res = await api(as === "parent" ? "/parents/forgot-password" : "/auth/forgot-password", {
    json: { email, school_subdomain: tenant.kind === "school" ? tenant.subdomain : undefined },
  });
  if (res.ok) return { done: true };
  if (res.status === 422) return { error: "That doesn't look like a valid email address." };
  // Already on the "check your email" screen: stay there and show the server's wait time.
  if (res.status === 429 && resend) return { done: true, error: friendly(res), wait: res.retryAfter };
  return { error: friendly(res) };
}

// One action for both invite links (set) and recovery links (reset): same body, different endpoint.
export async function finishPassword(_prev: PasswordState, form: FormData): Promise<PasswordState> {
  const mode = form.get("mode") === "reset" ? "reset" : "set";
  const token = String(form.get("token") ?? "");
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  if (!token) return { error: "This link is incomplete. Open the link from your email again." };
  if ([...password].length < 8) return { error: "Use at least 8 characters." };
  if (new TextEncoder().encode(password).length > 72) return { error: "That password is too long. Use 72 bytes or fewer." };
  if (!password.trim()) return { error: "Password can't be blank." };
  if (password !== confirm) return { error: "The two passwords don't match." };

  const res = await api(mode === "reset" ? "/auth/reset-password" : "/auth/set-password", {
    json: { token, new_password: password },
  });
    if (!res.ok) {
      if ([400, 401, 404, 410].includes(res.status))
        return { error: "This link is invalid or has expired.", expired: true };
      return { error: friendly(res) };
  }
  return { done: true };
}

export type FindSchoolState = { error?: string };

export async function findSchool(_prev: FindSchoolState, form: FormData): Promise<FindSchoolState> {
  const sub = parseSchoolInput(String(form.get("school") ?? ""));
  if (!sub) return { error: "Enter your school's address, for example greenridge." };

  const res = await api<{ name: string; subdomain: string }>(`/public/schools/${encodeURIComponent(sub)}`);
  if (!res.ok) {
    if (res.status === 404) return { error: "We couldn't find a school with that address. Check it with your school." };
    return { error: friendly(res) };
  }

  // Build the school's address from the current host's port and the configured base domain.
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const port = host.split(":")[1];
  const proto = h.get("x-forwarded-proto") ?? (process.env.NODE_ENV === "production" ? "https" : "http");
  const base = process.env.BASE_DOMAIN ?? "localhost";
  redirect(`${proto}://${res.data.subdomain}.${base}${port ? ":" + port : ""}/sign-in`);
}

export type SimpleState = { error?: string; ok?: string };
export type OnboardState = { error?: string; done?: { subdomain: string; email: string } };

async function authToken(): Promise<string | null> {
  const s = await readSession();
  if (s.status === "signed-in") return s.accessToken;
  if (s.status === "needs-refresh") {
    const refresh = (await cookies()).get(REFRESH)?.value;
    if (!refresh) return null;
    const r = await refreshOnce(refresh);
    if (r.ok) {
      await setTokens(r.data.access_token, r.data.refresh_token);
      return r.data.access_token;
    }
  }
  return null;
}

export async function onboardSchool(_prev: OnboardState, form: FormData): Promise<OnboardState> {
  const token = await authToken();
  if (!token) redirect("/sign-in");

  const res = await api<{ subdomain: string; admin_email: string }>("/platform-admin/schools/onboard", {
    accessToken: token,
    json: {
      school_name: String(form.get("school_name") ?? "").trim(),
      subdomain: String(form.get("subdomain") ?? "").trim().toLowerCase(),
      admin_title: String(form.get("admin_title") ?? "").trim() || undefined,
      admin_first_name: String(form.get("admin_first_name") ?? "").trim(),
      admin_last_name: String(form.get("admin_last_name") ?? "").trim(),
      admin_email: String(form.get("admin_email") ?? "").trim(),
    },
  });
  if (!res.ok) {
    if (res.status === 401) redirect("/session/end");
    return { error: [409, 422].includes(res.status) ? res.message : friendly(res) };
  }
  revalidatePath("/");
  return { done: { subdomain: res.data.subdomain, email: res.data.admin_email } };
}

export async function setSubscription(schoolId: string, status: string): Promise<SimpleState> {
  if (!["trial", "active", "suspended"].includes(status)) return { error: "Unknown status." };
  const token = await authToken();
  if (!token) redirect("/sign-in");

  const res = await api(`/platform-admin/schools/${encodeURIComponent(schoolId)}/subscription`, {
    method: "PATCH",
    accessToken: token,
    json: { status },
  });
  if (!res.ok) {
    if (res.status === 401) redirect("/session/end");
    return { error: friendly(res) };
  }
  revalidatePath("/");
  return { ok: "Updated" };
}

export async function resendInvite(_prev: SimpleState, form: FormData): Promise<SimpleState> {
  const email = String(form.get("email") ?? "").trim();
  if (!email) return { error: "Enter the admin's email." };
  const token = await authToken();
  if (!token) redirect("/sign-in");

  const res = await api(`/platform-admin/schools/resend-invite?email=${encodeURIComponent(email)}`, {
    method: "POST",
    accessToken: token,
  });
  if (!res.ok) {
    if (res.status === 401) redirect("/session/end");
    return { error: res.status === 404 ? "No school admin found with that email." : friendly(res) };
  }
  return { ok: "Invite sent." };
}