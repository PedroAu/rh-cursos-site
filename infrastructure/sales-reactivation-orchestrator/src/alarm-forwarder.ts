import type { SNSEvent } from "aws-lambda";

import { loadSecret } from "./secrets.js";

type AlarmSummary = {
  name: string;
  state: "ALARM" | "OK" | "INSUFFICIENT_DATA" | "UNKNOWN";
  changedAt: string;
  reason: string;
};

type AlarmForwarderDependencies = {
  loadSecret: typeof loadSecret;
  fetch: typeof globalThis.fetch;
  log: Pick<Console, "info">;
};

const maxFieldLength = 320;

function boundedString(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const normalized = value.replace(/[\r\n\t]+/g, " ").trim();
  return normalized ? normalized.slice(0, maxFieldLength) : fallback;
}

function parseSummary(message: string): AlarmSummary {
  let payload: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(message);
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) payload = parsed as Record<string, unknown>;
  } catch {
    // SNS can carry a non-JSON message. Never forward that raw content.
  }
  const candidateState = boundedString(payload.NewStateValue, "UNKNOWN");
  const state = candidateState === "ALARM" || candidateState === "OK" || candidateState === "INSUFFICIENT_DATA"
    ? candidateState
    : "UNKNOWN";
  return {
    name: boundedString(payload.AlarmName, "alarme operacional"),
    state,
    changedAt: boundedString(payload.StateChangeTime, "horário não informado"),
    reason: boundedString(payload.NewStateReason, "motivo não informado"),
  };
}

export function formatAlarmMessage(summary: AlarmSummary): string {
  return ["RH Cursos — alerta operacional", `Alarme: ${summary.name}`, `Estado: ${summary.state}`, `Horário: ${summary.changedAt}`, `Motivo: ${summary.reason}`].join("\n");
}

export async function forwardAlarmMessage(message: string, env: NodeJS.ProcessEnv, dependencies: AlarmForwarderDependencies): Promise<void> {
  const secretArn = env.ORCHESTRATOR_SECRET_ARN?.trim();
  const allowedChatId = env.TELEGRAM_ALLOWED_CHAT_ID?.trim();
  if (!secretArn || !allowedChatId || allowedChatId === "0") throw new Error("Alarm forwarding is not configured for an authorized Telegram chat.");
  const secret = await dependencies.loadSecret(secretArn);
  if (secret.telegramChatId !== allowedChatId) throw new Error("Alarm forwarding secret does not match the authorized Telegram chat.");
  const summary = parseSummary(message);
  const response = await dependencies.fetch(`https://api.telegram.org/bot${secret.telegramBotToken}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: secret.telegramChatId, text: formatAlarmMessage(summary), disable_web_page_preview: true }),
  });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok || typeof payload !== "object" || payload === null || (payload as { ok?: unknown }).ok !== true) throw new Error("Telegram did not confirm alarm delivery.");
  dependencies.log.info(JSON.stringify({ event: "alarm_delivery_confirmed", alarmName: summary.name, state: summary.state }));
}

export async function handler(event: SNSEvent): Promise<void> {
  for (const record of event.Records) await forwardAlarmMessage(record.Sns.Message, process.env, { loadSecret, fetch: globalThis.fetch, log: console });
}

export const alarmForwarderInternals = { parseSummary };
