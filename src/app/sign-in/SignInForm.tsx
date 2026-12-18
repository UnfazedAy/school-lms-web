"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signIn, type SignInState } from "@/app/actions";
import { PasswordField } from "@/components/PasswordField";
import { Segmented } from "@/components/Segmented";
import { Aside, Button, Eyebrow, Field, Notice, TextInput, Title, card } from "@/components/ui";

const ROLES = [
  { id: "staff", label: "Staff", field: "Email", type: "email" },
  { id: "student", label: "Student", field: "Admission number", type: "text" },
  { id: "parent", label: "Parent", field: "Email", type: "email" },
] as const;

type Props = { schoolName?: string; subdomain?: string; platform?: boolean };

export function SignInForm({ schoolName, subdomain, platform }: Props) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});
  const [i, setI] = useState(0);
  const [identifier, setIdentifier] = useState("");
  const role = platform ? { id: "platform", field: "Email", type: "email" } : ROLES[i];
  const isStudent = role.id === "student";

  return (
    <form action={action} className={card}>
      <Eyebrow>{platform ? "Platform admin" : schoolName}</Eyebrow>
      <Title>Sign in</Title>

      {!platform && <Segmented name="as" options={ROLES} value={i} onChange={setI} />}

      <Field label={role.field}>
        <TextInput
          name="identifier"
          type={role.type}
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder={isStudent ? `${(subdomain ?? "").toUpperCase()}/2026/0001` : "you@example.com"}
          autoComplete="username"
          autoCapitalize={isStudent ? "characters" : "none"}
          autoCorrect="off"
          spellCheck={false}
          required
        />
      </Field>

      <PasswordField label="Password" name="password" autoComplete="current-password" required />

      {state.error && <Notice kind="error">{state.error}</Notice>}

      <Button disabled={pending}>{pending ? "Signing in…" : "Sign in"}</Button>

      {!platform && !isStudent && (
        <Aside>
          <Link href="/forgot-password">Forgot your password?</Link>
        </Aside>
      )}
    </form>
  );
}
