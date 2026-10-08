"use client";

import { useSearchParams } from "next/navigation";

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
  const resolvedInitialClassId = initialClassId ?? searchParams.get("classId") ?? "";
  const resolvedInitialCheckout = initialCheckout ?? searchParams.get("checkout") === "1";
  const resolvedInitialQuerySlug = initialQuerySlug ?? searchParams.get("slug") ?? "";

  return (
    <PublicPageShell initialData={initialData}>
      <CourseDetailPage
        initialClassId={resolvedInitialClassId}
        initialCheckout={resolvedInitialCheckout}
        initialQuerySlug={resolvedInitialQuerySlug}
      />
    </PublicPageShell>
  );
}
