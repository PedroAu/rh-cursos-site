import { NextResponse } from "next/server";
import { parseCrmPagination, runCrmApi } from "@/features/admin/crm/api-auth";
import { listCrmWorkspace } from "@/features/admin/crm/server";
export async function GET(request: Request) {
  return runCrmApi(request, async (client) => NextResponse.json(await listCrmWorkspace(client, parseCrmPagination(request))));
}

