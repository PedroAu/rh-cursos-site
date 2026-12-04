"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { attributionFromQuery } from "@edge/_shared/enrollment-attribution";

import { PublicPageShell } from "@/components/next-page-shell";
import type { AppStoreInitialData } from "@/lib/app-store";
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
  const searchParams = useSearchParams();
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
