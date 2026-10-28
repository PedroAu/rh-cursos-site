const ALLOWED_CTA_HOSTS = new Set(["rhcursos.com.br", "www.rhcursos.com.br"]);
const CTA_BASE_URL = "https://rhcursos.com.br";
export const COURSE_PUBLIC_CONTENT_LIMITS = {
  totalBytes: 7_500,
  heroSubtitle: 2_000,
  highlights: 8,
  highlightTitle: 160,
  highlightDescription: 1_000,
  faqItems: 20,
  faqQuestion: 240,
  faqAnswer: 4_000,
  href: 500,
  shortLabel: 160,
  label: 240,
  shortText: 500,
  text: 1_000,
  corporateDescription: 1_200,
  testimonialText: 2_000,
} as const;
// Backslash, whitespace and control characters can be normalized into a
// protocol-relative URL by browsers; reject them before parsing.
// eslint-disable-next-line no-control-regex
const UNSAFE_HREF_CHARS = /[\u0000-\u0020\u007F\\]/;
const ENCODED_BACKSLASH = /%5c/i;

export function isAllowedCoursePublicContentHref(value: string) {
  if (!value || UNSAFE_HREF_CHARS.test(value) || ENCODED_BACKSLASH.test(value)) return false;

  try {
    const isRelative = value.startsWith("/") && !value.startsWith("//");
    const url = new URL(value, isRelative ? CTA_BASE_URL : undefined);
    return (
      url.protocol === "https:" &&
      ALLOWED_CTA_HOSTS.has(url.hostname) &&
      url.port === "" &&
      url.username === "" &&
      url.password === ""
    );
  } catch {
    return false;
  }
}
