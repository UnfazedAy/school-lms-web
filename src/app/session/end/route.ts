import { NextRequest, NextResponse } from "next/server";
import { clearTokens } from "@/lib/session";

export async function GET(req: NextRequest) {
  await clearTokens();
  return NextResponse.redirect(new URL("/sign-in", req.nextUrl.origin));
}