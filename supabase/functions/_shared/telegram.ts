const TELEGRAM_API_BASE_URL = "https://api.telegram.org";
const DEFAULT_TIMEOUT_MS = 2_500;
const MAX_FIELD_LENGTH = 500;
const MAX_MESSAGE_LENGTH = 3_900;

export type TelegramNotificationField = {
  label: string;
  value?: string | number | null;
};

export type TelegramNotification = {
  title: string;
  fields: TelegramNotificationField[];
  phone?: string | null;
};

export type TelegramNotificationResult =
  | { status: "sent" }
  | { status: "not_configured" }
  | { status: "api_error"; httpStatus?: number }
  | { status: "network_error" };

type TelegramDependencies = {
  fetchImpl?: typeof fetch;
  getEnv?: (name: string) => string | undefined;
  timeoutMs?: number;
};

type RuntimeWithDeno = typeof globalThis & {
  Deno?: {
    env: {
      get(name: string): string | undefined;
    };
  };
};

function runtimeEnv(name: string): string | undefined {
  return (globalThis as RuntimeWithDeno).Deno?.env.get(name);
}

function compactText(value: string | number, maxLength = MAX_FIELD_LENGTH): string {
  const normalized = String(value).replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1)}…`;
}

export function escapeTelegramHtml(value: string | number): string {
  return compactText(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function buildWhatsAppUrl(phone?: string | null): string | undefined {
  if (!phone) return undefined;

  const hasExplicitCountryCode = phone.trim().startsWith("+");
  let digits = phone.replace(/\D/g, "");
  if (!hasExplicitCountryCode && (digits.length === 10 || digits.length === 11)) {
    digits = `55${digits}`;
  }
  if (digits.length < 8 || digits.length > 15) return undefined;

  return `https://wa.me/${digits}`;
}

export function buildTelegramMessage(notification: TelegramNotification): string {
  let message = `<b>🔔 ${escapeTelegramHtml(notification.title)}</b>`;

  for (const field of notification.fields) {
    if (field.value === undefined || field.value === null || field.value === "") continue;
    const line = `<b>${escapeTelegramHtml(field.label)}:</b> ${escapeTelegramHtml(field.value)}`;
    const candidate = `${message}\n${line}`;
    if (candidate.length > MAX_MESSAGE_LENGTH) continue;
    message = candidate;
  }

  return message;
}

export async function sendTelegramNotification(
  notification: TelegramNotification,
  dependencies: TelegramDependencies = {}
): Promise<TelegramNotificationResult> {
  const getEnv = dependencies.getEnv ?? runtimeEnv;
  const token = getEnv("TELEGRAM_BOT_TOKEN")?.trim();
  const chatId = getEnv("TELEGRAM_CHAT_ID")?.trim();

  if (!token || !chatId) return { status: "not_configured" };

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    dependencies.timeoutMs ?? DEFAULT_TIMEOUT_MS
  );
  const whatsappUrl = buildWhatsAppUrl(notification.phone);

  try {
    const response = await (dependencies.fetchImpl ?? fetch)(
      `${TELEGRAM_API_BASE_URL}/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          chat_id: chatId,
          text: buildTelegramMessage(notification),
          parse_mode: "HTML",
          disable_web_page_preview: true,
          ...(whatsappUrl
            ? {
                reply_markup: {
                  inline_keyboard: [[{ text: "Conversar no WhatsApp", url: whatsappUrl }]],
                },
              }
            : {}),
        }),
      }
    );

    const responseBody = (await response.json().catch(() => null)) as { ok?: boolean } | null;
    if (!response.ok || responseBody?.ok === false) {
      return { status: "api_error", httpStatus: response.status };
    }

    return { status: "sent" };
  } catch {
    return { status: "network_error" };
  } finally {
    clearTimeout(timeout);
  }
}

export function logTelegramNotificationResult(
  source: "leads" | "enrollments",
  result: TelegramNotificationResult
): void {
  if (result.status === "sent") return;

  const safeContext = {
    source,
    status: result.status,
    ...(result.status === "api_error" ? { httpStatus: result.httpStatus } : {}),
  };

  if (result.status === "not_configured") {
    console.warn("telegram.notification skipped", safeContext);
    return;
  }

  console.error("telegram.notification failed", safeContext);
}
