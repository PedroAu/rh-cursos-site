import { describe, expect, it, vi } from "vitest";

import {
  buildTelegramMessage,
  buildWhatsAppUrl,
  escapeTelegramHtml,
  sendTelegramNotification,
} from "../../../supabase/functions/_shared/telegram";

describe("telegram notifications", () => {
  it("escapes user-controlled HTML and compacts whitespace", () => {
    expect(escapeTelegramHtml("  <b>Pedro & equipe</b>  \n teste  ")).toBe(
      "&lt;b&gt;Pedro &amp; equipe&lt;/b&gt; teste"
    );
  });

  it("formats only populated fields", () => {
    expect(
      buildTelegramMessage({
        title: "Novo <lead>",
        fields: [
          { label: "Nome", value: "Maria & João" },
          { label: "Telefone", value: "" },
          { label: "Mensagem", value: null },
        ],
      })
    ).toBe("<b>🔔 Novo &lt;lead&gt;</b>\n<b>Nome:</b> Maria &amp; João");
  });

  it("keeps the complete Telegram message below the API limit", () => {
    const message = buildTelegramMessage({
      title: "Novo contato",
      fields: [
        ...Array.from({ length: 20 }, (_, index) => ({
          label: `Campo ${index}`,
          value: "<&>".repeat(200),
        })),
        { label: "Confirmação", value: "ABC-123" },
      ],
    });

    expect(message.length).toBeLessThanOrEqual(3_900);
    expect(message).toContain("<b>Confirmação:</b> ABC-123");
    expect(message.endsWith("</b>")).toBe(false);
    expect(message.match(/<b>/g)?.length).toBe(message.match(/<\/b>/g)?.length);
  });

  it("builds a Brazilian WhatsApp URL without exposing formatting characters", () => {
    expect(buildWhatsAppUrl("(61) 99999-9999")).toBe("https://wa.me/5561999999999");
    expect(buildWhatsAppUrl("+1 (202) 555-0123")).toBe("https://wa.me/12025550123");
    expect(buildWhatsAppUrl("123")).toBeUndefined();
  });

  it("skips the request when secrets are not configured", async () => {
    const fetchImpl = vi.fn();

    await expect(
      sendTelegramNotification(
        { title: "Novo contato", fields: [] },
        { getEnv: () => undefined, fetchImpl }
      )
    ).resolves.toEqual({ status: "not_configured" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("sends an escaped message to the configured personal chat", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    const getEnv = (name: string) =>
      ({ TELEGRAM_BOT_TOKEN: "123:secret", TELEGRAM_CHAT_ID: "987654" })[name];

    await expect(
      sendTelegramNotification(
        {
          title: "Novo contato",
          phone: "(61) 99999-9999",
          fields: [{ label: "Nome", value: "<script>alert(1)</script>" }],
        },
        { getEnv, fetchImpl }
      )
    ).resolves.toEqual({ status: "sent" });

    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(String(init.body));
    expect(url).toBe("https://api.telegram.org/bot123:secret/sendMessage");
    expect(body.chat_id).toBe("987654");
    expect(body.text).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(body.reply_markup.inline_keyboard[0][0].url).toBe("https://wa.me/5561999999999");
  });

  it("reports API and network failures without throwing", async () => {
    const getEnv = (name: string) =>
      ({ TELEGRAM_BOT_TOKEN: "123:secret", TELEGRAM_CHAT_ID: "987654" })[name];
    const apiFailure = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: false }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    );
    const networkFailure = vi.fn().mockRejectedValue(new Error("offline"));
    const invalidJson = vi.fn().mockResolvedValue(
      new Response("not-json", { status: 200 })
    );
    const missingConfirmation = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ result: {} }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    await expect(
      sendTelegramNotification(
        { title: "Novo contato", fields: [] },
        { getEnv, fetchImpl: apiFailure }
      )
    ).resolves.toEqual({ status: "api_error", httpStatus: 400 });
    await expect(
      sendTelegramNotification(
        { title: "Novo contato", fields: [] },
        { getEnv, fetchImpl: networkFailure }
      )
    ).resolves.toEqual({ status: "network_error" });
    await expect(
      sendTelegramNotification(
        { title: "Novo contato", fields: [] },
        { getEnv, fetchImpl: invalidJson }
      )
    ).resolves.toEqual({ status: "api_error", httpStatus: 200 });
    await expect(
      sendTelegramNotification(
        { title: "Novo contato", fields: [] },
        { getEnv, fetchImpl: missingConfirmation }
      )
    ).resolves.toEqual({ status: "api_error", httpStatus: 200 });
  });

  it("aborts a request that exceeds the configured timeout", async () => {
    const getEnv = (name: string) =>
      ({ TELEGRAM_BOT_TOKEN: "123:secret", TELEGRAM_CHAT_ID: "987654" })[name];
    const fetchImpl = vi.fn((_url: string | URL | Request, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
      })
    );

    await expect(
      sendTelegramNotification(
        { title: "Novo contato", fields: [] },
        { getEnv, fetchImpl, timeoutMs: 1 }
      )
    ).resolves.toEqual({ status: "network_error" });
  });
});
