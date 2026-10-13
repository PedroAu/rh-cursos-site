#!/usr/bin/env node
// CRM-01: run only against a disposable database in a local Docker container.
import { randomUUID } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
const database = process.env.CRM_TEST_DB_NAME;
const container = process.env.CRM_TEST_DB_CONTAINER ?? "supabase_db_site-rh-cursos";
if (!database || !/^crm_qa_[a-z0-9_]+$/.test(database) || !/^supabase_db_[a-zA-Z0-9_-]+$/.test(container)) {
  throw new Error("Set CRM_TEST_DB_NAME to a disposable crm_qa_* database in local Docker.");
}
const args = ["exec", "-i", container, "psql", "-U", "postgres", "-d", database, "-At", "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=verbose"];
function run(sql) {
  const result = spawnSync("docker", args, { input: sql, encoding: "utf8", timeout: 15000 });
  if (result.status !== 0) throw new Error(result.stderr || "Local PostgreSQL command failed.");
  return result.stdout;
}
const user = randomUUID();
const deal = randomUUID();
const lead = `crm-concurrency-${randomUUID()}`;
run(`insert into auth.users(id,email,raw_app_meta_data) values('${user}','${user}@example.test','{"role":"admin"}');
update public.profiles set role='admin' where id='${user}';
insert into public.lead(id,nome,tipo,status_crm) values('${lead}','Concurrent CRM fixture','Curso','Novo');
begin; set local role authenticated; select set_config('request.jwt.claim.sub','${user}',true); select set_config('request.jwt.claims','{"aal":"aal1"}',true);
select public.crm_create_deal('${deal}','{"lead_id":"${lead}","title":"Original","pipeline":"course","amount_cents":100,"probability":20}'); commit;`);
const first = spawn("docker", args, { stdio: ["pipe", "pipe", "pipe"] });
let firstOutput = "";
let firstError = "";
let readyResolve;
const ready = new Promise((resolve) => { readyResolve = resolve; });
first.stdout.on("data", (chunk) => { firstOutput += chunk; if (firstOutput.includes("CRM_LOCK_HELD")) readyResolve(); });
first.stderr.on("data", (chunk) => { firstError += chunk; });
const firstDone = new Promise((resolve) => first.on("close", resolve));
first.stdin.end(`begin; set local role authenticated; select set_config('request.jwt.claim.sub','${user}',true); select set_config('request.jwt.claims','{"aal":"aal1"}',true);
select public.crm_update_deal('${deal}',1,'{"title":"Winner"}'); select 'CRM_LOCK_HELD'; select pg_sleep(1); commit;`);
let timer;
try {
  await Promise.race([ready, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("First writer did not hold the row lock.")), 10000); })]);
} finally { clearTimeout(timer); }
// This second transaction starts while the first holds SELECT ... FOR UPDATE.
const second = spawnSync("docker", args, { encoding: "utf8", timeout: 15000,
  input: `begin; set local role authenticated; select set_config('request.jwt.claim.sub','${user}',true); select set_config('request.jwt.claims','{"aal":"aal1"}',true);
select public.crm_update_deal('${deal}',1,'{"title":"Stale overwrite"}'); commit;` });
const firstStatus = await firstDone;
if (firstStatus !== 0) throw new Error(firstError || "First writer failed.");
if (second.status === 0 || !second.stderr.includes("40001") || !second.stderr.includes("CRM deal version conflict")) {
  throw new Error("Second writer did not reject the stale version.");
}
const state = run(`select version || '|' || title from public.crm_deals where id='${deal}'; select count(*) from public.crm_deal_events where deal_id='${deal}';`).trim().split("\n");
if (state[0] !== "2|Winner" || state[1] !== "2") throw new Error(`Unexpected final state: ${state.join(", ")}`);
console.log("PASS CRM concurrent CAS: two overlapping writers; one committed, one 40001; version=2 and two audit events.");
