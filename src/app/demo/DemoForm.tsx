"use client";

import { useRef, useState } from "react";
import { Button, Eyebrow, Field, Muted, Notice, TextInput, Title, card, labelText } from "@/components/ui";

type Props = { app: string; whatsapp: string; email: string };

export function DemoForm({ app, whatsapp, email }: Props) {
  const ref = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");

  function send(via: "whatsapp" | "email") {
    const form = ref.current;
    if (!form || !form.reportValidity()) return;
    const f = new FormData(form);
    const text = [
      `Hello, I'd like a ${app} demo.`,
      `School: ${f.get("school")}`,
      `Name: ${f.get("name")}`,
      `Phone: ${f.get("phone")}`,
      `Students: ${f.get("students")}`,
      f.get("note") ? `Note: ${f.get("note")}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    if (via === "whatsapp" && whatsapp) {
      window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    } else if (via === "email" && email) {
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(app + " demo request")}&body=${encodeURIComponent(text)}`;
    } else {
      setError("Contact details aren't set up yet.");
    }
  }

  return (
    <form ref={ref} onSubmit={(e) => e.preventDefault()} className={card}>
      <Eyebrow>Get a demo</Eyebrow>
      <Title>Tell us about your school</Title>
      <Muted>We&apos;ll arrange a walkthrough with you.</Muted>

      <Field label="School name">
        <TextInput name="school" required />
      </Field>
      <Field label="Your name">
        <TextInput name="name" autoComplete="name" required />
      </Field>
      <Field label="Phone number">
        <TextInput name="phone" type="tel" autoComplete="tel" required />
      </Field>
      <label className="mt-4 block">
        <span className={labelText}>Approximate number of students</span>
        <select
          name="students"
          required
          defaultValue=""
          className="min-h-[46px] w-full rounded-md border border-line bg-paper px-3 text-base text-fg"
        >
          <option value="" disabled>
            Choose one
          </option>
          <option>Under 200</option>
          <option>200 to 500</option>
          <option>500 to 1000</option>
          <option>Over 1000</option>
        </select>
      </label>
      <Field label="Anything we should know? (optional)">
        <TextInput name="note" />
      </Field>

      {error && <Notice kind="error">{error}</Notice>}

      {whatsapp && (
        <Button type="button" onClick={() => send("whatsapp")}>
          Send on WhatsApp
        </Button>
      )}
      {email && (
        <Button
          type="button"
          onClick={() => send("email")}
          className={whatsapp ? "border border-line bg-transparent text-ink" : undefined}
        >
          Send by email
        </Button>
      )}
      {!whatsapp && !email && <Notice kind="error">Set DEMO_WHATSAPP or DEMO_EMAIL in .env.local.</Notice>}
    </form>
  );
}