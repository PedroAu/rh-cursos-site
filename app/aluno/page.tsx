import { cookies } from "next/headers";

import { fetchStudentPortalData } from "@/lib/supabase/portal-data";
import { createSupabaseSSRClient } from "@/lib/supabase/session";
import { StudentPortal } from "@/views/portal/StudentPortal";

export default async function Page() {
  const cookieStore = await cookies();
  const client = createSupabaseSSRClient({
    getAll: () => cookieStore.getAll().map(({ name, value }) => ({ name, value })),
    setAll: () => {
      // Server Components cannot write cookies; middleware owns refresh.
    }
  });

  if (!client) {
    return <StudentPortal initialError="Supabase não configurado para carregar o portal do aluno." />;
  }

  let data: Awaited<ReturnType<typeof fetchStudentPortalData>>;
  try {
    data = await fetchStudentPortalData(client);
  } catch {
    return <StudentPortal initialError="Não foi possível carregar o portal do aluno." />;
  }

  return <StudentPortal initialData={data} />;
}
