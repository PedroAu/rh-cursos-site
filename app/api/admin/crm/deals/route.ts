import { NextResponse } from "next/server";
import { parseCrmJson, runCrmApi } from "@/features/admin/crm/api-auth";
import { createDealSchema } from "@/features/admin/crm/schemas";
import { createCrmDeal } from "@/features/admin/crm/server";
export async function POST(request: Request) {
  return runCrmApi(request, async (client) => {
    const deal = await createCrmDeal(client, await parseCrmJson(request, createDealSchema));
    return NextResponse.json({ ok: true, data: { deal } }, { status: 201 });
  });
}

