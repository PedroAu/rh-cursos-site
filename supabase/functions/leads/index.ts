// Edge Function: leads
// Substitui app/api/leads/route.ts no deploy estático.
// Cria um lead no Supabase. Persistência via adminClient() (service-role, server-only):
// insert direto por anon/authenticated foi revogado (REC-102), este endpoint é o único
// caminho de escrita, com validação, rate limit e checagem de origem já aplicados abaixo.

import { readLimitedBody } from "../_shared/read-limited-body.ts";
import { publicLeadSchema } from "../_shared/validation.ts";
import { handleOptions, jsonResponse, isOriginAllowed } from "../_shared/cors.ts";
import { adminClient } from "../_shared/supabase.ts";
import { checkRateLimit, clientIp, rateLimitConfigs } from "../_shared/rate-limit.ts";
import { isLockdownActive, LOCKDOWN_RESPONSE_BODY } from "../_shared/lockdown.ts";
import {
  logTelegramNotificationResult,
  sendTelegramNotification,
} from "../_shared/telegram.ts";

// The same 8 KiB budget applies to direct Edge calls and the BFF.
const MAX_BODY_BYTES = 8 * 1024;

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
  const rate = await checkRateLimit(`lead:${ip}`, rateLimitConfigs.lead);
  if (!rate.allowed) {
    return jsonResponse(
      { ok: false, error: "Muitas tentativas. Tente novamente mais tarde." },
      429,
      request,
      { "Retry-After": rate.retryAfter.toString() }
    );
  }

  const rawBody = await readLimitedBody(request, MAX_BODY_BYTES);
  if (rawBody === null) {
    return jsonResponse({ ok: false, error: "Corpo da requisição excede o tamanho máximo permitido ou é inválido." }, 413, request);
  }
  let input: unknown;
  try {
    input = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ ok: false, error: "Corpo da requisição inválido." }, 400, request);
  }
  const parsed = publicLeadSchema.safeParse(input);
  if (!parsed.success) {
    return jsonResponse({ ok: false, error: "Dados do contato inválidos." }, 400, request);
  }
  const payload = parsed.data;

  try {
    const supabase = adminClient();
    const { error } = await supabase
      .from("lead")
      .insert({
        nome: payload.name,
        email: payload.email,
        telefone: payload.phone,
        tipo:
          payload.type === "Consultoria"
            ? "Mentoria"
            : payload.type === "Orçamento"
              ? "Orcamento"
              : payload.type ?? "Contato",
        orgao: payload.organization,
        num_participantes: payload.teamSize,
        tema_interesse: payload.courseInterest,
        curso_id: payload.courseId,
        origem: payload.origin,
        modalidade_preferida: payload.preferredModality,
        objetivo_treinamento: payload.trainingObjective,
        tema_treinamento: payload.trainingTheme,
        desafios_principais: payload.mainChallenges,
        mensagem: payload.message,
        status_crm: "Novo",
      });

    if (error) throw error;

    try {
      const telegramResult = await sendTelegramNotification({
        title: "Novo contato no site",
        phone: payload.phone,
        fields: [
          { label: "Nome", value: payload.name },
          { label: "Telefone", value: payload.phone },
          { label: "E-mail", value: payload.email },
          { label: "Interesse", value: payload.courseInterest },
          { label: "Organização", value: payload.organization },
          { label: "Origem", value: payload.origin },
          { label: "Mensagem", value: payload.message },
        ],
      });
      logTelegramNotificationResult("leads", telegramResult);
    } catch {
      logTelegramNotificationResult("leads", { status: "network_error" });
    }

    return jsonResponse({ ok: true }, 201, request);
  } catch (error) {
    console.error("leads.create error:", error instanceof Error ? error.message : error);
    return jsonResponse({ ok: false, error: "Erro ao criar lead." }, 500, request);
  }
});
