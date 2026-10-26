"use client";
import { useEffect, useState, type ReactNode } from "react";

/** A client transition from cached marketing HTML cannot change document CSP.
 * Reload that transition before enabling the protected UI. A fresh document
 * must contain framework scripts with the same middleware nonce.
 */
export function SensitiveDocumentBoundary({nonce,children}: {nonce: string | null; children: ReactNode}) {
  const [verified, setVerified] = useState(false);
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
      window.location.replace(window.location.href);
      return;
    }
    setVerified(true);
  }, [nonce]);
  return verified ? children : null;
}
