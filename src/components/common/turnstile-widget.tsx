"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Cloudflare Turnstile nos formulários públicos. Sem
// NEXT_PUBLIC_TURNSTILE_SITE_KEY no build nada é carregado nem exigido.

// Um script que não responde conta como falha, para o visitante não esperar à toa.
const LOAD_TIMEOUT_MS = 10_000;
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileAction = "checkout" | "pre_inscricao";

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string | undefined;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
      script.remove();
      scriptPromise = null;
      reject(new Error("turnstile_load_failed"));
    };
    const timer = setTimeout(fail, LOAD_TIMEOUT_MS);
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      if (!window.turnstile) return fail();
      clearTimeout(timer);
      resolve(window.turnstile);
    };
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return scriptPromise;
}

function TurnstileWidget({
  siteKey,
  action,
  resetSignal,
  failed,
  onToken,
  onFailed,
}: {
  siteKey: string;
  action: TurnstileAction;
  resetSignal: number;
  failed: boolean;
  onToken: (token: string | null) => void;
  onFailed: (failed: boolean) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    loadTurnstile()
      .then((turnstile) => {
        const element = container.current;
        if (cancelled || !element) return;
        widgetId.current = turnstile.render(element, {
          sitekey: siteKey,
          action,
          language: "pt-br",
          theme: "light",
          // O tamanho flexível exige ao menos 300px.
          size: element.clientWidth < 300 ? "compact" : "flexible",
          callback: (token: string) => {
            onFailed(false);
            onToken(token);
          },
          "expired-callback": () => onToken(null),
          "timeout-callback": () => onToken(null),
          "error-callback": () => {
            onToken(null);
            onFailed(true);
            return true;
          },
          "unsupported-callback": () => onFailed(true),
        });
      })
      .catch(() => {
        if (!cancelled) onFailed(true);
      });

    return () => {
      cancelled = true;
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = undefined;
    };
  }, [siteKey, action, attempt, onToken, onFailed]);

  // O token vale para um envio só.
  useEffect(() => {
    if (resetSignal && widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetSignal]);

  return (
    <div role="group" aria-label="Verificação de segurança">
      <div ref={container} className="min-h-[65px]" />
      {failed ? (
        <div className="mt-2 text-sm text-tk-error">
          <p role="alert">Não foi possível carregar a verificação de segurança.</p>
          <button
            type="button"
            className="mt-1 font-semibold underline"
            onClick={() => {
              onFailed(false);
              setAttempt((current) => current + 1);
            }}
          >
            Tentar novamente
          </button>
        </div>
      ) : null}
    </div>
  );
}

export const TURNSTILE_PENDING_MESSAGE =
  "Conclua a verificação de segurança, acima do botão, e envie novamente.";

export function useTurnstile(action: TurnstileAction) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";
  const [token, setToken] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const reset = useCallback(() => {
    setToken(null);
    setResetSignal((current) => current + 1);
  }, []);

  return {
    token,
    // Se a verificação falhou ao carregar, o envio segue sem token e quem decide é
    // o servidor: ele recusa quando o segredo está cadastrado e aceita quando não.
    pending: Boolean(siteKey) && !token && !failed,
    reset,
    widget: siteKey ? (
      <TurnstileWidget
        siteKey={siteKey}
        action={action}
        resetSignal={resetSignal}
        failed={failed}
        onToken={setToken}
        onFailed={setFailed}
      />
    ) : null,
  };
}
