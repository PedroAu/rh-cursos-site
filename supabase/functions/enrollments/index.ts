// Edge Function: enrollments
// Substitui app/api/enrollments/route.ts no deploy estático.
// Valida com Zod e delega a lógica de negócio à RPC registrar_inscricao_publica
// (SECURITY DEFINER — valida turma, vagas e cria aluno + inscrição atomicamente).

import { parseEnrollmentAttribution } from "../_shared/enrollment-attribution.ts";
import { readLimitedBody } from "../_shared/read-limited-body.ts";
import { handleOptions, jsonResponse, isOriginAllowed } from "../_shared/cors.ts";
import {
  getEnrollmentErrorMessage,
  getEnrollmentErrorStatus,
} from "../_shared/enrollment-errors.ts";
import { isAdminResourceError } from "../_shared/admin-resource-errors.ts";
import { resolveEnrollmentClassIdOrThrow } from "../_shared/enrollment-class-resolution.ts";
import { anonClient, adminClient } from "../_shared/supabase.ts";
import { checkRateLimit, clientIp, rateLimitConfigs } from "../_shared/rate-limit.ts";
import {
  TURNSTILE_REJECTED_MESSAGE,
  TURNSTILE_TOKEN_HEADER,
  verifyTurnstile,
} from "../_shared/turnstile.ts";
import { isLockdownActive, LOCKDOWN_RESPONSE_BODY } from "../_shared/lockdown.ts";
import {
  logTelegramNotificationResult,
  sendTelegramNotification,
} from "../_shared/telegram.ts";
import {
  enrollmentReceiptSchema,
  enrollmentSchema,
  type EnrollmentInput,
} from "../_shared/validation.ts";

// REC-107: corpo máximo aceito antes de qualquer parse, defesa contra payload
// excessivo. O maior payload legítimo (todos os campos no limite de
// enrollmentSchema) fica bem abaixo de 8 KiB.
const MAX_BODY_BYTES = 8 * 1024;

function toTipoAluno(type: EnrollmentInput["enrollmentType"]): "PF" | "PJ" | "Servidor" {
  if (type === "Empresa") return "PJ";
  if (type === "Órgão público") return "Servidor";
  return "PF";
}

Deno.serve(async (request) => {
  const preflight = handleOptions(request);
  if (preflight) return preflight;

  if (request.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405, request);
  }

  if (isLockdownActive()) {
    return jsonResponse(LOCKDOWN_RESPONSE_BODY, 503, request);
  }

  const origin = request.headers.get("origin");
  if (!isOriginAllowed(origin)) {
    return jsonResponse({ ok: false, error: "Origin not allowed" }, 403, request);
  }

  const ip = clientIp(request);
  const rate = await checkRateLimit(`enrollment:${ip}`, rateLimitConfigs.enrollment);
  if (!rate.allowed) {
    return jsonResponse(
      { ok: false, error: "Muitas tentativas. Tente novamente mais tarde." },
      429,
      request,
      { "Retry-After": rate.retryAfter.toString() }
    );
  }

  // Enforce the limit on direct Edge calls too, before materializing JSON.
  const rawBody = await readLimitedBody(request, MAX_BODY_BYTES);
  if (rawBody === null) {
    return jsonResponse({ ok: false, error: "Corpo da requisição excede o tamanho máximo permitido ou é inválido." }, 413, request);
  }

  let payload: unknown = null;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    payload = null;
  }
  if (!payload) {
    return jsonResponse({ ok: false, error: "Invalid request body" }, 400, request);
  }

  const parsed = enrollmentSchema.safeParse(payload);
  if (!parsed.success) {
    return jsonResponse(
      { ok: false, error: "Validation failed", details: parsed.error.flatten() },
      400,
      request
    );
  }

  const data = parsed.data;

  const turnstile = await verifyTurnstile({
    secret: Deno.env.get("TURNSTILE_SECRET_KEY"),
    token: request.headers.get(TURNSTILE_TOKEN_HEADER) ?? undefined,
    action: "pre_inscricao",
    remoteIp: ip,
  });
  if (turnstile.status === "unavailable") console.warn("turnstile_unavailable", turnstile.reason);
  if (!turnstile.allowed) {
    console.warn("turnstile_rejected", turnstile.reason);
    return jsonResponse({ ok: false, error: TURNSTILE_REJECTED_MESSAGE }, 403, request);
  }

  try {
    const supabase = anonClient();
    const { data: directClassRows, error: directClassError } = await supabase
      .from("turma")
      .select("id,curso_id,status,vagas_restantes")
      .eq("id", data.classId)
      .eq("curso_id", data.courseId)
      .limit(1);
    if (directClassError) throw directClassError;

    const directClass = directClassRows?.[0];
    const resolvedClassId = resolveEnrollmentClassIdOrThrow({
      directClass:
        directClass && directClass.vagas_restantes > 0
          ? directClass
          : directClass
            ? { id: directClass.id, status: "Encerrada" }
            : null,
    });

    // REC-107: REC-101 revogou `execute` de `anon`/`authenticated` sobre esta
    // RPC (SEV-0, FND-02). Seguindo o mesmo padrão já aplicado por REC-102 a
    // `leads/index.ts` (endpoint controlado com RPC/insert direto revogado do
    // público), a chamada da RPC usa `adminClient()` (service_role,
    // server-only, já detém `grant execute on all functions in schema public`
    // desde 20260604164120_content_access_alignment.sql — nenhuma migration
    // nova de grant é necessária). As leituras de `turma` acima permanecem em
    // `anonClient()` porque já são publicamente legíveis via RLS/grants de
    // REC-103/REC-104 e não precisam de privilégio elevado (least privilege).
    const rpcInput = {
      p_nome_completo: data.studentName,
      p_email: data.email,
      p_cpf: data.cpf,
      p_telefone: data.phone,
      p_cargo: data.jobTitle,
      p_orgao: data.organization,
      p_tipo_aluno: toTipoAluno(data.enrollmentType),
      p_turma_id: resolvedClassId,
      p_tipo_inscricao: data.enrollmentType,
      p_forma_pagamento: null,
      p_observacoes: data.notes,
    };
    const attribution = parseEnrollmentAttribution(data.attribution, resolvedClassId);
    const { data: enrollmentId, error } = attribution
      ? await adminClient().rpc("registrar_inscricao_publica_com_origem", { ...rpcInput, p_atribuicao: attribution })
      : await adminClient().rpc("registrar_inscricao_publica", rpcInput);

    if (error) throw error;

    // Compatibilidade com projetos que ainda têm a versão legada da RPC, que
    // retornava `inscricao.id` em vez de `codigo_confirmacao`.
    const { data: enrollmentRow, error: enrollmentLookupError } = await adminClient()
      .from("inscricao")
      .select("codigo_confirmacao")
      .eq("id", enrollmentId)
      .maybeSingle();
    if (enrollmentLookupError) throw enrollmentLookupError;
    const confirmationCode = enrollmentRow?.codigo_confirmacao ?? enrollmentId;

    const receipt = enrollmentReceiptSchema.safeParse({
      ok: true,
      enrollmentId: confirmationCode,
      classId: resolvedClassId,
    });
    if (!receipt.success) {
      throw new Error("RPC retornou recibo de pré-inscrição inválido.");
    }

    try {
      const telegramResult = await sendTelegramNotification({
        title: "Nova inscrição no site",
        phone: data.phone,
        fields: [
          { label: "Nome", value: data.studentName },
          { label: "Telefone", value: data.phone },
          { label: "E-mail", value: data.email },
          { label: "Organização", value: data.organization },
          { label: "Tipo de inscrição", value: data.enrollmentType },
          { label: "Curso", value: data.courseId },
          { label: "Turma", value: resolvedClassId },
          { label: "Confirmação", value: confirmationCode },
        ],
      });
      logTelegramNotificationResult("enrollments", telegramResult);
    } catch {
      logTelegramNotificationResult("enrollments", { status: "network_error" });
    }

    return jsonResponse(receipt.data, 201, request, {
      "X-RateLimit-Remaining": rate.remaining.toString(),
    });
  } catch (error) {
    console.error("enrollments.create error:", error instanceof Error ? error.message : error);
    const status = isAdminResourceError(error)
      ? error.status
      : getEnrollmentErrorStatus(error) ?? 500;
    const publicMessage = isAdminResourceError(error)
      ? error.message
      : getEnrollmentErrorMessage(error) ?? "Erro ao registrar inscrição.";
    return jsonResponse(
      { ok: false, error: publicMessage },
      status,
      request
    );
  }
});
