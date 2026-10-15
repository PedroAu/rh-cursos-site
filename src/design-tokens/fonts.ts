import localFont from "next/font/local";

export const openSans = localFont({
  src: "../../node_modules/@fontsource-variable/open-sans/files/open-sans-latin-wght-normal.woff2",
  weight: "300 800",
  style: "normal",
  display: "swap",
  fallback: ["Arial", "Helvetica Neue", "sans-serif"],
  variable: "--font-open-sans",
});
