import { redirect } from "next/navigation";
import { ForgotForm } from "./ForgotForm";
import { currentTenant, loadSchool } from "@/lib/school";
import { Stage } from "@/components/ui";

export default async function ForgotPasswordPage() {
  const tenant = await currentTenant();
  if (tenant.kind !== "school") redirect("/");
  const school = await loadSchool(tenant.subdomain);
  return (
    <Stage>
      <ForgotForm schoolName={school.name} />
    </Stage>
  );
}