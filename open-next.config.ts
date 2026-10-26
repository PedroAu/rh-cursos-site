import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";

export default defineCloudflareConfig({
  // R2 is not enabled on this account. KV keeps ISR persistent on Workers Free,
  // while the regional layer avoids loading NextServer on warm public routes.
  incrementalCache: withRegionalCache(kvIncrementalCache, {
    mode: "long-lived"
  }),
  queue: doQueue,
  enableCacheInterception: true
});
