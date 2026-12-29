"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { GoogleAnalytics } from "@next/third-parties/google";

import { ANALYTICS_CONSENT_STORAGE_KEY, ANALYTICS_PREFERENCES_EVENT, GA_MEASUREMENT_ID } from "@/lib/analytics";
import { Button } from "@/components/ui/button";

type ConsentChoice = "granted" | "denied" | null;

declare global {
  interface Window {
    [gaDisableFlag: `ga-disable-${string}`]: boolean | undefined;
  }
}

/** Apaga os identificadores que o GA4 grava no navegador (`_ga` e `_ga_<ID>`). */
function removeGaCookies() {
  const names = document.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0].trim())
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));
  // O gtag grava no domínio mais alto que o navegador aceita; a remoção precisa citar o mesmo.
  const labels = window.location.hostname.split(".");
  const domains = ["", ...labels.map((_, index) => `; domain=.${labels.slice(index).join(".")}`)];

  for (const name of names) {
    for (const domain of domains) document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT${domain}`;
  }
}

/**
 * Desmontar `<GoogleAnalytics>` não descarrega o gtag.js. Esta propriedade é o
 * opt-out do Google: enquanto for `true`, a tag já carregada não envia dados.
 * https://developers.google.com/tag-platform/security/guides/privacy
 */
function applyConsentToGtag(choice: ConsentChoice) {
  if (!GA_MEASUREMENT_ID) return;
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = choice !== "granted";
  if (choice === "denied") removeGaCookies();
}

function readStoredChoice(): ConsentChoice {
  try {
    const stored = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
    return stored === "granted" || stored === "denied" ? stored : null;
  } catch {
    return "denied";
  }
}

/** Carrega GA4 somente após consentimento explícito para métricas. */
export function AnalyticsConsent() {
  const [choice, setChoice] = useState<ConsentChoice>(null);
  const [reopenCount, setReopenCount] = useState(0);
  const noticeRef = useRef<HTMLElement>(null);
  const floatingRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | "floating" | null>(null);

  useEffect(() => {
    // Além da carga: outra aba, ou a volta pelo cache de navegação, pode trazer outra escolha.
    const sync = () => {
      const stored = readStoredChoice();
      applyConsentToGtag(stored);
      setChoice(stored);
      returnFocusRef.current = null;
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === ANALYTICS_CONSENT_STORAGE_KEY || event.key === null) sync();
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) sync();
    };

    sync();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  useEffect(() => {
    const reopen = () => {
      const active = document.activeElement;
      if (active instanceof HTMLElement && !noticeRef.current?.contains(active)) {
        returnFocusRef.current = active;
      }
      setChoice(null);
      setReopenCount((count) => count + 1);
    };
    window.addEventListener(ANALYTICS_PREFERENCES_EVENT, reopen);
    return () => window.removeEventListener(ANALYTICS_PREFERENCES_EVENT, reopen);
  }, []);

  // Só um pedido para reabrir leva o foco: na primeira visita o aviso aparece sem interromper a leitura.
  useEffect(() => {
    if (reopenCount > 0) noticeRef.current?.focus();
  }, [reopenCount]);

  function choose(nextChoice: Exclude<ConsentChoice, null>) {
    try {
      window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, nextChoice);
    } catch {
      nextChoice = "denied";
      try {
        // Um "granted" antigo não pode voltar na próxima carga.
        window.localStorage.removeItem(ANALYTICS_CONSENT_STORAGE_KEY);
      } catch {
        // Armazenamento indisponível: a recusa vale ao menos nesta página.
      }
    }
    // Antes de renderizar: a recusa vale já, e o aceite libera a tag antes de ela ser usada.
    applyConsentToGtag(nextChoice);
    const returnTo = returnFocusRef.current;
    returnFocusRef.current = null;
    // Renderiza já: o botão flutuante só volta a existir depois que o aviso fecha.
    flushSync(() => setChoice(nextChoice));
    if (!returnTo) return;

    if (returnTo !== "floating") returnTo.focus({ preventScroll: true });
    // Também serve de reserva quando o controle de origem sumiu ou ficou oculto.
    if (document.activeElement !== returnTo) floatingRef.current?.focus({ preventScroll: true });
  }

  if (!GA_MEASUREMENT_ID) return null;

  return (
    <>
      {choice === "granted" ? <GoogleAnalytics gaId={GA_MEASUREMENT_ID} /> : null}
      {choice === null ? (
        <aside
          ref={noticeRef}
          tabIndex={-1}
          aria-label="Preferências de privacidade"
          aria-describedby="analytics-consent-text"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-tk-accent fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-3xl flex-col gap-4 rounded-tk-card border border-tk-line bg-tk-surface p-5 shadow-tk-card sm:flex-row sm:items-center sm:justify-between"
        >
          <p id="analytics-consent-text" className="max-w-2xl text-sm leading-6 text-tk-ink-muted">
            Usamos métricas agregadas do Google Analytics para melhorar o site. Você pode aceitar ou recusar esse uso não essencial.
          </p>
          <div className="flex shrink-0 gap-3">
            <Button type="button" variant="outline" size="sm" onClick={() => choose("denied")}>
              Recusar
            </Button>
            <Button type="button" size="sm" onClick={() => choose("granted")}>
              Aceitar métricas
            </Button>
          </div>
        </aside>
      ) : (
        <button
          ref={floatingRef}
          type="button"
          data-analytics-preferences=""
          onClick={() => {
            returnFocusRef.current = "floating";
            setChoice(null);
            setReopenCount((count) => count + 1);
          }}
          className="fixed bottom-4 right-4 z-50 rounded-full border border-tk-line bg-tk-surface px-4 py-2 text-xs font-semibold text-tk-ink shadow-tk-card underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tk-accent"
        >
          Preferências de métricas
        </button>
      )}
    </>
  );
}
