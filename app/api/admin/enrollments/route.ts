import { NextResponse } from "next/server";

import { logger } from "@/lib/logger";
import { applyNoStore } from "@/lib/security-headers";
import { requireAdminApi } from "@/lib/supabase/admin-api-auth";
import { countCampaignEnrollments, exportCampaignEnrollments, listEnrollments, normalizeListParams } from "@/lib/supabase/admin-read-models";

/**
 * Read model administrativo de INSCRIÇÕES (REC-303 — fecha FND-08).
 *
 * Rota same-origin NET-NEW, autorizada server-side por `requireAdminApi`
 * (primeira ativação real de `requireServerRole`/REC-203). Reload, paginação e
 * filtros (turma, status, busca por nome/email) retornam dados autorizados.
 * O HMAC de produção permanece intocado — ver nota em `admin-api-auth.ts`.
 */
// REC-408: dados administrativos autenticados são `no-store` (AC4), inclusive
// as respostas de negação (401/403/503) devolvidas por `requireAdminApi` e o 500.
export async function GET(request: Request) {
  return applyNoStore(await handleGet(request));
}

async function handleGet(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) {
    return guard.response;
  }

  try {
    const search = new URL(request.url).searchParams;
    if (search.get("export") === "campaign") {
      const classId = search.get("classId") ?? "";
      if (!/^[A-Za-z0-9_-]{1,80}$/.test(classId)) {
        return NextResponse.json({ ok: false, error: "Informe uma turma para exportar." }, { status: 400 });
      }
      const rawPage = search.get("page") ?? "1";
      if (!/^[1-9][0-9]{0,4}$/.test(rawPage)) {
        return NextResponse.json({ ok: false, error: "Lote inválido." }, { status: 400 });
      }
      const result = await exportCampaignEnrollments(guard.adminClient, classId, Number(rawPage));
      return NextResponse.json(result, {
        headers: { "Content-Disposition": `attachment; filename="inscricoes-${classId}-lote-${rawPage}.json"` },
      });
    }

    const params = normalizeListParams(search);
    const [result, campaignTotal] = await Promise.all([
      listEnrollments(guard.adminClient, params),
      params.classId ? countCampaignEnrollments(guard.adminClient, params.classId) : undefined,
    ]);
    return NextResponse.json({ ok: true, ...result, ...(campaignTotal !== undefined ? { campaignTotal } : {}) });
  } catch (error) {
    logger.error("api/admin/enrollments.list error", {
      err: error,
      route: "api/admin/enrollments",
    });
    return NextResponse.json({ ok: false, error: "Erro ao listar inscrições." }, { status: 500 });
  }
}
