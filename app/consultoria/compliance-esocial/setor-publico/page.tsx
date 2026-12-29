import type { Metadata } from "next";

import { publico } from "../diagnostico/content";
import { LandingPage } from "../diagnostico/landing-page";
import { audienceJsonLd, audienceMetadata } from "../diagnostico/metadata";
import "../diagnostico/diagnostico.css";

export const metadata: Metadata = audienceMetadata(publico);

export default function SetorPublicoPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: audienceJsonLd(publico) }} />
      <LandingPage audience={publico} />
    </>
  );
}
