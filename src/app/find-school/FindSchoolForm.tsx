"use client";

import { useActionState } from "react";
import { findSchool, type FindSchoolState } from "../actions";
import { Button, Eyebrow, Field, Muted, Notice, TextInput, Title, card } from "@/components/ui";

export function FindSchoolForm({ baseDomain }: { baseDomain: string }) {
  const [state, action, pending] = useActionState<FindSchoolState, FormData>(findSchool, {});
  return (
    <form action={action} className={card}>
      <Eyebrow>Log in</Eyebrow>
      <Title>Find your school</Title>
      <Muted>Enter the address your school was given, for example greenridge.{baseDomain}.</Muted>
      <Field label="School address">
        <TextInput
          name="school"
          placeholder="greenridge"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
        />
      </Field>
      {state.error && <Notice kind="error">{state.error}</Notice>}
      <Button disabled={pending}>{pending ? "Looking…" : "Continue"}</Button>
    </form>
  );
}