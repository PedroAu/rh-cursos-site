/**
 * Trust Keith RH tokens for Tailwind.
 * Values reference CSS variables from src/design-tokens/tokens.css.
 */

export const rhV3ThemeSelector = '[data-rh-ui="v3"], .rh-ui-v3-toaster';

export const tokens = {
  colors: {
    success: "var(--tk-success)",
    danger: "var(--tk-error)",
    error: "var(--tk-error)",
    "cream-light": "var(--tk-cream)",
    "cream-dark": "var(--tk-cream-dark)",
    "tk-brand": "var(--tk-brand)",
    "tk-brand-hover": "var(--tk-brand-hover)",
    "tk-cta": "var(--tk-cta)",
    "tk-cta-hover": "var(--tk-cta-hover)",
    "tk-accent": "var(--tk-accent)",
    "tk-accent-strong": "var(--tk-accent-strong)",
    "tk-accent-soft": "var(--tk-accent-soft)",
    "tk-focus": "var(--tk-focus)",
    "tk-ink": "var(--tk-ink)",
    "tk-ink-muted": "var(--tk-ink-muted)",
    "tk-line": "var(--tk-line)",
    "tk-surface": "var(--tk-surface)",
    "tk-surface-2": "var(--tk-surface-2)",
    "tk-cream": "var(--tk-cream)",
    "tk-cream-dark": "var(--tk-cream-dark)",
    "tk-success": "var(--tk-success)",
    "tk-error": "var(--tk-error)",
    "rh-teal-deep": "var(--rh-teal-deep)",
    "rh-teal": "var(--rh-teal)",
    "rh-teal-lt": "var(--rh-teal-lt)",
    "rh-gray": "var(--rh-gray)",
    "rh-paper-a": "var(--rh-paper-a)",
    "rh-paper-b": "var(--rh-paper-b)",
    "rh-paper-line": "var(--rh-paper-line)",
    "rh-hero-bg": "var(--rh-hero-bg)",
  },

  fontSize: {
    "display-hero": [
      "var(--tk-text-display-hero)",
      { lineHeight: "var(--tk-leading-tight)", letterSpacing: "var(--tk-tracking-display)" },
    ],
    "display-large": [
      "var(--tk-text-display-large)",
      { lineHeight: "var(--tk-leading-snug)", letterSpacing: "var(--tk-tracking-display)" },
    ],
    "section-heading": ["var(--tk-text-section)", { lineHeight: "var(--tk-leading-snug)" }],
    "subheading-large": ["var(--tk-text-subhead-lg)", { lineHeight: "var(--tk-leading-normal)" }],
    subheading: ["var(--tk-text-subhead)", { lineHeight: "var(--tk-leading-normal)" }],
    "body-large": ["var(--tk-text-body-lg)", { lineHeight: "var(--tk-leading-relaxed)" }],
    body: ["var(--tk-text-body)", { lineHeight: "var(--tk-leading-relaxed)" }],
    "body-small": ["var(--tk-text-body-sm)", { lineHeight: "var(--tk-leading-normal)" }],
    button: ["var(--tk-text-body-sm)", { lineHeight: "1.2", fontWeight: "var(--tk-weight-medium)" }],
    "button-small": ["var(--tk-text-caption)", { lineHeight: "1.1", fontWeight: "var(--tk-weight-medium)" }],
    link: ["var(--tk-text-body-sm)", { lineHeight: "1.2", fontWeight: "var(--tk-weight-medium)" }],
    caption: ["var(--tk-text-caption)", { lineHeight: "1.2" }],
    "caption-small": ["var(--tk-text-caption-sm)", { lineHeight: "1.1" }],
  },

  fontFamily: {
    sans: "var(--tk-font-body)",
    serif: "var(--tk-font-serif)",
    display: "var(--tk-font-display)",
    "tk-body": "var(--tk-font-body)",
    "tk-serif": "var(--tk-font-serif)",
    "tk-display": "var(--tk-font-display)",
    "tk-hand": "var(--tk-font-hand)",
  },

  fontWeight: {
    light: "var(--tk-weight-light)",
    normal: "var(--tk-weight-regular)",
    medium: "var(--tk-weight-medium)",
    semibold: "var(--tk-weight-semibold)",
    bold: "var(--tk-weight-bold)",
  },

  spacing: {
    xs: "var(--tk-space-1)",
    sm: "var(--tk-space-2)",
    md: "var(--tk-space-4)",
    lg: "var(--tk-space-6)",
    xl: "var(--tk-space-8)",
    "2xl": "var(--tk-space-12)",
    "3xl": "var(--tk-space-16)",
    "tk-1": "var(--tk-space-1)",
    "tk-2": "var(--tk-space-2)",
    "tk-3": "var(--tk-space-3)",
    "tk-4": "var(--tk-space-4)",
    "tk-5": "var(--tk-space-5)",
    "tk-6": "var(--tk-space-6)",
    "tk-8": "var(--tk-space-8)",
    "tk-12": "var(--tk-space-12)",
    "tk-16": "var(--tk-space-16)",
  },

  borderRadius: {
    none: "0px",
    input: "var(--tk-radius-input)",
    button: "var(--tk-radius-button)",
    md: "var(--tk-radius-md)",
    glass: "var(--tk-radius-glass)",
    card: "var(--tk-radius-card)",
    pill: "var(--tk-radius-pill)",
    "tk-segment": "var(--tk-radius-segment)",
    "tk-icon": "var(--tk-radius-icon)",
    "tk-field-lg": "var(--tk-radius-field-lg)",
    "tk-card-compact": "var(--tk-radius-card-compact)",
    "tk-panel": "var(--tk-radius-panel)",
    "tk-input": "var(--tk-radius-input)",
    "tk-button": "var(--tk-radius-button)",
    "tk-md": "var(--tk-radius-md)",
    "tk-glass": "var(--tk-radius-glass)",
    "tk-card": "var(--tk-radius-card)",
    "tk-pill": "var(--tk-radius-pill)",
  },

  boxShadow: {
    none: "none",
    ambient: "var(--tk-shadow-glass)",
    standard: "var(--tk-shadow-card)",
    focus: "var(--tk-focus-ring)",
    "tk-hairline": "var(--tk-shadow-hairline)",
    "tk-glass": "var(--tk-shadow-glass)",
    "tk-card": "var(--tk-shadow-card)",
    "tk-pop": "var(--tk-shadow-pop)",
    "tk-panel": "var(--tk-shadow-panel)",
    "tk-lifted": "var(--tk-shadow-lifted)",
    "tk-avatar": "var(--tk-shadow-avatar)",
    "tk-media-control": "var(--tk-shadow-media-control)",
    "tk-radio-indicator": "var(--tk-shadow-radio-indicator)",
  },

  lineHeight: {
    tight: "var(--tk-leading-tight)",
    snug: "var(--tk-leading-snug)",
    normal: "var(--tk-leading-normal)",
    relaxed: "var(--tk-leading-relaxed)",
    loose: "1.6",
  },

  maxWidth: {
    "tk-container": "var(--tk-container)",
    "tk-container-wide": "var(--tk-container-wide)",
  },
};

export default tokens;
