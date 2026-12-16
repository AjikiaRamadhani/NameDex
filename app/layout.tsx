import type { Metadata } from "next";
import { Press_Start_2P, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const pressStart2P = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-press-start",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NameDex — 8-Bit Indonesian Name Rarity & Philosophy Scanner",
  description:
    "Explore the statistical rarity, cultural origin, and deep philosophy of Indonesian names in an 8-bit retro RPG scanner console.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${pressStart2P.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="pixel-grid-bg text-on-surface min-h-screen flex flex-col relative selection:bg-primary selection:text-on-primary">
        {children}
      </body>
    </html>
  );
}
