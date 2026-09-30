import type { TelegramSender } from "./types.js";

type TelegramApiPayload = {
  ok?: boolean;
  error_code?: number;
  description?: string;
  parameters?: { retry_after?: unknown };
};

export type TelegramDeliveryDisposition = "RETRYABLE" | "PERMANENT" | "AMBIGUOUS";

export class TelegramDeliveryError extends Error {
  override readonly name = "TelegramDeliveryError";

  constructor(
    message: string,
    readonly code: string,
    readonly disposition: TelegramDeliveryDisposition,
    readonly status: number | null,
    readonly retryAfterSeconds: number | null = null,
    options?: ErrorOptions,
  ) {
    super(message, options);
  }
}

function retryAfterSeconds(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1 || value > 86_400) {
    return null;
  }
  return value;
}

function isTelegramApiPayload(value: unknown): value is TelegramApiPayload {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function errorForResponse(status: number, payload: TelegramApiPayload): TelegramDeliveryError {
  const apiStatus = Number.isSafeInteger(payload.error_code) ? payload.error_code as number : status;
  if (apiStatus === 429 || status === 429) {
    return new TelegramDeliveryError(
      "Telegram rate limited the notification.",
      "TELEGRAM_RATE_LIMITED",
      "RETRYABLE",
      429,
      retryAfterSeconds(payload.parameters?.retry_after),
    );
  }
  if (apiStatus === 408 || status === 408 || apiStatus >= 500 || status >= 500) {
    return new TelegramDeliveryError(
      "Telegram temporarily rejected the notification.",
      "TELEGRAM_TEMPORARY_FAILURE",
      "RETRYABLE",
      status,
    );
  }
  return new TelegramDeliveryError(
    "Telegram permanently rejected the notification.",
    "TELEGRAM_PERMANENT_FAILURE",
    "PERMANENT",
    status,
  );
}

export class HttpTelegramSender implements TelegramSender {
  constructor(
    private readonly botToken: string,
    private readonly chatId: string,
    private readonly timeoutMs: number,
  ) {}

  async send(text: string): Promise<void> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      let response: Response;
      try {
        response = await fetch(`https://api.telegram.org/bot${this.botToken}/sendMessage`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ chat_id: this.chatId, text, disable_web_page_preview: true }),
          signal: controller.signal,
        });
      } catch (error) {
        throw new TelegramDeliveryError(
          "Telegram delivery outcome is unknown after a transport failure.",
          "TELEGRAM_TRANSPORT_AMBIGUOUS",
          "AMBIGUOUS",
          null,
          null,
          { cause: error },
        );
      }

      let payload: TelegramApiPayload;
      try {
        const parsed: unknown = await response.json();
        if (!isTelegramApiPayload(parsed)) {
          if (response.ok) {
            throw new TelegramDeliveryError(
              "Telegram delivery outcome is unknown because its response was invalid.",
              "TELEGRAM_RESPONSE_AMBIGUOUS",
              "AMBIGUOUS",
              response.status,
            );
          }
          payload = {};
        } else {
          payload = parsed;
        }
      } catch (error) {
        if (response.ok) {
          throw new TelegramDeliveryError(
            "Telegram delivery outcome is unknown because its response was invalid.",
            "TELEGRAM_RESPONSE_AMBIGUOUS",
            "AMBIGUOUS",
            response.status,
            null,
            { cause: error },
          );
        }
        payload = {};
      }
      if (response.ok && payload.ok !== true) {
        throw new TelegramDeliveryError(
          "Telegram delivery outcome is unknown because success was not confirmed.",
          "TELEGRAM_RESPONSE_AMBIGUOUS",
          "AMBIGUOUS",
          response.status,
        );
      }
      if (!response.ok) throw errorForResponse(response.status, payload);
    } finally {
      clearTimeout(timeout);
    }
  }
}

export const telegramSenderInternals = { retryAfterSeconds };
