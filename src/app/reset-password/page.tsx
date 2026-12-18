import type { Metadata } from "next";
import { PasswordForm } from "@/components/PasswordForm";
import { Stage } from "@/components/ui";

export const metadata: Metadata = { referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <Stage>
      <PasswordForm mode="reset" token={token ?? ""} />
    </Stage>
  );
}
