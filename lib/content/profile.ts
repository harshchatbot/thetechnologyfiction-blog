/**
 * Harsh Veer Nirwan's public profile. One source of truth for the /harsh-veer-nirwan page,
 * its Person / ProfilePage / FAQ schema, llms.txt and the blog author byline.
 *
 * Only verifiable facts go here. Empty arrays hide their section on the page,
 * so add certifications, experience and talks as they are confirmed.
 */
export const profile = {
  slug: "/harsh-veer-nirwan",
  name: "Harsh Veer Nirwan",
  fullName: "Harshveer Singh Nirwan",
  alternateNames: ["Harsh Nirwan", "Harshveer Singh Nirwan", "Harsh Veer Singh Nirwan", "Harshveer Nirwan"],
  jobTitle: "Salesforce Architect",
  currentRole: { title: "Project Lead", org: "Persistent Systems", url: "https://www.persistent.com" },
  headline: "Salesforce Architect · Engineering Leader · AI",
  tagline: "I design how Salesforce data moves, and teach people to do the same.",
  location: { city: "Jaipur", region: "Rajasthan", country: "India" },
  image: "/about/harshveer-singh-nirwan.jpg",
  yearsInIt: 14,
  linkedinFollowers: 2200,
  simplifiedEditions: 36,
  email: "hello@thetechnologyfiction.com",
  whatsapp: "https://wa.me/917976111087",
  /** Profiles that prove identity to search and AI engines (schema sameAs + rel="me"). */
  links: {
    linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || "https://www.linkedin.com/in/harsh-veer-nirwan-56a72384/",
    linkedinActivity: "https://www.linkedin.com/in/harsh-veer-nirwan-56a72384/recent-activity/all/",
    trailblazer: process.env.NEXT_PUBLIC_TRAILBLAZER_URL || "",
    github: "https://github.com/harshchatbot",
    orgready: "https://orgready.in",
    fieldlens: "https://chromewebstore.google.com/detail/nllmdajkbbgnkpokfcjoabhakebfoljk"
  },
  /** One-paragraph direct answer. Written for people, search snippets and AI answers alike. */
  summary:
    "Harsh Veer Nirwan is a Salesforce Architect and engineering leader from Jaipur, India, with 14+ years building enterprise platforms across healthcare and life sciences, banking, aviation and telecom. He started as a Java developer and later led BPM workflow programmes for a major Indian bank, integrating internal processes with core banking systems and the bank's mobile app through APIs. He is a Project Lead at Persistent Systems, where he leads architecture and delivery of a business-critical Salesforce platform for a US life sciences organisation in an FDA-regulated environment. Outside work he built FieldLens and OrgReady, writes practical Salesforce guides on The Technology Fiction, and publishes the twice-weekly Salesforce Simplified series on LinkedIn.",
  industries: ["Healthcare & Life Sciences", "Banking", "Aviation", "Telecom"],
  knowsAbout: [
    "Salesforce architecture",
    "Enterprise solution architecture",
    "Data architecture",
    "Salesforce integration",
    "Java",
    "Business process management (BPM)",
    "Workflow automation",
    "API integration",
    "Apex",
    "Lightning Web Components",
    "Experience Cloud",
    "Platform Events",
    "Agentforce",
    "AI agents",
    "Python",
    "FastAPI",
    "Next.js",
    "PostgreSQL",
    "GxP computer system validation",
    "ALCOA+ data integrity",
    "CI/CD with Gearset",
    "Salesforce mentoring"
  ],
  marquee: [
    "Apex",
    "LWC",
    "Experience Cloud",
    "Platform Events",
    "Agentforce",
    "Python · FastAPI",
    "Next.js",
    "PostgreSQL",
    "GxP · IQ/OQ/PQ",
    "ALCOA+",
    "Gearset CI/CD",
    "REST · SOAP",
    "Java",
    "BPM workflows"
  ],
  orbit: ["Apex", "Experience Cloud", "Integration", "Agentforce", "Python", "LWC"],
  pillars: [
    {
      tag: "Architect",
      title: "Platforms that pass audits",
      body:
        "Data models, integrations and audit trails for regulated work: GxP, IQ/OQ/PQ validation and ALCOA+ data integrity, from system design through go-live and hypercare."
    },
    {
      tag: "Build",
      title: "Idea to production",
      body:
        "FieldLens and OrgReady, taken from idea and architecture to full-stack products with Python, FastAPI, React, Next.js, PostgreSQL, AWS, Docker and n8n."
    },
    {
      tag: "Teach",
      title: "Salesforce, simplified",
      body:
        "Practical posts and visual explainers twice a week, plus guides for freshers and career switchers."
    }
  ],
  story: {
    quote: "Too experienced to be hired as a fresher, and too new in Salesforce to be trusted with a lead role.",
    paragraphs: [
      "After six years as a Java developer I made the switch to Salesforce, and for a while nobody would hire me. I doubled down on the platform: flows, security, data models and architecture, building mini-projects in a developer org until the experience was real.",
      "That background became my edge. Before long I was leading a Salesforce team building a maps-based solution for a US client, and today I lead architecture for a regulated life sciences platform.",
      "Along the way I started helping freshers and career switchers climb the same ladder. That is why I write here: so nobody has to lose the time I lost working out the right way in."
    ],
    signoff: "Your past doesn't define your ceiling."
  },
  projects: [
    {
      name: "FieldLens",
      kind: "Chrome extension · Side project",
      body: "See where a Salesforce field is used across Flows, Apex, LWC and layouts before you change it.",
      href: "https://chromewebstore.google.com/detail/nllmdajkbbgnkpokfcjoabhakebfoljk"
    },
    {
      name: "OrgReady",
      kind: "Practice platform · Side project",
      body: "Hands-on Salesforce scenarios to practise on, free. Python, FastAPI, Next.js and PostgreSQL.",
      href: "https://orgready.in"
    },
    {
      name: "Salesforce Simplified",
      kind: "LinkedIn series · Twice a week",
      body: "Architecture, integrations and security explained with visual stories.",
      href: "https://www.linkedin.com/in/harsh-veer-nirwan-56a72384/recent-activity/all/"
    },
    {
      name: "The Journal",
      kind: "Writing · The Technology Fiction",
      body: "Practical Salesforce, AI and career guides for freshers and switchers.",
      href: "/blog"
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
    }
  ],
  /** Client names are deliberately left out; work is described by industry. */
  experience: [
    {
      role: "Project Lead",
      org: "Persistent Systems",
      period: "Jul 2026 – Present",
      body:
        "Leads architecture and engineering delivery for a business-critical Salesforce platform for a US life sciences organisation: clinical-trial contact centre, state-transition data models, a geospatial site-referral engine in Apex, audit trails to ALCOA+ standards, and IQ/OQ/PQ validation for FDA audit readiness."
    },
    {
      role: "Senior Engineering Lead",
      org: "Persistent Systems",
      period: "Mar 2023 – Jul 2026",
      body:
        "Led Salesforce implementations across Sales, Service and Experience Cloud, including a metadata-driven healthcare compliance platform with an Experience Cloud portal for external stakeholders. Built a reusable Apex framework and mentored developers to certification."
    },
    {
      role: "Senior Software Engineer",
      org: "Bacancy Technology",
      period: "Jan 2022 – Mar 2023",
      body:
        "Built a Salesforce managed package for a US mortgage lending platform (Nuxt.js front end, Java middleware): loan workflows, Apex triggers and batch jobs, Flows and REST integrations."
    },
    {
      role: "Technology Consultant",
      org: "Wipro",
      period: "Mar 2017 – Jan 2022",
      body:
        "Led BPM workflow delivery for one of India's largest private banks. Designed and built internal banking processes (customer due diligence, personal-loan automation, account opening) on Java and BPM, integrated through APIs with many core and channel applications across the bank, including its mobile banking app. Rolled out across Singapore, Hong Kong, Bahrain and Sri Lanka as project manager and IT team lead."
    },
    {
      role: "Associate, DevOps IMS",
      org: "NIIT Technologies",
      period: "Feb 2015 – Mar 2017",
      body: "Implemented an airport management ERP and operations control centre across 10+ international airports in India."
    },
    {
      role: "Java Developer",
      org: "iNexus Technologies",
      period: "Apr 2014 – Feb 2015",
      body: "Backend services with Java, JSP, Servlets and SQL."
    }
  ] as Array<{ role: string; org: string; period: string; body?: string }>,
  certificationsTotal: 9,
  certifications: [
    { name: "Salesforce Certified Experience Cloud Consultant", year: "2026" },
    { name: "Salesforce Certified AI Specialist", year: "2024" },
    { name: "Salesforce Certified AI Associate" }
  ] as Array<{ name: string; year?: string }>,
  faq: [
    {
      q: "Who is Harsh Veer Nirwan?",
      a: "Harsh Veer Nirwan (full name Harshveer Singh Nirwan, also written Harsh Nirwan) is a Salesforce Architect and engineering leader based in Jaipur, India, with 14+ years in enterprise software. He is a Project Lead at Persistent Systems and writes about Salesforce on The Technology Fiction and LinkedIn."
    },
    {
      q: "What does Harsh Veer Nirwan specialise in?",
      a: "Salesforce architecture for regulated industries (healthcare, life sciences, banking): data modelling, integrations, Experience Cloud, audit trails, GxP validation and ALCOA+ data integrity, BPM workflow design and API integration from his Java years, plus full-stack builds with Python, FastAPI and Next.js and AI agents."
    },
    {
      q: "Which Salesforce certifications does Harsh Veer Nirwan hold?",
      a: "He holds 9 certifications, including Salesforce Certified Experience Cloud Consultant, AI Specialist and AI Associate."
    },
    {
      q: "Where can I learn from Harsh Veer Nirwan?",
      a: "Through his articles on The Technology Fiction, the free Salesforce career roadmap, and the Salesforce Simplified series on LinkedIn. He especially likes helping freshers and career switchers."
    },
    {
      q: "How can I contact Harsh Veer Nirwan?",
      a: "The best way is LinkedIn. You can also ask Fi on this site or email hello@thetechnologyfiction.com."
    }
  ]
};

export function profileSameAs() {
  return Object.entries(profile.links)
    .filter(([key, url]) => url && !["orgready", "fieldlens", "linkedinActivity", "whatsapp"].includes(key))
    .map(([, url]) => url);
}
