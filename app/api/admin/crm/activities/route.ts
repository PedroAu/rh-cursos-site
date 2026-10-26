import { NextResponse } from "next/server";
import { parseCrmJson, runCrmApi } from "@/features/admin/crm/api-auth";
import { createActivitySchema } from "@/features/admin/crm/schemas";
import { createCrmActivity } from "@/features/admin/crm/server";
export async function POST(request: Request) {
  return runCrmApi(request, async (client) => {
    const activity = await createCrmActivity(client, await parseCrmJson(request, createActivitySchema));
    return NextResponse.json({ ok: true, data: { activity } }, { status: 201 });
  });
}

