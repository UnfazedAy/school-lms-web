"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { requestReset, type ResetRequestState } from "../actions";
import { Segmented } from "@/components/Segmented";
import { Aside, Button, Eyebrow, Field, Muted, Notice, TextInput, Title, card } from "@/components/ui";

const ROLES = [
  { id: "staff", label: "Staff" },
  { id: "parent", label: "Parent" },
] as const;

const COOLDOWN = 60; // seconds; the server is the real authority and may say longer

function useCountdown(trigger: unknown, seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (!trigger) return;
    const end = Date.now() + seconds * 1000;
    const tick = () => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [trigger, seconds]);
  return left;
}

export function ForgotForm({ schoolName }: { schoolName: string }) {
  const [state, action, pending] = useActionState<ResetRequestState, FormData>(requestReset, {});
  const [i, setI] = useState(0);
  const [email, setEmail] = useState("");
  const left = useCountdown(state.done ? state : null, state.wait ?? COOLDOWN);

  if (state.done) {
    return (
      <form action={action} className={card}>
        <Eyebrow>{schoolName}</Eyebrow>
        <Title>Check your email</Title>
        <Notice kind="success">
          If an account exists for that address, we&apos;ve sent reset instructions. The link works for one hour,
          and only the newest link works.
        </Notice>
        {state.error && <Notice kind="error">{state.error}</Notice>}
        <input type="hidden" name="as" value={ROLES[i].id} />
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="resend" value="1" />
        <Button disabled={pending || left > 0}>
          {pending ? "Sending…" : left > 0 ? `Send again in ${left}s` : "Send again"}
        </Button>
        <Aside>
          Nothing arrived? Check your spam folder. <Link href="/sign-in">Back to sign in</Link>
        </Aside>
      </form>
    );
  }

  return (
    <form action={action} className={card}>
      <Eyebrow>{schoolName}</Eyebrow>
      <Title>Reset your password</Title>
      <Muted>We&apos;ll email you a link to choose a new one.</Muted>

      <Segmented name="as" options={ROLES} value={i} onChange={setI} />

      <Field label="Email">
        <TextInput
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          autoCapitalize="none"
          required
        />
      </Field>

      {state.error && <Notice kind="error">{state.error}</Notice>}

      <Button disabled={pending}>{pending ? "Sending…" : "Send reset link"}</Button>
      <Aside>
        Students: ask your school office to reset your password. <Link href="/sign-in">Back to sign in</Link>
      </Aside>
    </form>
  );
}