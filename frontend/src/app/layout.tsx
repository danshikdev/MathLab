import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Nunito } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import "katex/dist/katex.min.css";
import "./globals.css";

// cyrillic-ext covers the Kazakh letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і)
const nunito = Nunito({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-nunito",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "MathLab — математиканы үйренудің интерактивті ортасы", template: "%s · MathLab" },
  description: "Қысқа тесттер, бірден тексеру және түсіндірмелер арқылы математиканы үйреніңіз.",
  icons: { icon: "/images/mathlab/logo-mark.png" },
};

export const viewport: Viewport = {
  themeColor: "#2f2287",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="kk" className={`${nunito.variable} ${inter.variable}`}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
