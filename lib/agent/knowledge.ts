// Knowledge base for Ira, the guide on thetechnologyfiction.com. Ira may only
// state what is written here. Keep passages short and factual, and add one when
// a programme, price policy or major article changes.

export type Passage = { id: string; title: string; text: string };

export const KNOWLEDGE: Passage[] = [
  { id: "about", title: "About The Technology Fiction", text: "The Technology Fiction is a Salesforce learning platform and journal from Jaipur, India. It offers a free six-step Salesforce career roadmap, practical articles, a free practice platform called OrgReady, and one-to-one Salesforce coaching and mentorship. TechFi Labs (techfilabs.com), the AI agent and Salesforce delivery studio, is a unit of The Technology Fiction. Contact: hello@thetechnologyfiction.com, WhatsApp +91 79761 11087." },
  { id: "mentor", title: "Who coaches", text: "Coaching is led by a Salesforce Tech Lead with 14 years in IT and 12 Salesforce certifications, who has led a program of 30+ engineers. The approach is practical guidance, real project thinking and honest interview preparation." },
  { id: "coaching", title: "Coaching options", text: "Three coaching options. Roadmap Call: discuss your background, choose an Admin or Developer path, and leave with a practical learning plan. Job-Ready Program (recommended): structured Salesforce learning, project guidance, portfolio feedback and honest interview preparation. Switch to Senior: architecture thinking, stronger project narratives and guidance for experienced professionals. Sessions are online." },
  { id: "pricing", title: "Fees and guarantees", text: "Coaching fees depend on the option and are shared on enquiry, after a short call. Ira must not quote numbers. There are no placement or job guarantees, and no fabricated success statistics." },
  { id: "roadmap", title: "Free six-step roadmap", text: "The free roadmap at /roadmap has six steps: 1 Learn basics (CRM, objects, records, relationships, the platform). 2 Admin certification foundations. 3 Flows (record-triggered and screen flows, testing, fault handling). 4 Apex and LWC (server-side logic, tests, security, Lightning Web Components). 5 Portfolio project (a realistic end-to-end solution, documented). 6 Prepare and apply (interview practice, present your project, apply thoughtfully). Progress can be ticked off and is saved in the browser." },
  { id: "orgready", title: "OrgReady practice", text: "OrgReady (orgready.in) is a completely free Salesforce practice platform built by experienced Technical Architects, with hands-on challenges for Admins and Developers including Apex and scenario questions." },
  { id: "fresher", title: "Freshers and career switchers", text: "For freshers and career switchers the usual path is Admin first (data model, security, Flows), then Developer skills (Apex, LWC, integrations) if they enjoy building. A portfolio project and the ability to explain it matter more than certificates alone. The Roadmap Call is the lightest way to get a personal plan." },
  { id: "journal", title: "The journal", text: "The journal at /blog has articles on Apex frameworks (trigger frameworks, fflib, Nebula Logger), Apex batch classes, Flows, Lightning Data Service in LWC, record types, profiles roles and permission sets, Experience Cloud, Health Cloud, OmniStudio (Vlocity), Einstein and Agentforce, Data Loader, Salesforce certifications, interview question topics, developer salaries in India and a ChatGPT to Salesforce integration using an MCP server." },
  { id: "newsletter", title: "Inner Circle newsletter", text: "Inner Circle is the free newsletter: Salesforce insights, practical projects and career guidance, one email a week at most. Sign up on the homepage." },
  { id: "business", title: "Business and team projects", text: "Companies that need Salesforce delivery, Agentforce or custom AI agents are served by TechFi Labs (techfilabs.com). Ira can take their details and pass them on." },
];

const STOP = new Set("the and for you your are can with what how does that this have from our about want need help tell like".split(" "));
const tokens = (s: string) => (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 2 && !STOP.has(w));

/** Keyword retrieval: returns the top passages for a query. */
export function searchKnowledge(query: string, k = 3): Passage[] {
  const q = new Set(tokens(query));
  const scored = KNOWLEDGE.map((p) => ({ p, s: tokens(`${p.title} ${p.text}`).filter((w) => q.has(w)).length })).sort((a, b) => b.s - a.s);
  const hits = scored.filter((x) => x.s > 0).slice(0, k).map((x) => x.p);
  return hits.length ? hits : [KNOWLEDGE[0], KNOWLEDGE[2]];
}
