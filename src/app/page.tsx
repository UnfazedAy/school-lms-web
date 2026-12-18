import { redirect } from "next/navigation";
import { signOut } from "./actions";
import { api } from "@/lib/api";
import { currentTenant, loadSchool, portalUrl } from "@/lib/school";
import { readSession } from "@/lib/session";
import { Landing } from "@/components/Landing";
import { SchoolsPanel, type SchoolRow } from "@/components/platform/SchoolsPanel";
import { Button, Card, Eyebrow, Muted, Stage, Title } from "@/components/ui";

type Me = { full_name: string; greeting?: string; kind: string; role: string; school_name: string | null };
type ApiSchool = Omit<SchoolRow, "url">;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ r?: string; page?: string; q?: string }>;
}) {
  const tenant = await currentTenant();
  if (tenant.kind === "none") return <Landing />;
  if (tenant.kind === "school") await loadSchool(tenant.subdomain); // 404 page for unknown schools

  const session = await readSession();
  if (session.status === "signed-out") redirect("/sign-in");
  if (session.status === "needs-refresh") redirect("/session/refresh?next=/");

  const { r, page, q } = await searchParams;
  const unauthorized = () => redirect(r === "1" ? "/session/end" : "/session/refresh?next=" + encodeURIComponent("/?r=1"));

  const me = await api<Me>("/auth/me", { accessToken: session.accessToken });
  if (!me.ok && me.status === 401) unauthorized();
  const first = me.ok ? (me.data.greeting ?? me.data.full_name) : null;

  if (tenant.kind === "platform") {
    const qs = new URLSearchParams({ page_size: "20" });
    const p = Number(page);
    if (Number.isInteger(p) && p > 1) qs.set("page", String(p));
    const query = (q ?? "").trim().slice(0, 100);
    if (query) qs.set("q", query);
    const list = await api<ApiSchool[]>(`/platform-admin/schools?${qs}`, { accessToken: session.accessToken });
    if (!list.ok && list.status === 401) unauthorized();
    const schools: SchoolRow[] = list.ok
      ? await Promise.all(list.data.map(async (s) => ({ ...s, url: await portalUrl(s.subdomain) })))
      : [];

    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <header className="mb-6 flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <Eyebrow>{process.env.APP_NAME ?? "ScuFlow"} platform</Eyebrow>
            <h1 className="font-serif text-[27px] font-semibold text-ink">Schools</h1>
            <p className="text-sm text-muted">{first ? `Signed in as ${first}` : "Signed in"}</p>
          </div>
          <form action={signOut}>
            <button className="min-h-10 rounded-md border border-line px-4 text-sm font-medium text-ink">
              Sign out
            </button>
          </form>
        </header>
        {!list.ok && <p className="mb-4 rounded border-l-[3px] border-danger bg-danger-soft px-3 py-2.5 text-sm text-danger">{list.message}</p>}
        <SchoolsPanel schools={schools} baseDomain={process.env.BASE_DOMAIN ?? "localhost"} meta={list.ok ? list.meta : undefined} q={query} />
      </main>
    );
  }

  const eyebrow = me.ok && me.data.school_name ? me.data.school_name : "";
  return (
    <Stage>
      <Card>
        <Eyebrow>{eyebrow}</Eyebrow>
          <Title>{first ? `Hi, ${first}` : "Welcome"}</Title>
        <Muted>Real screens come next.</Muted>
        <form action={signOut}>
          <Button>Sign out</Button>
        </form>
      </Card>
    </Stage>
  );
}