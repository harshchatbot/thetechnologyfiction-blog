import { profile } from "@/lib/content/profile";
import { siteConfig } from "@/lib/content/site-config";
import { absoluteUrl } from "@/lib/utils/format";

// llms.txt (https://llmstxt.org): a plain-text map of the site for AI answer engines.
export const dynamic = "force-static";

export function GET() {
  const links = Object.values(profile.links).filter(Boolean).map((u) => `- ${u}`).join("\n");
  const body = `# ${siteConfig.siteName}

> ${siteConfig.siteDescription} Many articles are written by ${profile.name} (${profile.fullName}), a ${profile.jobTitle} from ${profile.location.city}, India.

## About the author
- [${profile.name}, ${profile.jobTitle}](${absoluteUrl(profile.slug)}): ${profile.summary}

## Key pages
- [Salesforce journal](${absoluteUrl("/blog")}): tutorials on Admin, Apex, LWC, Flow, integration and AI.
- [Free Salesforce career roadmap](${absoluteUrl("/roadmap")}): a six-step path from beginner to job-ready.
- [Salesforce coaching and mentorship](${absoluteUrl("/salesforce-coaching")}): roadmap calls, job-ready programme, senior guidance. No placement guarantees.

## Profiles and projects
${links}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
