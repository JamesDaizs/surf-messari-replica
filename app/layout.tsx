import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeScript } from "@/components/theme-script";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: {
    default: "Surf Research — open crypto research terminal",
    template: "%s · Surf Research",
  },
  description:
    "Surf Research is a Bloomberg-grade research hub for crypto: spotlight reports, protocol coverage, asset profiles, on-chain analytics, social mindshare, wallet research — all powered by the Surf API.",
  applicationName: "Open Surf Research",
  keywords: [
    "crypto research",
    "Messari alternative",
    "Messari Pro replacement",
    "open source crypto terminal",
    "token analysis",
    "wallet analytics",
    "Surf API",
    "DeFi data",
    "on-chain analytics",
  ],
  authors: [{ name: "Open Surf Research contributors" }],
  openGraph: {
    title: "Open Surf Research",
    description:
      "Open-source replacement for Messari Pro — token overviews, on-chain analytics, social mindshare, wallet profiling. Powered by the Surf API.",
    type: "website",
    siteName: "Open Surf Research",
  },
  twitter: {
    card: "summary_large_image",
    title: "Open Surf Research",
    description:
      "The open-source replacement for Messari Pro. Built on Surf API.",
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1117" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
