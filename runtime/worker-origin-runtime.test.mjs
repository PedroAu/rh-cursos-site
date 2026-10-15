import assert from "node:assert/strict";
import { test } from "node:test";
import { AsyncLocalStorage } from "node:async_hooks";
import { readFileSync } from "node:fs";
import { createOriginRuntime } from "./worker-origin-runtime.mjs";

test("deployment config preserves the production Durable Object contract", () => {
  const config = JSON.parse(readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8"));
  const entry = readFileSync(new URL("../worker-entry.mjs", import.meta.url), "utf8");

  assert.equal(config.main, "worker-entry.mjs");
  assert.deepEqual(
    config.durable_objects.bindings.map(({ name, class_name }) => [name, class_name]),
    [
      ["NEXT_CACHE_DO_QUEUE", "DOQueueHandler"],
      ["RH_APP_ORIGIN", "OriginRuntime"],
    ],
  );
  assert.ok(config.migrations.some(({ tag }) => tag === "v2-origin-runtime"));
  assert.match(entry, /export const OriginRuntime = runtime\.OriginRuntime/);
});

test("front delegates the original request and stream to a fixed object without visitor-selected shards", async () => {
  let selected, placement, forwarded;
  const response = new Response("opaque", { status: 201 });
  const env = { RH_APP_ORIGIN: {
    idFromName(name) { selected = name; return "fixed-id"; },
    get(id, options) { assert.equal(id, "fixed-id"); placement = options; return { fetch(request) { forwarded = request; return response; } }; },
  } };
  const request = new Request("https://www.rhcursos.com.br/api/auth/session?shard=attacker", {
    method: "POST", headers: { cookie: "fixture=opaque", origin: "https://attacker.invalid", "cf-connecting-ip": "203.0.113.7" }, body: "original-body",
  });
  const { worker } = createOriginRuntime({ fetch() { throw Error("front must not execute SSR"); } });
  assert.equal(await worker.fetch(request, env), response);
  assert.equal(forwarded, request);
  assert.equal(request.bodyUsed, false);
  assert.equal(selected, "site-rh-cursos-origin-v1");
  assert.deepEqual(placement, { locationHint: "sam" });
});

test("origin retains binding environment and state-bound waitUntil without storing sessions", async () => {
  const pending = Promise.resolve();
  const state = { waitUntil(promise) { assert.equal(this, state); assert.equal(promise, pending); } };
  const env = { serverSecret: "test-fixture", KV: {} };
  const request = new Request("https://www.rhcursos.com.br/admin", { headers: { cookie: "fixture=opaque" } });
  const response = new Response("opaque", { headers: { "cache-control": "no-store" } });
  const { OriginRuntime } = createOriginRuntime({ fetch(actual, bindings, ctx) {
    assert.equal(actual, request); assert.equal(bindings, env); ctx.waitUntil(pending); return response;
  } });
  const object = new OriginRuntime(state, env);
  assert.equal(await object.fetch(request), response);
  assert.deepEqual(Object.keys(object).sort(), ["env", "state"]);
});

test("parallel requests preserve application ALS, cookie and nonce isolation", async () => {
  const als = new AsyncLocalStorage();
  const { OriginRuntime } = createOriginRuntime({ fetch(request) {
    return als.run(request.headers.get("cookie"), async () => {
      await new Promise((resolve) => setImmediate(resolve));
      return new Response(als.getStore());
    });
  } });
  const object = new OriginRuntime({ waitUntil() {} }, {});
  const responses = await Promise.all(Array.from({ length: 20 }, (_, n) => object.fetch(new Request("https://www.rhcursos.com.br/admin", { headers: { cookie: `session-${n}` } }))));
  assert.deepEqual(await Promise.all(responses.map((response) => response.text())), Array.from({ length: 20 }, (_, n) => `session-${n}`));
});

test("origin errors propagate without response cache, public fallback or POST retry", async () => {
  let attempts = 0;
  const error = Error("fixture failure");
  const { OriginRuntime, worker } = createOriginRuntime({ fetch() { attempts++; throw error; } });
  const object = new OriginRuntime({ waitUntil() {} }, {});
  const env = { RH_APP_ORIGIN: { idFromName() { return "fixed-id"; }, get() { return object; } } };
  const request = new Request("https://www.rhcursos.com.br/api/functions/leads", { method: "POST", body: "fixture" });
  assert.throws(() => worker.fetch(request, env), (actual) => actual === error);
  assert.equal(attempts, 1);
});

test("streamed response, status and multiple cookies remain application-owned", async () => {
  const headers = new Headers();
  headers.append("set-cookie", "a=fixture; HttpOnly; Secure; SameSite=Lax");
  headers.append("set-cookie", "b=fixture; HttpOnly; Secure; SameSite=Lax");
  const response = new Response(new ReadableStream({ start(controller) { controller.enqueue(new TextEncoder().encode("one")); controller.close(); } }), { headers, status: 202 });
  const { OriginRuntime } = createOriginRuntime({ fetch() { return response; } });
  const actual = await new OriginRuntime({ waitUntil() {} }, {}).fetch(new Request("https://www.rhcursos.com.br/api/auth/session"));
  assert.equal(actual, response); assert.equal(actual.bodyUsed, false); assert.equal(actual.status, 202);
  assert.equal(actual.headers.getSetCookie().length, 2);
  assert.equal(await actual.text(), "one");
});
