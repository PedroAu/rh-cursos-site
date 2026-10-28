import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const targetRef = process.argv[2]?.trim();
const requestedProductionRef = process.argv[3]?.trim() || process.env.E2E_PRODUCTION_PROJECT_REF?.trim();
const targetEnvPath = resolve(".env.e2e.local");
const baseEnvPath = resolve(".env.local");
const localTarget = targetRef === "local";

function fail(message) {
  console.error(`❌ ${message}`);
  process.exit(1);
}

function projectRefFromUrl(value) {
  try {
    const match = new URL(value).hostname.match(/^([a-z0-9]{20})\.supabase\.co$/i);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

function readEnvValue(source, key) {
  return source.match(new RegExp(`^${key}=(.*)$`, "m"))?.[1]?.trim() ?? "";
}

function upsert(source, key, value) {
  const line = `${key}=${value}`;
  const expression = new RegExp(`^${key}=.*$`, "m");
  return expression.test(source)
    ? source.replace(expression, line)
    : `${source.trimEnd()}\n${line}\n`;
}

if (!localTarget && !/^[a-z0-9]{20}$/i.test(targetRef ?? "")) {
  fail("Informe 'local' ou o project ref do Supabase de teste: npm run e2e:configure-supabase -- <local|project-ref> [production-ref].");
}

const baseEnv = existsSync(baseEnvPath) ? readFileSync(baseEnvPath, "utf8") : "";
const productionRef =
  requestedProductionRef ||
  projectRefFromUrl(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "") ||
  projectRefFromUrl(readEnvValue(baseEnv, "NEXT_PUBLIC_SUPABASE_URL"));

if (!/^[a-z0-9]{20}$/i.test(productionRef ?? "")) {
  fail("Informe o project ref de produção como segundo argumento ou E2E_PRODUCTION_PROJECT_REF.");
}

if (!localTarget && productionRef === targetRef) {
  fail("O projeto de teste não pode ser o mesmo projeto configurado atualmente em .env.local.");
}

const keyResult = spawnSync(
  "supabase",
  localTarget
    ? ["status", "--output", "json"]
    : ["projects", "api-keys", "--project-ref", targetRef, "--reveal", "--output", "json"],
  { encoding: "utf8", timeout: 60_000 },
);

if (keyResult.error?.code === "ETIMEDOUT") {
  fail("A leitura das chaves do Supabase expirou; confirme a conectividade e execute novamente.");
}

if (keyResult.status !== 0) {
  fail("Não foi possível obter as chaves do projeto de teste pela CLI autenticada.");
}

let keys;
try {
  keys = JSON.parse(keyResult.stdout);
} catch {
  fail("A CLI retornou uma resposta de chaves inválida.");
}

const valueOf = (key) => key?.api_key ?? key?.key ?? "";
const publishableKey = localTarget
  // A stack local injeta as chaves JWT legadas nas Edge Functions. O app e o
  // BFF devem usar o mesmo par para o canal service-role ser verificável.
  ? keys.ANON_KEY || keys.PUBLISHABLE_KEY
  : valueOf(keys.find((key) => key.type === "publishable")) ||
    valueOf(keys.find((key) => key.name === "anon"));
const serviceRoleKey = localTarget
  ? keys.SERVICE_ROLE_KEY || keys.SECRET_KEY
  : valueOf(keys.find((key) => key.type === "secret")) ||
    valueOf(keys.find((key) => key.name === "service_role"));

if (!publishableKey || !serviceRoleKey) {
  fail("O projeto de teste não expôs uma chave publicável e uma chave de serviço utilizáveis.");
}

const targetUrl = localTarget ? keys.API_URL : `https://${targetRef}.supabase.co`;
if (localTarget && targetUrl !== "http://127.0.0.1:54321") {
  fail("A stack local não está disponível no endereço isolado esperado (http://127.0.0.1:54321).");
}
const existing = existsSync(targetEnvPath) ? readFileSync(targetEnvPath, "utf8") : "";
const values = {
  NEXT_PUBLIC_SUPABASE_URL: targetUrl,
  SUPABASE_URL: targetUrl,
  NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL: `${targetUrl}/functions/v1`,
  SUPABASE_FUNCTIONS_URL: `${targetUrl}/functions/v1`,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publishableKey,
  SUPABASE_SERVICE_ROLE_KEY: serviceRoleKey,
  // `supabase functions serve` reserva/ignora variáveis `SUPABASE_*` do
  // env-file. O alias explícito mantém o canal BFF → Edge verificável com a
  // mesma chave de serviço também no runtime E2E local.
  EDGE_SERVICE_ROLE_KEY: serviceRoleKey,
  E2E_ALLOW_DATABASE_WRITES: "1",
  E2E_TARGET_KIND: "isolated-test",
  E2E_LOCAL_SUPABASE: localTarget ? "1" : "0",
  E2E_ALLOW_INSECURE_LOOPBACK_COOKIES: localTarget ? "1" : "0",
  E2E_SUPABASE_PROJECT_REF: targetRef,
  E2E_PRODUCTION_PROJECT_REF: productionRef,
  ...(localTarget
    ? {
        ALLOW_LOCALHOST: "true",
        PUBLIC_APP_URL: "http://127.0.0.1:3100",
        NEXT_PUBLIC_APP_URL: "http://127.0.0.1:3100",
      }
    : {}),
};

const configured = Object.entries(values).reduce(
  (source, [key, value]) => upsert(source, key, value),
  existing,
);

writeFileSync(targetEnvPath, configured, { encoding: "utf8", mode: 0o600 });
// `mode` só é aplicado na criação; reafirma a permissão ao sobrescrever um
// arquivo que já pudesse existir com uma máscara mais permissiva.
chmodSync(targetEnvPath, 0o600);
console.log(`✅ Ambiente E2E isolado configurado para ${localTarget ? "Supabase local" : targetUrl}.`);
console.log("As credenciais ficaram apenas em .env.e2e.local (ignorado pelo Git).");
