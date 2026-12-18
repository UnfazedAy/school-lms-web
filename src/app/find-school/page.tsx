import { redirect } from "next/navigation";
import { FindSchoolForm } from "./FindSchoolForm";
import { MarketingShell } from "@/components/MarketingShell";
import { currentTenant } from "@/lib/school";

export default async function FindSchoolPage() {
  const tenant = await currentTenant();
  if (tenant.kind !== "none") redirect("/sign-in");
  return (
    <MarketingShell>
      <div className="ledger grid min-h-[60dvh] place-items-center px-4 py-10">
        <FindSchoolForm baseDomain={process.env.BASE_DOMAIN ?? "localhost"} />
      </div>
    </MarketingShell>
  );
}