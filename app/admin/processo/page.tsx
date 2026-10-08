import { AdminProcessPage } from "@/features/admin/processo/admin-process-page";
import type { ProcessQuery } from "@/features/admin/processo/processo-rh";

export default async function Page({ searchParams }: { searchParams: Promise<ProcessQuery> }) {
  return <AdminProcessPage query={await searchParams} />;
}
