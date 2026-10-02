"use client";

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
  return (
    <PublicPageShell initialData={initialData}>
      <CourseDetailPage
        initialClassId={initialClassId}
        initialCheckout={initialCheckout}
        initialQuerySlug={initialQuerySlug}
      />
    </PublicPageShell>
  );
}
