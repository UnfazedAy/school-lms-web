import { redirect } from "next/navigation";
import { DemoForm } from "./DemoForm";
import { APP, MarketingShell } from "@/components/MarketingShell";
import { currentTenant } from "@/lib/school";

export default async function DemoPage() {
  const tenant = await currentTenant();
  if (tenant.kind !== "none") redirect("/");
  return (
    <MarketingShell>
      <div className="ledger grid place-items-center px-4 py-10">
        <DemoForm
          app={APP}
          whatsapp={(process.env.DEMO_WHATSAPP ?? "").replace(/\D/g, "")}
          email={process.env.DEMO_EMAIL ?? ""}
        />
      </div>
    </MarketingShell>
  );
}