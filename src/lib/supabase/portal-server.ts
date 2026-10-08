import "server-only";

import { cookies } from "next/headers";

import {
  fetchInstructorPortalData,
  fetchStudentPortalData,
  type InstructorPortalData,
  type StudentPortalData
} from "@/lib/supabase/portal-data";
import { createSupabaseSSRClient } from "@/lib/supabase/session";

export type PortalServerState<T> =
  | { status: "ready"; data: T }
  | { status: "session-expired" }
  | { status: "unavailable" };

function isExpiredSession(reason: unknown) {
  return reason instanceof Error && /^Sessão do (aluno|instrutor) indisponível\.$/.test(reason.message);
}

async function getPortalClient() {
  const cookieStore = await cookies();

  return createSupabaseSSRClient({
    getAll: () => cookieStore.getAll().map(({ name, value }) => ({ name, value })),
    setAll: () => {
      // Server Components não podem gravar cookies; middleware e rotas cuidam do refresh.
    }
  });
}

export async function loadStudentPortalState(): Promise<PortalServerState<StudentPortalData>> {
  const client = await getPortalClient();
  if (!client) return { status: "unavailable" };

  try {
    return { status: "ready", data: await fetchStudentPortalData(client) };
  } catch (reason) {
    if (isExpiredSession(reason)) return { status: "session-expired" };
    return { status: "unavailable" };
  }
}

export async function loadInstructorPortalState(): Promise<PortalServerState<InstructorPortalData>> {
  const client = await getPortalClient();
  if (!client) return { status: "unavailable" };

  try {
    return { status: "ready", data: await fetchInstructorPortalData(client) };
  } catch (reason) {
    if (isExpiredSession(reason)) return { status: "session-expired" };
    return { status: "unavailable" };
  }
}
