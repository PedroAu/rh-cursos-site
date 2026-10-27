// Owner decision 2026-10-13: keep cached public pages on Workers Free.
// Sensitive HTML is dynamic and receives a fresh nonce; JSON APIs also use
// the strict policy. Public SSG/ISR retains Next's compatibility policy.
const SENSITIVE_PREFIXES = ["/admin", "/aluno", "/instrutor", "/login", "/recuperar-senha", "/auth", "/api"];
export function usesStrictPageCsp(pathname: string): boolean {
  return /\/checkout\/?$/.test(pathname) || SENSITIVE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
