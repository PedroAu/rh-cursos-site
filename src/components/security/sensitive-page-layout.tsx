import { headers } from "next/headers";
import type { ReactNode } from "react";
import { SensitiveDocumentBoundary } from "@/components/security/sensitive-document-boundary";

/** Reading request headers opts only this subtree into dynamic nonce rendering. */
export async function SensitivePageLayout({children}: {children: ReactNode}) {
  const nonce = (await headers()).get("x-nonce");
  return <>{nonce ? <meta name="rh-csp-nonce" content={nonce} /> : null}<SensitiveDocumentBoundary nonce={nonce}>{children}</SensitiveDocumentBoundary></>;
}
