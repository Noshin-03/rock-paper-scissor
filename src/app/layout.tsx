import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rock Paper Scissors — Hand Gestures",
  description: "Play rock, paper, scissors against the computer using your hand and your camera.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body text-ink antialiased">{children}</body>
    </html>
  );
}
