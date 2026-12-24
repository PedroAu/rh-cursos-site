import { afterEach, expect, test, vi } from "vitest";

const sentTokens: string[] = [];

class FakeWebSocket {
  readyState = 0;
  onopen?: (event: unknown) => void;
  onmessage?: (event: { data: string }) => void;

  constructor() {
    setTimeout(() => {
      this.readyState = 1;
      this.onopen?.({});
    }, 0);
  }

  send(raw: string) {
    const message = JSON.parse(raw);
    const [joinRef, ref, topic, event, payload] = Array.isArray(message)
      ? message
      : [message.join_ref, message.ref, message.topic, message.event, message.payload];
    if (event === "phx_join" || event === "access_token") sentTokens.push(payload.access_token);
    if (event === "phx_join") {
      const reply = [joinRef, ref, topic, "phx_reply", { status: "ok", response: {} }];
      setTimeout(() => this.onmessage?.({ data: JSON.stringify(reply) }), 0);
    }
  }

  close() {
    this.readyState = 3;
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test("the admin realtime token survives the SDK refreshing its own auth", async () => {
  vi.stubGlobal("WebSocket", FakeWebSocket);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:1");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "publishable-key");
  vi.resetModules();
  const { supabase } = await import("@/lib/supabase/client");
  const { setRealtimeToken } = await import("@/lib/supabase/realtime-token");
  const realtime = supabase!.realtime;

  setRealtimeToken("admin-jwt");
  void realtime.setAuth("admin-jwt");
  const channel = supabase!.channel("lead_changes").subscribe();
  await vi.waitFor(() => expect(channel.state).toBe("joined"));

  // O heartbeat do SDK chama setAuth() sem argumento.
  await realtime.setAuth();

  expect(realtime.accessTokenValue).toBe("admin-jwt");
  expect(new Set(sentTokens)).toEqual(new Set(["admin-jwt"]));

  setRealtimeToken(null);
  await realtime.setAuth();
  expect(realtime.accessTokenValue).toBe("publishable-key");

  await supabase!.removeAllChannels();
});
