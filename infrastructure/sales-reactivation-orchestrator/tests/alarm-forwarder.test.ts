import { describe, expect, it, vi } from "vitest";

import { alarmForwarderInternals, formatAlarmMessage, forwardAlarmMessage } from "../src/alarm-forwarder.js";

const secret = { supabaseUrl: "https://example.supabase.co", supabaseServiceRoleKey: "x".repeat(20), unsubscribeSecret: "u".repeat(32), sesEventsWebhookSecret: "w".repeat(32), publicBaseUrl: "https://www.rhcursos.com.br", telegramBotToken: "bot-token-not-logged-123", telegramChatId: "12345" };
const environment = { ORCHESTRATOR_SECRET_ARN: "arn:aws:secretsmanager:sa-east-1:123456789012:secret:orchestrator", TELEGRAM_ALLOWED_CHAT_ID: "12345" };

describe("alarm forwarder", () => {
  it("forwards only expected CloudWatch fields to the authorized chat", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    const info = vi.fn();
    await forwardAlarmMessage(JSON.stringify({ AlarmName: "OperationsAlarmDeliveryCanary", NewStateValue: "ALARM", StateChangeTime: "2026-09-30T12:00:00Z", NewStateReason: "Threshold Crossed", sensitive: "must-not-be-forwarded" }), environment, { loadSecret: vi.fn().mockResolvedValue(secret), fetch, log: { info } });
    expect(fetch).toHaveBeenCalledOnce();
    const [, options] = fetch.mock.calls[0] ?? [];
    expect(String(options?.body)).toContain("OperationsAlarmDeliveryCanary");
    expect(String(options?.body)).not.toContain("must-not-be-forwarded");
    expect(String(options?.body)).not.toContain(secret.telegramBotToken);
    expect(info).toHaveBeenCalledWith(expect.stringContaining("alarm_delivery_confirmed"));
  });

  it("refuses a secret whose chat is not explicitly authorized", async () => {
    await expect(forwardAlarmMessage("{}", environment, { loadSecret: vi.fn().mockResolvedValue({ ...secret, telegramChatId: "999" }), fetch: vi.fn<typeof globalThis.fetch>(), log: { info: vi.fn() } })).rejects.toThrow("does not match");
  });

  it("does not echo a non-JSON SNS message into Telegram", () => {
    const message = formatAlarmMessage(alarmForwarderInternals.parseSummary("sensitive raw SNS content"));
    expect(message).not.toContain("sensitive raw SNS content");
    expect(message).toContain("alarme operacional");
  });
});
