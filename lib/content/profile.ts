/**
 * Harsh Nirwan's public profile. One source of truth for the /harsh-nirwan page,
 * its Person / ProfilePage / FAQ schema, llms.txt and the blog author byline.
 *
 * Only verifiable facts go here. Empty arrays hide their section on the page,
 * so add certifications, experience and talks as they are confirmed.
 */
export const profile = {
  slug: "/harsh-nirwan",
  name: "Harsh Nirwan",
  fullName: "Harshveer Singh Nirwan",
  alternateNames: ["Harshveer Singh Nirwan", "Harsh Veer Singh Nirwan", "Harsh Nirwan Salesforce"],
  jobTitle: "Salesforce Architect",
  headline: "Salesforce Architect · Data Architecture · AI agents",
  tagline: "I design how Salesforce data moves, and teach people to do the same.",
  location: { city: "Jaipur", region: "Rajasthan", country: "India" },
  image: "/about/harshveer-singh-nirwan.jpg",
  yearsInIt: 14,
  email: "hello@thetechnologyfiction.com",
  whatsapp: "https://wa.me/917976111087",
  /** Profiles that prove identity to search and AI engines (schema sameAs + rel="me"). */
  links: {
    linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
    trailblazer: process.env.NEXT_PUBLIC_TRAILBLAZER_URL || "",
    github: "https://github.com/harshchatbot",
    techfiLabs: "https://www.techfilabs.com",
    orgready: "https://orgready.in",
    fieldlens: "https://chromewebstore.google.com/detail/nllmdajkbbgnkpokfcjoabhakebfoljk"
  },
  /** One-paragraph direct answer. Written for people, search snippets and AI answers alike. */
  summary:
    "Harsh Nirwan (Harshveer Singh Nirwan) is a Salesforce Architect from Jaipur, India, with 14 years in IT. He designs Salesforce data models, integrations and AI agent solutions, founded The Technology Fiction, a free Salesforce learning platform, and runs TechFi Labs, a studio that ships Salesforce and AI agent projects. He also builds FieldLens, a Chrome extension for Salesforce field impact analysis, and OrgReady, a free Salesforce practice platform.",
  knowsAbout: [
    "Salesforce architecture",
    "Data architecture",
    "Salesforce data modelling",
    "Salesforce integration",
    "Apex",
    "Lightning Web Components",
    "Salesforce Flow",
    "Agentforce",
    "Data Cloud",
    "AI agents",
    "Large data volumes",
    "Concurrency and record locking",
    "Salesforce career coaching"
  ],
  marquee: [
    "Data modelling",
    "Integration patterns",
    "Agentforce",
    "Apex at scale",
    "Data Cloud",
    "Large data volumes",
    "Record locking",
    "LWC",
    "AI agents",
    "Org health"
  ],
  pillars: [
    {
      tag: "Architect",
      title: "Data that holds up",
      body:
        "Data models, sharing, integration patterns and the boring-but-vital decisions (locking, async lanes, large data volumes) that keep an org fast and correct at scale."
    },
    {
      tag: "Build",
      title: "Tools and agents",
      body:
        "FieldLens for field impact analysis, OrgReady for practice, and Fi, the AI agent on this site. Small, sharp products built end to end."
    },
    {
      tag: "Teach",
      title: "Salesforce in plain English",
      body:
        "Tutorials, a free career roadmap and visual explainers on LinkedIn that turn architecture topics into stories people remember."
    }
  ],
  projects: [
    {
      name: "The Technology Fiction",
      kind: "Learning platform · Founder",
      body: "Free Salesforce tutorials, a six-step career roadmap and mentorship.",
      href: "/"
    },
    {
      name: "TechFi Labs",
      kind: "Studio · Founder",
      body: "Salesforce delivery and short AI agent projects for growing teams.",
      href: "https://www.techfilabs.com"
    },
    {
      name: "FieldLens",
      kind: "Chrome extension",
      body: "See where a Salesforce field is used across Flows, Apex, LWC and layouts before you change it.",
      href: "https://chromewebstore.google.com/detail/nllmdajkbbgnkpokfcjoabhakebfoljk"
    },
    {
      name: "OrgReady",
      kind: "Practice platform",
      body: "Hands-on Salesforce scenarios to practise on, free.",
      href: "https://orgready.in"
    }
  ],
  infographics: [
    {
      title: "Race Conditions in Salesforce",
      image: "/about/race-conditions-salesforce.webp",
      alt: "Infographic: how two transactions cause a lost update in Salesforce and how SELECT FOR UPDATE fixes it"
    },
    {
      title: "Async Apex in Plain English",
      image: "/about/async-apex-plain-english.webp",
      alt: "Infographic: choosing between future, Queueable, Batch, Schedulable, Platform Events and Change Data Capture"
    },
    {
      title: "Record Locking, Advanced",
      image: "/about/race-conditions-advanced.webp",
      alt: "Infographic: patterns for avoiding UNABLE_TO_LOCK_ROW and deadlocks in bulk Salesforce jobs"
    }
  ],
  /** Fill from LinkedIn: { role, org, period, body }. Hidden while empty. */
  experience: [] as Array<{ role: string; org: string; period: string; body?: string }>,
  /** Fill from Trailblazer: { name, year? }. Hidden while empty. */
  certifications: [] as Array<{ name: string; year?: string }>,
  faq: [
    {
      q: "Who is Harsh Nirwan?",
      a: "Harsh Nirwan (full name Harshveer Singh Nirwan) is a Salesforce Architect based in Jaipur, India, with 14 years in IT. He founded The Technology Fiction and TechFi Labs."
    },
    {
      q: "What does Harsh Nirwan specialise in?",
      a: "Salesforce architecture with a data focus: data modelling, integrations, async processing, record locking and large data volumes, plus AI agents built on Salesforce and LLMs."
    },
    {
      q: "Does Harsh Nirwan offer Salesforce mentorship?",
      a: "Yes. Through The Technology Fiction he offers roadmap calls, a job-ready programme and senior-career guidance. There are no placement guarantees."
    },
    {
      q: "How can I contact Harsh Nirwan?",
      a: "Ask Fi on this site, email hello@thetechnologyfiction.com, or message on WhatsApp. For project work, reach out through TechFi Labs."
    }
  ]
};

export function profileSameAs() {
  return Object.entries(profile.links)
    .filter(([key, url]) => url && !["orgready", "fieldlens"].includes(key))
    .map(([, url]) => url);
}
