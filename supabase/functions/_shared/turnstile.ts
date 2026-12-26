// Conferência no servidor do Cloudflare Turnstile. Usada pelas rotas Next e
// pela Edge Function: não importar nada específico de Node ou de Deno.
//
// Sem TURNSTILE_SECRET_KEY a conferência fica desligada. Se o serviço não
// responder, o envio passa: os limites de tentativas continuam valendo. Token
// ausente ou recusado pela Cloudflare nunca passa.

// Vai em cabeçalho, e não no corpo, para não depender dos schemas estritos:
// uma versão antiga do servidor apenas ignora o cabeçalho.
export const TURNSTILE_TOKEN_HEADER = "x-turnstile-token";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048;
const TIMEOUT_MS = 5000;

// Falhas do serviço ou da nossa configuração, e não do visitante.
const SERVICE_FAULTS = ["internal-error", "invalid-input-secret", "missing-input-secret"];

export const TURNSTILE_REJECTED_MESSAGE =
  "Não foi possível confirmar a verificação de segurança. Recarregue a página e tente novamente.";

export type TurnstileResult =
  | { allowed: true; status: "disabled" | "verified" }
  | { allowed: true; status: "unavailable"; reason: string }
  | { allowed: false; status: "rejected"; reason: string };

export async function verifyTurnstile({
  secret,
  token,
  action,
  remoteIp,
  fetchImpl = fetch,
}: {
  secret: string | undefined;
  token: string | undefined;
  action: "checkout" | "pre_inscricao";
  remoteIp: string;
  fetchImpl?: typeof fetch;
}): Promise<TurnstileResult> {
  const key = secret?.trim();
  if (!key) return { allowed: true, status: "disabled" };
  if (!token || token.length > MAX_TOKEN_LENGTH) {
    return { allowed: false, status: "rejected", reason: "missing-input-response" };
  }

  let body: { success?: unknown; action?: unknown; "error-codes"?: unknown } | null;
  try {
    const response = await fetchImpl(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: key,
        response: token,
        ...(remoteIp && remoteIp !== "unknown" ? { remoteip: remoteIp } : {}),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    body = await response.json();
  } catch {
    return { allowed: true, status: "unavailable", reason: "transport" };
  }

  if (body?.success === true) {
    if (typeof body.action === "string" && body.action && body.action !== action) {
      return { allowed: false, status: "rejected", reason: "action-mismatch" };
    }
    return { allowed: true, status: "verified" };
  }

  if (body?.success !== false) {
    return { allowed: true, status: "unavailable", reason: "invalid-response" };
  }

  const codes = Array.isArray(body["error-codes"]) ? body["error-codes"].map(String) : [];
  const fault = codes.find((code) => SERVICE_FAULTS.includes(code));
  if (fault) return { allowed: true, status: "unavailable", reason: fault };
  return { allowed: false, status: "rejected", reason: codes.join(",") || "rejected" };
}
