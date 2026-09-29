import { afterEach, describe, expect, it, vi } from "vitest";

import {
  HttpTelegramSender,
  TelegramDeliveryError,
} from "../src/telegram-sender.js";

function sender(): HttpTelegramSender {
  return new HttpTelegramSender("123456789:secret-token", "-1001234567890", 100);
}

function telegramResponse(status: number, payload: unknown): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HttpTelegramSender", () => {
  it("types HTTP 429 and sanitizes parameters.retry_after", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(telegramResponse(429, {
      ok: false,
      error_code: 429,
      parameters: { retry_after: 120 },
    })));

    await expect(sender().send("safe notification")).rejects.toMatchObject({
      name: "TelegramDeliveryError",
      code: "TELEGRAM_RATE_LIMITED",
      disposition: "RETRYABLE",
      status: 429,
      retryAfterSeconds: 120,
    });
  });

  it("classifies a null HTTP 429 payload from the response status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(telegramResponse(429, null)));

    await expect(sender().send("safe notification")).rejects.toMatchObject({
      code: "TELEGRAM_RATE_LIMITED",
      disposition: "RETRYABLE",
      status: 429,
    });
  });

  it("treats a null successful payload as ambiguous", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(telegramResponse(200, null)));

    await expect(sender().send("safe notification")).rejects.toMatchObject({
      code: "TELEGRAM_RESPONSE_AMBIGUOUS",
      disposition: "AMBIGUOUS",
      status: 200,
    });
  });

  it.each([{}, { ok: false }])(
    "treats a successful HTTP response without authoritative ok=true as ambiguous: %j",
    async (payload) => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(telegramResponse(200, payload)));

      await expect(sender().send("safe notification")).rejects.toMatchObject({
        code: "TELEGRAM_RESPONSE_AMBIGUOUS",
        disposition: "AMBIGUOUS",
        status: 200,
      });
    },
  );

  it.each([undefined, 0, -1, 1.5, 86_401, "120"])(
    "ignores invalid retry_after value %j",
    async (retryAfter) => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(telegramResponse(429, {
        ok: false,
        error_code: 429,
        parameters: { retry_after: retryAfter },
      })));

      await expect(sender().send("safe notification")).rejects.toMatchObject({
        code: "TELEGRAM_RATE_LIMITED",
        retryAfterSeconds: null,
      });
    },
  );

  it.each([408, 500, 503])("classifies HTTP %i as retryable", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(telegramResponse(status, {
      ok: false,
      error_code: status,
    })));

    await expect(sender().send("safe notification")).rejects.toMatchObject({
      code: "TELEGRAM_TEMPORARY_FAILURE",
      disposition: "RETRYABLE",
      status,
    });
  });

  it("classifies non-rate-limit 4xx as permanent", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(telegramResponse(400, {
      ok: false,
      error_code: 400,
    })));

    await expect(sender().send("safe notification")).rejects.toMatchObject({
      code: "TELEGRAM_PERMANENT_FAILURE",
      disposition: "PERMANENT",
      status: 400,
    });
  });

  it("classifies a transport timeout as ambiguous without exposing the token", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(Object.assign(new Error("timed out"), { name: "AbortError" })));

    const error = await sender().send("safe notification").catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(TelegramDeliveryError);
    expect(error).toMatchObject({
      code: "TELEGRAM_TRANSPORT_AMBIGUOUS",
      disposition: "AMBIGUOUS",
      retryAfterSeconds: null,
    });
    expect(String(error)).not.toContain("secret-token");
  });
});
