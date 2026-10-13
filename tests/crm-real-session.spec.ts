import { createHmac, randomUUID } from "node:crypto";
import { expect, test, type BrowserContext } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { assertSafeWritableIntegrationEnv, createServiceRoleClient, ensureAuthUser, getIntegrationEnv } from "./helpers/integration-env";

// Real GoTrue, PostgREST, Edge Function and Next SSR. No page.route/fetch mocks.
// Writable guard rejects production and requires an explicit isolated target.
test.skip(process.env.CRM_REAL_SESSION_E2E !== "1", "Requires an explicitly enabled isolated real Auth/PostgREST stack.");
if (process.env.CRM_E2E_CHROME === "1") test.use({ channel: "chrome" });
// Next normalizes loopback URLs to localhost. Keep the document and Origin
// consistent in this explicit local opt-in; the production CSRF guard is used unchanged.
if (process.env.CRM_E2E_USE_LOCALHOST === "1" && process.env.PLAYWRIGHT_BASE_URL) {
  const origin = new URL(process.env.PLAYWRIGHT_BASE_URL);
  if (origin.hostname === "127.0.0.1") origin.hostname = "localhost";
  test.use({ baseURL: origin.origin });
}
test.describe.configure({ mode: "serial" });
const marker = `${Date.now()}-${randomUUID().slice(0,8)}`;
const leadId = `crm-e2e-${marker}`;
type Credentials = Awaited<ReturnType<typeof ensureAuthUser>>;
let admin: Credentials;
let student: Credentials;
let instructor: Credentials;
const service = () => createServiceRoleClient();

async function provision(role: "admin" | "student" | "instructor", suffix: string = role) {
  const credentials = await ensureAuthUser({ email: `crm-e2e-${suffix}-${marker}@example.test`, name: `CRM E2E ${suffix}`, role });
  const profile = await service().from("profiles").update({ role }).eq("id",credentials.userId);
  if(profile.error) throw new Error(`QA profile provision failed: ${profile.error.message}`);
  return credentials;
}
async function login(context: BrowserContext, origin: string, credentials: Credentials, role: "admin" | "student" | "instructor", mfaCode?: string) {
  const response = await context.request.post(`${origin}/api/auth/session`,{ data:{ email:credentials.email,password:credentials.password,role,...(mfaCode?{mfaCode}:{}) },headers:{Origin:origin} });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body).toMatchObject({ok:true,authMode:"ssr",session:{role,email:credentials.email},token:null});
  const cookies = await context.cookies(origin);
  expect(cookies.some((cookie)=>cookie.name.includes("auth-token")&&cookie.httpOnly&&cookie.sameSite==="Lax")).toBe(true);
  return body;
}
function totp(secret: string) {
  const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits="";
  for(const character of secret.replace(/=/g,"").toUpperCase()) bits+=alphabet.indexOf(character).toString(2).padStart(5,"0");
  const key=Buffer.from((bits.match(/.{8}/g)??[]).map((part)=>parseInt(part,2)));
  const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
  const digest=createHmac("sha1",key).update(counter).digest();const offset=digest.at(-1)!&15;
  return String((digest.readUInt32BE(offset)&0x7fffffff)%1000000).padStart(6,"0");
}

test.beforeAll(async()=>{
  test.setTimeout(120000);
  assertSafeWritableIntegrationEnv();
  admin=await provision("admin");student=await provision("student");instructor=await provision("instructor");
  const lead=await service().from("lead").insert({id:leadId,nome:`Contato CRM E2E ${marker}`,email:`crm-contact-${marker}@example.test`,tipo:"Curso",status_crm:"Novo",origem:"Site",mensagem:"Fixture isolada para sessão real do CRM."});
  if(lead.error) throw new Error(`QA lead provision failed: ${lead.error.message}`);
});

test("CRM real: sem sessão, página protege e API responde401/no-store",async({request,baseURL})=>{
  for(const route of ["/admin/crm","/admin/leads"]){const response=await request.get(route,{maxRedirects:0});expect(response.status()).toBe(307);expect(response.headers().location).toContain("/login");}
  for(const route of ["/api/admin/crm","/api/admin/crm/deals/33333333-3333-4333-8333-333333333331"]){const response=await request.get(new URL(route,baseURL).toString());expect(response.status()).toBe(401);expect(response.headers()["cache-control"]).toContain("no-store");}
});

test("CRM real: UI cria/edita, CAS409, atividade/conclusão/reabertura, histórico e Leads",async({page,context,baseURL},testInfo)=>{
  test.setTimeout(180000);
  const origin=new URL(baseURL!).origin;await login(context,origin,admin,"admin");
  await page.goto("/admin/crm");await expect(page.getByRole("heading",{name:"CRM comercial"})).toBeVisible();
  await page.getByRole("button",{name:"Nova oportunidade",exact:true}).click();
  const dialog=page.getByRole("dialog");
  const contact=dialog.getByRole("combobox",{name:/Contato associado/});
  await expect(contact.locator(`option[value="${leadId}"]`)).toHaveCount(1,{timeout:45000});
  let title=`Venda CRM real ${marker}`;
  await dialog.getByLabel("Nome da oportunidade").fill(title);await contact.selectOption(leadId);
  await dialog.getByLabel(/^Valor da oportunidade/).fill("1200,55");await dialog.getByLabel(/^Probabilidade de fechamento/).fill("60");
  const createdResponse=page.waitForResponse((response)=>response.url().includes("/api/admin/crm/deals")&&response.request().method()==="POST");
  await dialog.getByRole("button",{name:"Salvar oportunidade"}).click();const created=await createdResponse;expect(created.status()).toBe(201);
  const deal=(await created.json()).data.deal;expect(deal).toMatchObject({lead_id:leadId,amount_cents:120055,probability:60,version:1});
  await expect(dialog).toHaveCount(0);await page.getByRole("button",{name:title,exact:true}).click();
  title=`Venda CRM editada ${marker}`;await dialog.getByLabel("Nome da oportunidade").fill(title);await dialog.getByRole("combobox",{name:/^Etapa/}).selectOption("proposal");
  await dialog.getByRole("button",{name:"Salvar oportunidade"}).click();await expect(dialog).toHaveCount(0);
  const workspace=await context.request.get(`${origin}/api/admin/crm?limit=200`);expect(workspace.status()).toBe(200);
  const current=(await workspace.json()).data.deals.find((row:{id:string})=>row.id===deal.id);expect(current.version).toBe(2);
  const responses=await Promise.all(["A","B"].map((suffix)=>context.request.patch(`${origin}/api/admin/crm/deals/${deal.id}`,{headers:{Origin:origin},data:{version:current.version,title:`CAS vencedor ${suffix} ${marker}`}})));
  expect(responses.map((response)=>response.status()).sort()).toEqual([200,409]);
  const winner=responses.find((response)=>response.status()===200)!;title=(await winner.json()).data.deal.title;
  await page.getByRole("button",{name:"Atualizar CRM"}).click();await page.getByRole("button",{name:title,exact:true}).click();
  await dialog.getByRole("tab",{name:"Atividades",exact:true}).click();const activityTitle=`Próximo passo CRM real ${marker}`;
  await dialog.getByLabel("Título da atividade").fill(activityTitle);await dialog.getByLabel("Prazo (horário de Brasília)").fill("2099-01-01T15:30");
  const activityResponse=page.waitForResponse((response)=>response.url().includes("/api/admin/crm/activities")&&response.request().method()==="POST");
  await dialog.getByRole("button",{name:"Registrar atividade"}).click();const activityCreated=await activityResponse;expect(activityCreated.status()).toBe(201);const activity=(await activityCreated.json()).data.activity;
  expect(activity).toMatchObject({deal_id:deal.id,created_by:admin.userId});
  await dialog.getByRole("tab",{name:"Histórico",exact:true}).click();await expect(dialog.getByText("Atividade registrada",{exact:true})).toBeVisible();
  await dialog.getByRole("button",{name:"Fechar",exact:true}).click();await page.getByRole("tab",{name:"Atividades",exact:true}).click();
  const row=page.getByRole("article").filter({has:page.getByRole("heading",{name:activityTitle})});await row.getByRole("button",{name:"Concluir atividade"}).click();await expect(row).toHaveCount(0);
  await page.getByLabel("Exibir atividades").selectOption("completed");await row.getByRole("button",{name:"Reabrir atividade"}).click();await expect(row).toHaveCount(0);
  await page.getByLabel("Exibir atividades").selectOption("pending");await expect(page.getByRole("heading",{name:activityTitle})).toBeVisible();
  await page.reload();await page.getByRole("tab",{name:"Atividades",exact:true}).click();await expect(page.getByRole("heading",{name:activityTitle})).toBeVisible();
  const history=await context.request.get(`${origin}/api/admin/crm/deals/${deal.id}?limit=200`);expect(history.status()).toBe(200);const events=(await history.json()).data.events;
  expect(events.every((event:{actor_id:string})=>event.actor_id===admin.userId)).toBe(true);
  expect(events.map((event:{event_type:string})=>event.event_type)).toEqual(expect.arrayContaining(["deal_created","stage_changed","deal_updated","activity_created","activity_completed","activity_reopened"]));
  await page.screenshot({path:testInfo.outputPath("crm-real-session.png"),fullPage:true});
  await page.goto("/admin/leads");await expect(page.getByRole("heading",{name:"Leads",exact:true})).toBeVisible();
  const leads=await context.request.post(`${origin}/api/functions/admin-resources`,{headers:{Origin:origin},data:{resource:"leads",action:"list"}});expect(leads.status()).toBe(200);expect((await leads.json()).data.some((lead:{id:string})=>lead.id===leadId)).toBe(true);
});

test("CRM real: aluno e instrutor sem acesso à API, UI e RPC",async({browser,baseURL})=>{
  for(const [role,credentials] of [["student",student],["instructor",instructor]] as const){
    const context=await browser.newContext();await login(context,baseURL!,credentials,role);
    const read=await context.request.get(`${baseURL}/api/admin/crm`);expect(read.status()).toBe(403);expect(read.headers()["cache-control"]).toContain("no-store");
    const page=await context.request.get(`${baseURL}/admin/crm`,{maxRedirects:0});expect(page.status()).toBe(307);
    const env=getIntegrationEnv();const client=createClient(env.supabaseUrl,env.publishableKey,{auth:{persistSession:false,autoRefreshToken:false}});const signed=await client.auth.signInWithPassword({email:credentials.email,password:credentials.password});expect(signed.error).toBeNull();
    const rows=await client.from("crm_deals").select("id");expect(rows.error).toBeNull();expect(rows.data).toEqual([]);
    const owners=await client.rpc("crm_list_owners");expect(owners.error?.code).toBe("42501");await context.close();
  }
});

test("CRM real: MFA verificado exige AAL2 no SSR, RLS e RPC direto",async({browser,baseURL})=>{
  test.setTimeout(180000);const credentials=await provision("admin","admin-mfa");const context=await browser.newContext();await login(context,baseURL!,credentials,"admin");
  const env=getIntegrationEnv();const client=createClient(env.supabaseUrl,env.publishableKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const signed=await client.auth.signInWithPassword({email:credentials.email,password:credentials.password});expect(signed.error).toBeNull();
  const stale=createClient(env.supabaseUrl,env.publishableKey,{global:{headers:{Authorization:`Bearer ${signed.data.session!.access_token}`}},auth:{persistSession:false,autoRefreshToken:false}});
  const enrolled=await client.auth.mfa.enroll({factorType:"totp",friendlyName:"CRM QA isolated TOTP"});expect(enrolled.error).toBeNull();
  if(enrolled.data?.type!=="totp") throw new Error("QA TOTP enrollment did not return a TOTP factor.");
  const factorId=enrolled.data.id;const secret=enrolled.data.totp.secret;
  try{
    const challenge=await client.auth.mfa.challenge({factorId});expect(challenge.error).toBeNull();const verified=await client.auth.mfa.verify({factorId,challengeId:challenge.data!.id,code:totp(secret)});expect(verified.error).toBeNull();
    // GoTrue can revoke other AAL1 sessions when the first factor is verified;
    // either an invalidated session or an authenticated step-up denial must block reads.
    const blocked=await context.request.get(`${baseURL}/api/admin/crm`);expect([401,403]).toContain(blocked.status());
    const deniedRows=await stale.from("crm_deals").select("id");expect(deniedRows.error).toBeNull();expect(deniedRows.data).toEqual([]);
    const deniedRpc=await stale.rpc("crm_list_owners");expect(deniedRpc.error?.code).toBe("42501");
    const upgraded=await login(context,baseURL!,credentials,"admin",totp(secret));expect(upgraded.aal).toBe("aal2");
    const accepted=await context.request.get(`${baseURL}/api/admin/crm`);expect(accepted.status()).toBe(200);
    const direct=await client.rpc("crm_list_owners");expect(direct.error).toBeNull();expect(direct.data?.some((owner:{id:string})=>owner.id===credentials.userId)).toBe(true);
  }finally{await client.auth.mfa.unenroll({factorId});await context.close();}
});
