"use client";

import { useEffect, useState } from "react";
import { attributionFromQuery } from "@edge/_shared/enrollment-attribution";

import { PublicPageShell } from "@/components/next-page-shell";
import type { AppStoreInitialData } from "@/lib/app-store";
import { useSearchParams } from "@/lib/router-compat";
import { CourseDetailPage } from "@/views/public/CourseDetail";

export function CourseDetailClient({
  initialData,
  initialClassId,
  initialCheckout,
  initialQuerySlug
}: {
  initialData?: AppStoreInitialData;
  initialClassId?: string;
  initialCheckout?: boolean;
  initialQuerySlug?: string;
}) {
  // Não usar o useSearchParams de next/navigation aqui: nesta rota estática/ISR
  // ele tira a página inteira do HTML do servidor. O do router-compat começa
  // vazio e lê a URL depois de montar.
  const [searchParams] = useSearchParams();
  const [firstAccess, setFirstAccess] = useState<string>();
  useEffect(() => setFirstAccess(new Date().toISOString()), []);
  const attribution = attributionFromQuery(searchParams, firstAccess);
  const resolvedInitialClassId = initialClassId ?? searchParams.get("classId") ?? "";
  const resolvedInitialCheckout = initialCheckout ?? searchParams.get("checkout") === "1";
  const resolvedInitialQuerySlug = initialQuerySlug ?? searchParams.get("slug") ?? "";

  return (
    <PublicPageShell initialData={initialData}>
      <CourseDetailPage
        attribution={attribution}
        initialClassId={resolvedInitialClassId}
        initialCheckout={resolvedInitialCheckout}
        initialQuerySlug={resolvedInitialQuerySlug}
      />
    </PublicPageShell>
  );
}
