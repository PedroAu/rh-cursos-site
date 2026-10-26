import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { DashboardPageShell } from "@/components/next-page-shell";
import { SensitivePageLayout } from "@/components/security/sensitive-page-layout";
import { getServerSession } from "@/lib/server-session";
import {
  fetchAdminCatalogFromSupabaseServer,
  fetchPublicCatalogFromSupabaseServer,
} from "@/lib/supabase/rh-cursos-api";

// O painel administrativo depende de sessão e de dados mutáveis. Sem esta
// declaração, um reload pode reutilizar o RSC do layout e reidratar registros
// já excluídos ou alterados no Supabase.
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession("admin");

  if (!session || session.role !== "admin") {
    redirect("/login?status=required&next=/admin");
  }

  // This layout is shared by every administrative route, including lightweight
  // operational pages such as `/admin/paginas`. Blog content can be large, so
  // it is fetched only by the blog module after hydration instead of making
  // every admin request deserialize every post body in the Worker.
  const adminCatalog = await fetchAdminCatalogFromSupabaseServer().catch(() => null);
  // The admin read model includes optional/private projections. If one of
  // those projections is unavailable, keep the real public catalog available
  // to the course/class forms instead of rendering an empty catalog.
  const catalog = adminCatalog ?? await fetchPublicCatalogFromSupabaseServer().catch(() => null);
  const initialData = catalog
    ? {
        courses: catalog.courses,
        classes: catalog.classes,
        instructors: catalog.instructors,
        trainingPaths: catalog.trainingPaths,
        coursePublicContents: catalog.coursePublicContents,
        courseCategories: catalog.courseCategories,
      }
    : undefined;

  return (
    <SensitivePageLayout>
    <DashboardPageShell
      role="admin"
      initialSession={session}
      initialData={initialData}
      bootstrapPublicData={false}
    >
      {children}
    </DashboardPageShell>
    </SensitivePageLayout>
  );
}
