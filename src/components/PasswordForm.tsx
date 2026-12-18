"use client";

import { useActionState, useState } from "react";
import { finishPassword, type PasswordState } from "@/app/actions";
import { PasswordField } from "./PasswordField";
import { Button, ButtonLink, Card, Muted, Notice, Title, card } from "./ui";
import Link from "next/link"

const COPY = {
  set: { title: "Choose your password", lead: "You'll use this to sign in.", button: "Save password", done: "Password saved" },
  reset: { title: "Reset your password", lead: "Choose a new password for your account.", button: "Reset password", done: "Password updated" },
} as const;

export function PasswordForm({ mode, token }: { mode: "set" | "reset"; token: string }) {
  const [state, action, pending] = useActionState<PasswordState, FormData>(finishPassword, {});
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const copy = COPY[mode];

  if (!token) {
    return (
      <Card>
        <Title>This link is incomplete</Title>
        <Muted>Open the link from your email again, or ask for a new one.</Muted>
      </Card>
    );
  }

  if (state.done) {
    return (
      <Card>
        <Title>{copy.done}</Title>
        <Muted>You can now sign in with your new password.</Muted>
        <ButtonLink href="/sign-in">Go to sign in</ButtonLink>
      </Card>
    );
  }

  const longEnough = [...pw].length >= 8;

  return (
    <form action={action} className={card}>
      <Title>{copy.title}</Title>
      <Muted>{copy.lead}</Muted>
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="token" value={token} />

      <PasswordField
        label="New password"
        name="password"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        autoComplete="new-password"
        required
        hint={
          <p className={`mt-2 text-[13px] ${longEnough ? "text-brand" : "text-muted"}`}>
            {longEnough ? "●" : "○"} At least 8 characters
          </p>
        }
      />
      <PasswordField
        label="Confirm password"
        name="confirm"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        autoComplete="new-password"
        required
      />

      {state.error && <Notice kind="error">{state.error}</Notice>}
      {state.expired && (
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Staff and parents can{" "}
          <Link className="text-ink underline underline-offset-4" href="/forgot-password">
            request a new link
          </Link>
          . Students: ask your school office to send a new one.
        </p>
      )}

      <Button disabled={pending}>{pending ? "Saving…" : copy.button}</Button>
    </form>
  );
}