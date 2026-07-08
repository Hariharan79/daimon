import type { Metadata } from "next";
import { Inter, JetBrains_Mono, STIX_Two_Text } from "next/font/google";
import { ACCENTS, THEMES } from "@/lib/colors";
import { AppShell } from "@/components/layout/AppShell";
import "katex/dist/katex.min.css";
import "./globals.css";

const heading = STIX_Two_Text({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "The Why Axis",
  description: "A 3Blue1Brown-inspired math learning platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeScript = `
(() => {
  const themes = ${JSON.stringify(THEMES)};
  const accents = ${JSON.stringify(ACCENTS)};
  const fallback = { theme: "3b1b-dark", accent: "blue", fontScale: 1 };
  try {
    const raw = localStorage.getItem("why-axis-settings");
    const parsed = raw ? JSON.parse(raw).state || fallback : fallback;
    const vars = themes[parsed.theme] || themes[fallback.theme];
    const accent = accents[parsed.accent] || accents[fallback.accent];
    for (const key in vars) document.documentElement.style.setProperty(key, vars[key]);
    document.documentElement.style.setProperty("--accent", accent);
    document.documentElement.style.setProperty("--font-scale", String(parsed.fontScale || 1));
    document.documentElement.dataset.theme = parsed.theme || fallback.theme;
    document.documentElement.dataset.accent = parsed.accent || fallback.accent;
  } catch {
    const vars = themes[fallback.theme];
    for (const key in vars) document.documentElement.style.setProperty(key, vars[key]);
    document.documentElement.style.setProperty("--accent", accents[fallback.accent]);
  }
})();
`;

  return (
    <html
      lang="en"
      className={`${heading.variable} ${body.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
