import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DepartmentPersonnelZeroCampaignShell } from "@/features/public/landing-pages/departamento-pessoal-do-zero/department-personnel-zero-campaign-shell";
import { DepartmentPersonnelZeroCheckout } from "@/features/public/landing-pages/departamento-pessoal-do-zero/department-personnel-zero-checkout";
import { DP_ZERO_CLASSES_PATH, DP_ZERO_COURSE_NAME } from "@/features/public/landing-pages/departamento-pessoal-do-zero/content";
import { isAsaasInterestFreeInstallmentsEnabled } from "@/lib/payments/asaas/config";
import { DP_ZERO_SELF_CHECKOUT_ENABLED } from "@/lib/payments/asaas/contracts";

export const metadata: Metadata = {
  title: `Inscrição — ${DP_ZERO_COURSE_NAME}`,
  description: "Complete seus dados e escolha Pix ou cartão no ambiente seguro do Asaas.",
  robots: { index: false, follow: false },
};

export default function Page() {
  if (!DP_ZERO_SELF_CHECKOUT_ENABLED) redirect(DP_ZERO_CLASSES_PATH);

  return (
    <DepartmentPersonnelZeroCampaignShell>
      <DepartmentPersonnelZeroCheckout
        interestFreeInstallmentsConfirmed={isAsaasInterestFreeInstallmentsEnabled()}
      />
    </DepartmentPersonnelZeroCampaignShell>
  );
}
