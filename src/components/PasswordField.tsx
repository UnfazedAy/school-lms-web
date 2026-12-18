"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { TextInput, labelText } from "./ui";

type Props = { label: string; hint?: ReactNode } & Omit<ComponentProps<"input">, "type">;

export function PasswordField({ label, hint, ...rest }: Props) {
  const [show, setShow] = useState(false);
  return (
    <label className="mt-4 block">
      <span className={labelText}>{label}</span>
      <div className="relative">
        <TextInput {...rest} type={show ? "text" : "password"} className="pr-16" />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-pressed={show}
          className="absolute right-1.5 top-1/2 min-h-[34px] -translate-y-1/2 rounded px-2.5 text-[13px] text-ink"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {hint}
    </label>
  );
}
