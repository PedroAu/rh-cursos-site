import type { Metadata } from "next";
import { SensitivePageLayout } from "@/components/security/sensitive-page-layout";
export const metadata: Metadata = { robots: { index: false, follow: false } };
export default SensitivePageLayout;
