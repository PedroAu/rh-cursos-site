import { expect, test } from "@playwright/test";

test("login CSP blocks injected inline scripts and keeps the legitimate UI working", async ({page,request}) => {
  const response = await page.goto("/login/");
  const csp = response!.headers()["content-security-policy"];
  const scripts = csp.split(";").find((value) => value.trim().startsWith("script-src"))!;
  expect(scripts).not.toContain("unsafe-inline");
  expect(scripts).not.toContain("unsafe-eval");
  const nonce = csp.match(/'nonce-([^']+)'/)?.[1];
  expect(nonce).toBeDefined();
  const second = await request.get("/login/");
  expect(second.headers()["content-security-policy"].match(/'nonce-([^']+)'/)?.[1]).not.toBe(nonce);
  await expect(page.getByRole("button", {name:"Entrar",exact:true})).toBeVisible();
  await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = "window.__securityRegressionExecuted=true";
    document.body.appendChild(script);
  });
  expect(await page.evaluate(() => Reflect.get(window,"__securityRegressionExecuted"))).toBeUndefined();
});

test("a public client transition reloads a strict document before showing login", async ({page}) => {
  await page.goto("/");
  const documents: string[] = [];
  page.on("request", (request) => { if(request.isNavigationRequest()) documents.push(request.url()); });
  await page.getByRole("link", {name:"Entrar",exact:true}).first().click();
  await expect(page.getByRole("button", {name:"Entrar",exact:true})).toBeVisible();
  expect(documents.some((url) => new URL(url).pathname.startsWith("/login"))).toBe(true);
  expect(await page.locator('script[nonce]').evaluateAll((scripts) => scripts.some((script) => Boolean((script as HTMLScriptElement).nonce)))).toBe(true);
});

test("session mutations from a foreign origin are rejected before authentication", async ({request,baseURL}) => {
  const response = await request.post("/api/auth/session", {
    headers:{Origin:"https://attacker.invalid", "Sec-Fetch-Site":"cross-site"},
    data:{email:"security-probe@example.invalid",password:"never-authenticated"},
  });
  expect(response.status()).toBe(403);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(baseURL).toBeDefined();
});
