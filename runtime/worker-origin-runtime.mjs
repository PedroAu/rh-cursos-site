// The application handler, security middleware and cache remain OpenNext's.
// Only the execution boundary changes: the incoming Worker performs a native
// streaming fetch, while the SQLite Durable Object has the Free CPU budget
// required by SSR. One fixed object also bounds aggregate duration usage.
const ORIGIN_NAME = "site-rh-cursos-origin-v1";

export function createOriginRuntime(application) {
  class OriginRuntime {
    constructor(state, env) {
      this.state = state;
      this.env = env;
    }

    fetch(request) {
      // Never retain request, session, nonce, response or a user-specific
      // promise on this shared object. OpenNext owns per-request ALS context.
      return application.fetch(request, this.env, {
        waitUntil: (promise) => this.state.waitUntil(promise),
      });
    }
  }

  const worker = {
    fetch(request, env) {
      const namespace = env.RH_APP_ORIGIN;
      const id = namespace.idFromName(ORIGIN_NAME);
      // South America is a placement hint, not a residency guarantee.
      // No visitor input influences object selection or execution mode.
      return namespace.get(id, { locationHint: "sam" }).fetch(request);
    },
  };

  return { OriginRuntime, worker };
}
