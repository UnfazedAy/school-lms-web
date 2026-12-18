import Link from "next/link";
import type { ReactNode } from "react";

export const APP = process.env.APP_NAME ?? "ScuFlow";

export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-raised">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <Link href="/" className="font-serif text-xl font-semibold text-ink">
            {APP}
          </Link>
          <nav className="flex items-center gap-1 text-sm sm:gap-3">
            <Link href="/#how" className="hidden px-3 py-2 text-muted hover:text-ink sm:block">
              How it works
            </Link>
            <Link href="/find-school" className="px-3 py-2 font-medium text-ink">
              Log in
            </Link>
            <Link href="/demo" className="rounded-md bg-ink px-4 py-2.5 font-semibold text-paper">
              Get a demo
            </Link>
          </nav>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="border-t border-line py-6 text-center text-[13px] text-muted">
        © {new Date().getFullYear()} {APP}
      </footer>
    </div>
  );
}