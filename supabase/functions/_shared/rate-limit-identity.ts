function normalizeIpAddress(value: string | null): string | null {
  const candidate = value?.trim() ?? "";
  if (!candidate || candidate.length > 45 || /[\s,%]/.test(candidate)) {
    return null;
  }

  const ipv4Parts = candidate.split(".");
  if (
    ipv4Parts.length === 4 &&
    ipv4Parts.every(
      (part) => /^\d{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255,
    )
  ) {
    return candidate;
  }

  if (!candidate.includes(":") || !/^[0-9a-f:.]+$/i.test(candidate)) {
    return null;
  }

  try {
    new URL(`http://[${candidate}]/`);
    return candidate;
  } catch {
    return null;
  }
}

/**
 * O BFF reconstrói `x-rh-client-ip` a partir do header sobrescrito pela borda.
 * A Edge Function só o aceita quando Authorization e apikey comprovam o canal
 * server-to-server; chamadas públicas diretas compartilham o bucket seguro.
 */
export function resolveRateLimitClientIp(request: Request, trustedProxy: boolean): string {
  if (!trustedProxy) {
    return "unknown";
  }
  return normalizeIpAddress(request.headers.get("x-rh-client-ip")) ?? "unknown";
}
