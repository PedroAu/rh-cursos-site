import application from "./.open-next/worker.js";
import { createOriginRuntime } from "./runtime/worker-origin-runtime.mjs";

// Preserve the adapter's existing durable classes and cache migrations.
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

const runtime = createOriginRuntime(application);
export const OriginRuntime = runtime.OriginRuntime;
export default runtime.worker;
