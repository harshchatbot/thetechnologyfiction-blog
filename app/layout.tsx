import type { Metadata } from "next";
import { Suspense } from "react";
// Self-hosted fonts (no render-blocking Google Fonts request; latin subset only).
import "@fontsource-variable/inter/index.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@/app/globals.css";
import "@/app/redesign.css";
import { siteConfig } from "@/lib/content/site-config";
import { buildMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/layout/json-ld";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";

export const metadata: Metadata = {
  ...buildMetadata({
    title: siteConfig.defaultSeoTitle,
    description: siteConfig.defaultSeoDescription
  }),
  // Favicons come from app/icon.png, app/apple-icon.png and app/favicon.ico (the TTF logo).
  verification: {
    google: siteConfig.googleSiteVerification,
    other: siteConfig.bingSiteVerification
      ? {
          "msvalidate.01": siteConfig.bingSiteVerification
        }
      : undefined
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="font-[var(--font-sans)]">
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
        <Suspense fallback={null}>
          <GoogleAnalytics measurementId={siteConfig.gaMeasurementId} />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
