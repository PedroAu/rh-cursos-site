/** Bounded streaming input shared by routes. No reliance on Content-Length. */
export class RequestBodyError extends Error {
  constructor(public readonly status: 400 | 413 | 415, message: string) { super(message); }
}
export async function readLimitedBody(request: Request, maxBytes = 16_384): Promise<string> {
  const declared = request.headers.get("content-length");
  if (declared && /^\d+$/.test(declared) && Number(declared) > maxBytes) {
    await request.body?.cancel();
    throw new RequestBodyError(413, "Dados excedem o limite permitido.");
  }
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        throw new RequestBodyError(413, "Dados excedem o limite permitido.");
      }
      body += decoder.decode(value, { stream: true });
    }
    return body + decoder.decode();
  } catch (error) {
    if (error instanceof RequestBodyError) throw error;
    await reader.cancel().catch(() => {});
    throw new RequestBodyError(400, "Dados inválidos.");
  } finally { reader.releaseLock(); }
}
export async function readLimitedJson(request: Request, maxBytes = 16_384): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new RequestBodyError(415, "Envie os dados em JSON.");
  }
  const raw = await readLimitedBody(request, maxBytes);
  try { return JSON.parse(raw); } catch { throw new RequestBodyError(400, "JSON inválido."); }
}
