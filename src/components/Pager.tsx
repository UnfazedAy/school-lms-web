import Link from "next/link";
import type { PageMeta } from "@/lib/api";

function href(params: Record<string, string | undefined>, page: number) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `?${qs}` : "?";
}

const on = "inline-flex min-h-10 items-center rounded-md border border-line bg-raised px-4 text-sm font-medium text-ink";
const off = "inline-flex min-h-10 items-center rounded-md border border-line px-4 text-sm text-muted opacity-50";

export function Pager({ meta, params = {} }: { meta: PageMeta; params?: Record<string, string | undefined> }) {
  if (meta.total_items === 0) return null;
  const first = Math.min((meta.page - 1) * meta.page_size + 1, meta.total_items);
  const last = Math.min(meta.page * meta.page_size, meta.total_items);
  return (
    <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-[13px] text-muted">
        {first}–{last} of {meta.total_items}
      </p>
      <div className="flex items-center gap-2">
        {meta.previous_page ? (
          <Link className={on} href={href(params, meta.previous_page)}>Previous</Link>
        ) : (
          <span className={off} aria-disabled="true">Previous</span>
        )}
        <span className="text-[13px] text-muted">Page {meta.page} of {meta.total_pages}</span>
        {meta.next_page ? (
          <Link className={on} href={href(params, meta.next_page)}>Next</Link>
        ) : (
          <span className={off} aria-disabled="true">Next</span>
        )}
      </div>
    </nav>
  );
}