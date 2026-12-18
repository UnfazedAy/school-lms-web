import type { Metadata } from "next";
import { PasswordForm } from "@/components/PasswordForm";
import { Stage } from "@/components/ui";

// The one-time token is in the URL, so don't leak it through the Referer header.
export const metadata: Metadata = { referrer: "no-referrer" };

export default async function SetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <Stage>
      <PasswordForm mode="set" token={token ?? ""} />
    </Stage>
  );
}
