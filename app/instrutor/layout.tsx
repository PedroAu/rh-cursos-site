import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { DashboardPageShell } from "@/components/next-page-shell";
import { SensitivePageLayout } from "@/components/security/sensitive-page-layout";
import { getServerSession } from "@/lib/server-session";

export default async function InstructorLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession();

  if (!session || session.role !== "instructor") {
    redirect("/login?status=required&next=/instrutor");
  }

  return (
    <SensitivePageLayout>
    <DashboardPageShell role="instructor" initialSession={session}>
      {children}
    </DashboardPageShell>
    </SensitivePageLayout>
  );
}
