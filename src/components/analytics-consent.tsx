"use client";

import { useEffect, useState } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";

import { ANALYTICS_CONSENT_STORAGE_KEY, ANALYTICS_PREFERENCES_EVENT, GA_MEASUREMENT_ID } from "@/lib/analytics";
import { Button } from "@/components/ui/button";

type ConsentChoice = "granted" | "denied" | null;

/** Carrega GA4 somente após consentimento explícito para métricas. */
export function AnalyticsConsent() {
  const [choice, setChoice] = useState<ConsentChoice>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
      if (stored === "granted" || stored === "denied") setChoice(stored);
    } catch {
      setChoice("denied");
    }
  }, []);

  useEffect(() => {
    const reopen = () => setChoice(null);
    window.addEventListener(ANALYTICS_PREFERENCES_EVENT, reopen);
    return () => window.removeEventListener(ANALYTICS_PREFERENCES_EVENT, reopen);
  }, []);

  function choose(nextChoice: Exclude<ConsentChoice, null>) {
    try {
      window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, nextChoice);
    } catch {
      nextChoice = "denied";
    }
    setChoice(nextChoice);
  }

  if (!GA_MEASUREMENT_ID) return null;

  return (
    <>
      {choice === "granted" ? <GoogleAnalytics gaId={GA_MEASUREMENT_ID} /> : null}
      {choice === null ? (
        <aside
          aria-label="Preferências de privacidade"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-3xl flex-col gap-4 rounded-tk-card border border-tk-line bg-tk-surface p-5 shadow-tk-card sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="max-w-2xl text-sm leading-6 text-tk-ink-muted">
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
          type="button"
          data-analytics-preferences=""
          onClick={() => setChoice(null)}
          className="fixed bottom-4 right-4 z-50 rounded-full border border-tk-line bg-tk-surface px-4 py-2 text-xs font-semibold text-tk-ink shadow-tk-card underline-offset-2 hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tk-accent"
        >
          Preferências de métricas
        </button>
      )}
    </>
  );
}
