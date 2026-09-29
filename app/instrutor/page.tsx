import { cookies } from "next/headers";

import { fetchInstructorPortalData } from "@/lib/supabase/portal-data";
import { createSupabaseSSRClient } from "@/lib/supabase/session";
import { InstructorPortal } from "@/views/portal/InstructorPortal";

export default async function Page() {
  const cookieStore = await cookies();
  const client = createSupabaseSSRClient({
    getAll: () => cookieStore.getAll().map(({ name, value }) => ({ name, value })),
    setAll: () => {
      // Server Components cannot write cookies; middleware owns refresh.
    }
  });

  if (!client) {
    return <InstructorPortal initialError="Supabase não configurado para carregar o portal do instrutor." />;
  }

  let data: Awaited<ReturnType<typeof fetchInstructorPortalData>>;
  try {
    data = await fetchInstructorPortalData(client);
  } catch {
    return <InstructorPortal initialError="Não foi possível carregar o portal do instrutor." />;
  }

  return <InstructorPortal initialData={data} />;
}
