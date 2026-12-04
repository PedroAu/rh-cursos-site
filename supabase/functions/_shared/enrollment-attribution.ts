// Cada lote cabe no limite de 64 KiB da importação, mesmo com identificadores no tamanho máximo.
export const CAMPAIGN_EXPORT_BATCH_SIZE = 75;

const params = ["utm_campaign", "utm_source", "utm_medium", "utm_content"] as const;
const timestampParam = "rh_attribution_at";
const token = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/;
const channels = new Set([
  "site", "blog", "linkedin", "linkedin-newsletter", "instagram", "facebook", "youtube",
  "email", "whatsapp", "whatsapp-canal", "telefone", "google-business", "bing-places", "search-console",
]);

export type EnrollmentAttribution = Record<(typeof params)[number], string> & {
  classId: string;
  capturedAt?: string;
};

function validCaptureTime(value: unknown, now: number) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return undefined;
  const time = Date.parse(value);
  const maxAge = 90 * 24 * 60 * 60 * 1000;
  return Number.isFinite(time) && new Date(time).toISOString() === value && time <= now && now - time <= maxAge
    ? value : undefined;
}

export function parseEnrollmentAttribution(value: unknown, expectedClassId?: string, now = Date.now()): EnrollmentAttribution | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const { classId, utm_campaign, utm_source, utm_medium, utm_content, capturedAt } = value as Record<string, unknown>;
  if (typeof classId !== "string" || !token.test(classId) || (expectedClassId !== undefined && classId !== expectedClassId)) return undefined;
  if (typeof utm_source !== "string" || !channels.has(utm_source)) return undefined;
  if (typeof utm_campaign !== "string" || !token.test(utm_campaign)
      || typeof utm_medium !== "string" || !token.test(utm_medium)
      || typeof utm_content !== "string" || !token.test(utm_content)) return undefined;
  const captureTime = validCaptureTime(capturedAt, now);
  return { classId, utm_campaign, utm_source, utm_medium, utm_content, ...(captureTime ? { capturedAt: captureTime } : {}) };
}

export function attributionFromQuery(search: Pick<URLSearchParams, "getAll">, firstAccess?: string) {
  const keys = ["classId", ...params, timestampParam] as const;
  if (keys.some((key) => search.getAll(key).length > 1)) return undefined;
  const values = Object.fromEntries(keys.map((key) => [key, search.getAll(key)[0]]));
  const now = Date.now();
  return parseEnrollmentAttribution({
    ...values,
    capturedAt: validCaptureTime(values[timestampParam], now) ?? firstAccess,
  }, undefined, now);
}

export function checkoutQuery(classId: string | undefined, attribution?: EnrollmentAttribution) {
  const search = new URLSearchParams();
  if (classId) search.set("classId", classId);
  if (attribution && classId === attribution.classId) {
    for (const key of params) search.set(key, attribution[key]);
    if (attribution.capturedAt) search.set(timestampParam, attribution.capturedAt);
  }
  return search;
}

export function replaceCheckoutClass(search: URLSearchParams, nextClassId: string) {
  const next = new URLSearchParams(search);
  if (next.get("classId") !== nextClassId) {
    for (const key of [...params, timestampParam]) next.delete(key);
  }
  next.set("classId", nextClassId);
  return next;
}
