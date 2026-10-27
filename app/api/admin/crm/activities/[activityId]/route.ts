import { NextResponse } from "next/server";
import { parseCrmJson, runCrmApi } from "@/features/admin/crm/api-auth";
import { crmIdSchema, completeActivitySchema } from "@/features/admin/crm/schemas";
import { completeCrmActivity, CrmServiceError } from "@/features/admin/crm/server";
export async function PATCH(request: Request, context: { params: Promise<{ activityId: string }> }) {
  return runCrmApi(request, async (client) => {
    const id = crmIdSchema.safeParse((await context.params).activityId);
    if (!id.success) throw new CrmServiceError(400, "Atividade inválida.");
    const { completed } = await parseCrmJson(request, completeActivitySchema);
    const activity = await completeCrmActivity(client, id.data, completed);
    return NextResponse.json({ ok: true, data: { activity } });
  });
}

