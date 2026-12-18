import { redirect } from "next/navigation";
import { SignInForm } from "./SignInForm";
import { currentTenant, loadSchool } from "@/lib/school";
import { readSession } from "@/lib/session";
import { Stage } from "@/components/ui";

export default async function SignInPage() {
  const tenant = await currentTenant();
  if (tenant.kind === "none") redirect("/");

  const session = await readSession();
  if (session.status !== "signed-out") redirect("/");

  if (tenant.kind === "platform") {
    return (
      <Stage>
        <SignInForm platform />
      </Stage>
    );
  }
  const school = await loadSchool(tenant.subdomain);
  return (
    <Stage>
      <SignInForm schoolName={school.name} subdomain={school.subdomain} />
    </Stage>
  );
}
