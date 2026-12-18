import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clearTokens, REFRESH, setTokens } from "@/lib/session";
import { refreshOnce } from "@/lib/refresh";

function safePath(p: string | null) {
  return p && p.startsWith("/") && !p.startsWith("//") ? p : "/";
}

export async function GET(req: NextRequest) {
  const refresh = (await cookies()).get(REFRESH)?.value;
  const dest = req.nextUrl.clone();
  dest.search = "";

  const res = refresh ? await refreshOnce(refresh) : null;
  if (res?.ok) {
    await setTokens(res.data.access_token, res.data.refresh_token);
    dest.pathname = safePath(req.nextUrl.searchParams.get("next"));
    return NextResponse.redirect(dest);
  }
  if (!res || [401, 403, 422].includes(res.status)) {
    await clearTokens();
    dest.pathname = "/sign-in";
    return NextResponse.redirect(dest);
  }
  // 429 / 503 / network: don't log the person out for a blip.
  return new NextResponse("Sign-in service is temporarily unavailable. Please reload in a moment.", {
    status: 503,
  });
}