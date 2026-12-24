import type { Metadata } from "next";

import { empresas } from "../diagnostico/content";
import { LandingPage } from "../diagnostico/landing-page";
import { audienceJsonLd, audienceMetadata } from "../diagnostico/metadata";
import "../diagnostico/diagnostico.css";

export const metadata: Metadata = audienceMetadata(empresas);

export default function EmpresasPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: audienceJsonLd(empresas) }} />
      <LandingPage audience={empresas} />
    </>
  );
}
