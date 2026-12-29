import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const nunito = Nunito({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Rock Paper Scissors — Hand Gestures",
  description: "Play rock, paper, scissors against the computer using your hand and your camera.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable}`}>
      <body className="font-body text-ink antialiased">{children}</body>
    </html>
  );
}
