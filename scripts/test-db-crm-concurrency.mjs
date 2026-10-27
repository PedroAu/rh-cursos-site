#!/usr/bin/env node

// CRM-01 — optimistic-lock concurrency against the disposable PostgreSQL
// instance provisioned by scripts/test-db.mjs.
import { randomUUID } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";

const connectionString = process.env.SUPABASE_DB_URL;
if (!connectionString) {
  throw new Error("SUPABASE_DB_URL is required for the isolated CRM concurrency test.");
}

const databaseUrl = new URL(connectionString);
if (!["127.0.0.1", "localhost", "::1"].includes(databaseUrl.hostname)) {
  throw new Error("CRM concurrency test only accepts a loopback PostgreSQL URL.");
}

const args = [connectionString, "-At", "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=verbose"];
const user = randomUUID();
const deal = randomUUID();
const lead = `crm-concurrency-${randomUUID()}`;

function run(sql, { allowFailure = false } = {}) {
  const result = spawnSync("psql", args, { input: sql, encoding: "utf8", timeout: 15_000 });
  if (result.status !== 0 && !allowFailure) {
    throw new Error(result.stderr || "Local PostgreSQL command failed.");
  }
  return result;
}

function authenticated(sql) {
  return `begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','${user}',true);
select set_config('request.jwt.claims','{"aal":"aal1"}',true);
${sql}
commit;`;
}

function cleanup() {
  run(`
    delete from public.crm_deal_events where deal_id = '${deal}';
    delete from public.crm_activities where deal_id = '${deal}';
    delete from public.crm_deals where id = '${deal}';
    delete from public.lead where id = '${lead}';
    delete from auth.users where id = '${user}';
  `, { allowFailure: true });
}

cleanup();

try {
  run(`
    insert into auth.users(id,email,raw_app_meta_data)
    values('${user}','${user}@example.test','{"role":"admin"}');
    update public.profiles set role='admin' where id='${user}';
    insert into public.lead(id,nome,tipo,status_crm)
    values('${lead}','Concurrent CRM fixture','Curso','Novo');
    ${authenticated(`select public.crm_create_deal('${deal}','{"lead_id":"${lead}","title":"Original","pipeline":"course","amount_cents":100,"probability":20}');`)}
  `);

  const first = spawn("psql", args, { stdio: ["pipe", "pipe", "pipe"] });
  let firstOutput = "";
  let firstError = "";
  let readyResolve;
  const ready = new Promise((resolve) => { readyResolve = resolve; });
  first.stdout.on("data", (chunk) => {
    firstOutput += chunk;
    if (firstOutput.includes("CRM_LOCK_HELD")) readyResolve();
  });
  first.stderr.on("data", (chunk) => { firstError += chunk; });
  const firstDone = new Promise((resolve) => first.on("close", resolve));
  first.stdin.end(authenticated(
    `select public.crm_update_deal('${deal}',1,'{"title":"Winner"}');
select 'CRM_LOCK_HELD';
select pg_sleep(1);`
  ));

  let timer;
  try {
    await Promise.race([
      ready,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("First writer did not hold the row lock.")), 10_000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }

  const second = run(authenticated(
    `select public.crm_update_deal('${deal}',1,'{"title":"Stale overwrite"}');`
  ), { allowFailure: true });
  const firstStatus = await firstDone;
  if (firstStatus !== 0) throw new Error(firstError || "First writer failed.");
  if (second.status === 0 || !second.stderr.includes("PT409") || !second.stderr.includes("CRM deal version conflict")) {
    throw new Error("Second writer did not reject the stale version.");
  }

  const state = run(`
    select version || '|' || title from public.crm_deals where id='${deal}';
    select count(*) from public.crm_deal_events where deal_id='${deal}';
  `).stdout.trim().split("\n");
  if (state[0] !== "2|Winner" || state[1] !== "2") {
    throw new Error(`Unexpected final state: ${state.join(", ")}`);
  }

  console.log("✅ CRM concurrency passou: um commit, um conflito PT409, versão 2 e dois eventos.");
} finally {
  cleanup();
}
