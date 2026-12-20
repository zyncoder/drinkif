import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Nunito } from "next/font/google";
import "./globals.css";

const display = Bagel_Fat_One({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Nunito({ subsets: ["latin"], weight: ["500", "700", "800", "900"], variable: "--font-body" });

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "Drink If",
  description: "A pass-the-phone party card game. Draw a card, drink if it's true.",
  manifest: `${BASE}/manifest.webmanifest`,
  icons: { icon: `${BASE}/icon.svg`, apple: `${BASE}/icon.svg` },
  other: {
    "claude:search":
      "A pass-the-phone party drinking card game like Never Have I Ever. Players draw playing cards from a pile on a purple felt table, swipe them away, and tap poker-chip tokens to tally who sipped. Over 500 prompts in themed packs, plus votes, truth or drink, showdowns, custom decks and a no-alcohol points mode.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#21173f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
