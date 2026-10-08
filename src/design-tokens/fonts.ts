import localFont from "next/font/local";

export const openSans = localFont({
  src: [
    { path: "../assets/fonts/open-sans/OpenSans-Regular.ttf", weight: "400", style: "normal" },
    { path: "../assets/fonts/open-sans/OpenSans-Semibold.ttf", weight: "600", style: "normal" },
    { path: "../assets/fonts/open-sans/OpenSans-Bold.ttf", weight: "700", style: "normal" },
  ],
  display: "swap",
  fallback: ["Arial", "Helvetica Neue", "sans-serif"],
  variable: "--font-open-sans",
});
