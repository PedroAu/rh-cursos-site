export class CrmRequestError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
export async function crmRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/admin/crm${path}`, {
    ...options, credentials: "same-origin", cache: "no-store",
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.ok !== true) {
    throw new CrmRequestError(payload?.error || "Não foi possível concluir a operação. Tente novamente.", response.status);
  }
  return payload as T;
}

