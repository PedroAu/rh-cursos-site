"use client";
import { useEffect, useState, type ReactNode } from "react";

export const SENSITIVE_DOCUMENT_RELOAD_KEY = "rh:sensitive-document-reload-attempt";

/** A client transition from cached marketing HTML cannot change document CSP.
 * Reload that transition before enabling the protected UI. A fresh document
 * must contain framework scripts with the same middleware nonce.
 */
export function SensitiveDocumentBoundary({nonce,children}: {nonce: string | null; children: ReactNode}) {
  const [verified, setVerified] = useState(false);
  const [verificationFailed, setVerificationFailed] = useState(false);
  useEffect(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const navigationUrl = navigation?.name ? new URL(navigation.name) : null;
    // A Next client transition can append an RSC script carrying the new nonce
    // while the underlying document still has the cached public CSP. Require
    // the browser's actual document navigation URL to match the sensitive URL.
    const isCurrentDocument = navigationUrl?.pathname === window.location.pathname &&
      navigationUrl.search === window.location.search;
    const trustedDocument = isCurrentDocument && nonce &&
      Array.from(document.scripts).some((script) => script.nonce === nonce);
    if (!trustedDocument) {
      try {
        if (window.sessionStorage.getItem(SENSITIVE_DOCUMENT_RELOAD_KEY) === "1") {
          setVerificationFailed(true);
          return;
        }
        window.sessionStorage.setItem(SENSITIVE_DOCUMENT_RELOAD_KEY, "1");
      } catch {
        setVerificationFailed(true);
        return;
      }
      window.location.replace(window.location.href);
      return;
    }
    try {
      window.sessionStorage.removeItem(SENSITIVE_DOCUMENT_RELOAD_KEY);
    } catch {
      // Storage availability is not required once the document is trusted.
    }
    setVerificationFailed(false);
    setVerified(true);
  }, [nonce]);

  if (verificationFailed) {
    return (
      <div role="alert" className="mx-auto my-8 max-w-xl rounded-lg border border-red-300 bg-red-50 p-4 text-red-900">
        Não foi possível validar com segurança esta página. Feche esta aba e acesse a área novamente.
      </div>
    );
  }

  return verified ? children : null;
}
