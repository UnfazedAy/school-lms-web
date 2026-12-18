import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");

export function Stage({ children }: { children: ReactNode }) {
  return <main className="ledger grid min-h-dvh place-items-center px-4 py-6">{children}</main>;
}

// Also exported as a class string so a <form> can be the card itself.
export const card = "card-ruled w-full max-w-[420px] rounded border border-line bg-raised px-6 py-7";
export function Card({ children }: { children: ReactNode }) {
  return <div className={card}>{children}</div>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-brand">{children}</p>;
}

export function Title({ children }: { children: ReactNode }) {
  return <h1 className="mb-1.5 font-serif text-[27px] font-semibold text-ink">{children}</h1>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <p className="leading-normal text-muted">{children}</p>;
}

export function Aside({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3.5 text-sm leading-normal text-muted [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4">
      {children}
    </p>
  );
}

export function Notice({ kind, children }: { kind: "error" | "success"; children: ReactNode }) {
  return kind === "error" ? (
    <p role="alert" className="mt-4 rounded-sm border-l-[3px] border-danger bg-danger-soft px-3 py-2.5 text-sm text-danger">
      {children}
    </p>
  ) : (
    <p className="mt-4 rounded-sm border-l-[3px] border-brand bg-brand/10 px-3 py-2.5 text-sm leading-normal">
      {children}
    </p>
  );
}

export const labelText = "mb-1.5 block text-[13px] text-muted";

export function TextInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={cx(
        "min-h-[46px] w-full rounded-md border border-line bg-paper px-3 py-2.5 text-base text-fg", // 16px avoids iOS zoom
        "focus:border-brand focus:outline-2 focus:outline-offset-1 focus:outline-brand",
        className,
      )}
    />
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mt-4 block">
      <span className={labelText}>{label}</span>
      {children}
    </label>
  );
}

const btn =
  "mt-5 flex min-h-12 w-full items-center justify-center rounded-md bg-ink font-semibold text-paper transition active:translate-y-px disabled:cursor-progress disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function Button({ className, ...props }: ComponentProps<"button">) {
  return <button {...props} className={cx(btn, className)} />;
}

export function ButtonLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props} className={cx(btn, className)} />;
}