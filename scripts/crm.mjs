#!/usr/bin/env node
import { readFile } from "node:fs/promises";

const help = `CRM RH Cursos — operações autenticadas pela mesma API do painel
Uso: node scripts/crm.mjs <comando> [--id UUID] [--input arquivo.json] [--offset 0] [--limit 100]
Comandos: list, history, create-deal, update-deal, create-activity, complete-activity, reopen-activity
Defina CRM_BASE_URL (padrão http://127.0.0.1:3000) e CRM_SESSION_COOKIE com sua sessão SSR.
Escritas exigem --input, exceto concluir/reabrir. Atualizações de oportunidade exigem version no JSON.
Use IDs UUID no JSON de criação para repetir a mesma requisição sem duplicar o registro.
Nenhuma operação envia mensagens ou confirma pagamentos.`;

async function main() {
  const args = process.argv.slice(2);
  if (!args.length || args.includes("--help")) { console.log(help); return; }
  const command = args.shift();
  const options = {};
  while (args.length) {
    const flag = args.shift(); const value = args.shift();
    if (!["--id", "--input", "--offset", "--limit"].includes(flag) || !value || flag in options) throw new Error("Argumentos inválidos. Use --help.");
    options[flag] = value;
  }
  const routes = {
    list: ["GET", ""], history: ["GET", "/deals/"], "create-deal": ["POST", "/deals"],
    "update-deal": ["PATCH", "/deals/"], "create-activity": ["POST", "/activities"],
    "complete-activity": ["PATCH", "/activities/"], "reopen-activity": ["PATCH", "/activities/"],
  };
  const route = routes[command];
  if (!route) throw new Error("Comando inválido. Use --help.");
  const [method, path] = route;
  if (path.endsWith("/") && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(options["--id"] ?? "")) throw new Error("Informe --id com um UUID válido.");
  const base = new URL(process.env.CRM_BASE_URL || "http://127.0.0.1:3000");
  if (base.username || base.password || !["http:", "https:"].includes(base.protocol)) throw new Error("CRM_BASE_URL inválida.");
  if (base.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(base.hostname)) throw new Error("URLs externas exigem HTTPS.");
  const cookie = process.env.CRM_SESSION_COOKIE;
  if (!cookie) throw new Error("Defina CRM_SESSION_COOKIE com uma sessão administrativa válida.");
  const url = new URL(`/api/admin/crm${path}${path.endsWith("/") ? options["--id"] : ""}`, base);
  if (method === "GET") for (const key of ["offset", "limit"]) if (options[`--${key}`]) url.searchParams.set(key, options[`--${key}`]);
  let body;
  if (command === "complete-activity" || command === "reopen-activity") body = JSON.stringify({ completed: command === "complete-activity" });
  else if (method !== "GET") {
    if (!options["--input"]) throw new Error("Escritas exigem --input com o arquivo JSON.");
    const source = await readFile(options["--input"], "utf8");
    if (Buffer.byteLength(source) > 16384) throw new Error("Arquivo excede o limite de 16 KiB.");
    body = JSON.stringify(JSON.parse(source));
  }
  const response = await fetch(url, { method, redirect: "error", headers: { cookie, ...(body ? { "content-type": "application/json", origin: base.origin } : {}) }, body, signal: AbortSignal.timeout(20000) });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.ok) throw new Error(`HTTP ${response.status}: ${payload?.error || (payload ? "Operação recusada." : "O CRM retornou uma resposta inválida.")}`);
  console.log(JSON.stringify(payload, null, 2));
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Erro ao operar o CRM."); process.exitCode = 1; });
