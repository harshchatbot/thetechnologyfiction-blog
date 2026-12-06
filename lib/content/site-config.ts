import type { SiteSettings } from "@/types/content";

const defaultAdsenseClientId = "ca-pub-4871923530747843";
const defaultGaMeasurementId = "G-RE4QVT0Q1X";
const adsenseClientId =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || defaultAdsenseClientId;
const gaMeasurementId =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || defaultGaMeasurementId;

/**
 * The live site is served on www (the apex domain 308-redirects to it), so every
 * canonical, sitemap and schema URL must use www. If the env var still names the
 * apex domain, upgrade it rather than emit canonicals that point at a redirect.
 */
export function canonicalSiteUrl() {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.thetechnologyfiction.com").replace(/\/$/, "");
  return raw.replace(/^https?:\/\/thetechnologyfiction\.com/i, "https://www.thetechnologyfiction.com");
}

export const siteConfig: SiteSettings = {
  siteName: "The Technology Fiction",
  siteUrl: canonicalSiteUrl(),
  siteDescription:
    "Practical Salesforce tutorials, AI guides, career roadmaps, interview preparation, and hands-on learning for freshers and professionals.",
  defaultSeoTitle: "The Technology Fiction | Salesforce Tutorials, AI & Career Guides",
  defaultSeoDescription:
    "Learn Salesforce Admin, Apex, LWC, AI and interview skills with practical guides, project ideas and a free career roadmap.",
  adsenseClientId,
  adsenseAutoAdsEnabled:
    process.env.NEXT_PUBLIC_ADSENSE_AUTO_ADS_ENABLED
      ? process.env.NEXT_PUBLIC_ADSENSE_AUTO_ADS_ENABLED === "true"
      : Boolean(adsenseClientId),
  gaMeasurementId,
  googleSiteVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  bingSiteVerification: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || undefined,
  adsenseSlots: {
    blogHubSidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BLOG_HUB_SIDEBAR || undefined,
    articleInline: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE_INLINE || undefined,
    articleSidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE_SIDEBAR || undefined
  },
  organizationName: "The Technology Fiction",
  organizationLogo: "/brand/ttf-logo-512.png",
  twitterHandle: "@technologyfiction"
};
