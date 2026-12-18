"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import {
  onboardSchool,
  resendInvite,
  setSubscription,
  type OnboardState,
  type SimpleState,
} from "@/app/actions";
import { Field, Notice, TextInput } from "@/components/ui";
import { Pager } from "@/components/Pager";
import type { PageMeta } from "@/lib/api";

export type SchoolRow = {
  id: string;
  name: string;
  subdomain: string;
  subscription_status: "trial" | "active" | "suspended";
  url: string;
};

const BADGE = {
  active: "bg-brand/10 text-brand",
  trial: "bg-amber-soft text-amber",
  suspended: "bg-danger-soft text-danger",
} as const;

const small =
  "min-h-9 rounded-md border border-line bg-raised px-3 text-[13px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-brand";

export function SchoolsPanel({
  schools,
  baseDomain,
  meta,
  q,
}: {
  schools: SchoolRow[];
  baseDomain: string;
  meta?: PageMeta;
  q: string;
}) {
  const [round, setRound] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <p className="mb-4 text-sm text-muted">{meta?.total_items ?? schools.length} schools</p>

      <form method="get" className="mb-4 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search schools"
          aria-label="Search schools"
          className="min-h-11 min-w-0 flex-1 rounded-md border border-line bg-raised px-3 text-base focus:border-brand focus:outline-2 focus:outline-brand"
        />
        <button className="min-h-11 rounded-md border border-line px-4 font-medium text-ink">Search</button>
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          className="min-h-11 rounded-md bg-ink px-4 font-semibold text-paper"
        >
          + Onboard school
        </button>
      </form>

      {schools.length === 0 ? (
        <p className="rounded border border-line bg-raised p-6 text-muted">
          {q ? "No school matches that search." : "No schools yet. Onboard your first one."}
        </p>
      ) : (
        <ul className="space-y-3">
          {schools.map((s) => (
            <SchoolItem key={s.id} school={s} />
          ))}
        </ul>
      )}

      {meta && <Pager meta={meta} params={{ q: q || undefined }} />}

      <dialog
        ref={dialog}
        onClose={() => setRound((r) => r + 1)}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded border border-line bg-raised p-0 text-fg backdrop:bg-black/40"
      >
        <OnboardForm key={round} baseDomain={baseDomain} onClose={() => dialog.current?.close()} />
      </dialog>
    </>
  );
}

function SchoolItem({ school }: { school: SchoolRow }) {
  return (
    <li className="rounded border border-line bg-raised p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-serif text-lg font-semibold text-ink">{school.name}</p>
          <p className="font-mono text-[13px] text-muted">{school.subdomain}</p>
        </div>
        <span className={`rounded-sm px-2.5 py-1 text-xs font-medium capitalize ${BADGE[school.subscription_status]}`}>
          {school.subscription_status}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <SubscriptionSelect school={school} />
        <a href={school.url} target="_blank" rel="noopener" className={`${small} inline-flex items-center`}>
          Open portal
        </a>
      </div>
      <ResendInvite />
    </li>
  );
}

function SubscriptionSelect({ school }: { school: SchoolRow }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  return (
    <div className="flex items-center gap-2">
      <select
        aria-label={`Subscription for ${school.name}`}
        value={school.subscription_status}
        disabled={pending}
        className={`${small} disabled:opacity-60`}
        onChange={(e) => {
          const next = e.target.value;
          if (
            next === "suspended" &&
            !confirm(`Suspend ${school.name}? Their staff, parents and students will be signed out and blocked.`)
          )
            return;
          start(async () => setErr((await setSubscription(school.id, next)).error ?? ""));
        }}
      >
        <option value="trial">Trial</option>
        <option value="active">Active</option>
        <option value="suspended">Suspended</option>
      </select>
      {err && <span className="text-[13px] text-danger">{err}</span>}
    </div>
  );
}

function ResendInvite() {
  const [state, action, pending] = useActionState<SimpleState, FormData>(resendInvite, {});
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer text-muted">Resend admin invite</summary>
      <form action={action} className="mt-2 flex flex-wrap gap-2">
        <input
          name="email"
          type="email"
          placeholder="admin@school.edu.ng"
          aria-label="School admin email"
          required
          className="min-h-9 min-w-0 flex-1 rounded-md border border-line bg-paper px-3 text-base"
        />
        <button disabled={pending} className={small}>
          {pending ? "Sending…" : "Send"}
        </button>
      </form>
      {state.error && <p className="mt-1 text-[13px] text-danger">{state.error}</p>}
      {state.ok && <p className="mt-1 text-[13px] text-brand">{state.ok}</p>}
    </details>
  );
}

function OnboardForm({ baseDomain, onClose }: { baseDomain: string; onClose: () => void }) {
  const [state, action, pending] = useActionState<OnboardState, FormData>(onboardSchool, {});
  const [sub, setSub] = useState("");

  if (state.done) {
    return (
      <div className="p-6">
        <h2 className="font-serif text-xl font-semibold text-ink">School created</h2>
        <Notice kind="success">
          We emailed an invite to {state.done.email}. They set a password, then sign in at{" "}
          {state.done.subdomain}.{baseDomain}.
        </Notice>
        <button onClick={onClose} className="mt-5 min-h-11 w-full rounded-md bg-ink font-semibold text-paper">
          Done
        </button>
      </div>
    );
  }

  return (
    <form action={action} className="p-6">
      <h2 className="font-serif text-xl font-semibold text-ink">Onboard a school</h2>
      <p className="mt-1 text-sm text-muted">Creates the school and its first admin together.</p>

      <Field label="School name">
        <TextInput name="school_name" required maxLength={255} />
      </Field>
      <Field label="Address">
        <div className="flex items-center gap-2">
          <TextInput
            name="subdomain"
            value={sub}
            onChange={(e) => setSub(e.target.value.toLowerCase())}
            placeholder="greenridge"
            required
            minLength={3}
            maxLength={30}
            pattern="[a-z0-9][a-z0-9\-]{1,28}[a-z0-9]"
            title="3 to 30 lowercase letters, digits or hyphens, not starting or ending with a hyphen"
            autoCapitalize="none"
            spellCheck={false}
          />
          <span className="shrink-0 text-sm text-muted">.{baseDomain}</span>
        </div>
      </Field>
      <Field label="First admin: title (optional)">
        <TextInput name="admin_title" placeholder="Mrs, Dr, Chief" maxLength={20} autoCapitalize="words" />
      </Field>
      <Field label="First admin: first name">
        <TextInput name="admin_first_name" required maxLength={100} autoCapitalize="words" />
      </Field>
      <Field label="First admin: last name">
        <TextInput name="admin_last_name" required maxLength={100} autoCapitalize="words" />
      </Field>
      <Field label="First admin: email">
        <TextInput name="admin_email" type="email" required autoCapitalize="none" />
      </Field>

      {state.error && <Notice kind="error">{state.error}</Notice>}

      <div className="mt-6 flex gap-2">
        <button type="button" onClick={onClose} className="min-h-12 flex-1 rounded-md border border-line font-medium text-ink">
          Cancel
        </button>
        <button disabled={pending} className="min-h-12 flex-1 rounded-md bg-ink font-semibold text-paper disabled:opacity-60">
          {pending ? "Creating…" : "Create school"}
        </button>
      </div>
    </form>
  );
}