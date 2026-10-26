import { NextResponse } from "next/server";
import { parseCrmJson, parseCrmPagination, runCrmApi } from "@/features/admin/crm/api-auth";
import { crmIdSchema, updateDealSchema } from "@/features/admin/crm/schemas";
import { CrmServiceError, listCrmEvents, updateCrmDeal } from "@/features/admin/crm/server";
type Context = { params: Promise<{ dealId: string }> };
async function resolveId(context: Context) {
  const result = crmIdSchema.safeParse((await context.params).dealId);
  if (!result.success) throw new CrmServiceError(400, "Oportunidade inválida.");
  return result.data;
}
export async function GET(request: Request, context: Context) {
  return runCrmApi(request, async (client) => NextResponse.json(await listCrmEvents(client, await resolveId(context), parseCrmPagination(request))));
}
export async function PATCH(request: Request, context: Context) {
  return runCrmApi(request, async (client) => {
    const deal = await updateCrmDeal(client, await resolveId(context), await parseCrmJson(request, updateDealSchema));
    return NextResponse.json({ ok: true, data: { deal } });
  });
}

