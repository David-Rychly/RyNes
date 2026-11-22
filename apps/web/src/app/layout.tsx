import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Geist_Mono, Onest } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { DEFAULT_SCHEME, SCHEME_SCRIPT } from "@repo/ui/schemes";
import { OfflineBanner } from "@/components/pwa/offline-banner";
import { ServiceWorker } from "@/components/pwa/service-worker";
import { UpdateBanner } from "@/components/pwa/update-banner";
import "./globals.css";

const display = Familjen_Grotesk({
  variable: "--font-familjen",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
});

const sans = Onest({
  variable: "--font-onest",
  subsets: ["latin", "latin-ext"],
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Family App",
  description: "Our family organizer",
  appleWebApp: { capable: true, title: "Family", statusBarStyle: "black-translucent" },
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#0c1012",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme={DEFAULT_SCHEME}
      suppressHydrationWarning
      className={`dark ${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        {/* Applies the saved color scheme before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: SCHEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        {children}
        <OfflineBanner />
        <UpdateBanner />
        <ServiceWorker />
        {/* Page views and real-device load times, reported to Vercel. Cookieless; nothing is sent in local dev.
            Suspense because they read the current route, which keeps the rest of the layout static. */}
        <Suspense fallback={null}>
          <Analytics />
          <SpeedInsights />
        </Suspense>
      </body>
    </html>
  );
}
