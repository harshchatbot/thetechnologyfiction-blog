import { z } from "zod/v4";
import { searchKnowledge } from "./knowledge";
import { toSheet } from "./sheets";

const IST = "Asia/Kolkata";
const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: IST, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + " IST";

/** Fallback when the sheet is unreachable: next weekdays at 11:00 and 16:00 IST. */
function defaultSlots(n = 6) {
  const out: string[] = [];
  const d = new Date();
  for (let i = 1; out.length < n && i < 15; i++) {
    const day = new Date(d.getTime() + i * 86400_000);
    const ymd = day.toLocaleDateString("en-CA", { timeZone: IST });
    const wd = new Date(`${ymd}T12:00:00+05:30`).getUTCDay();
    if (wd === 0 || wd === 6) continue;
    for (const h of ["11:00", "16:00"]) if (out.length < n) out.push(new Date(`${ymd}T${h}:00+05:30`).toISOString());
  }
  return out;
}

const phone = z.string().regex(/^[+0-9 ()-]{7,20}$/, "Phone looks invalid. Ask the visitor to check it.");

/** Provider-neutral tool: the route wraps it for Claude or OpenAI. */
export type ToolDef = { name: string; description: string; inputSchema: z.ZodObject; run: (input: any) => Promise<string> };
const tool = <S extends z.ZodObject>(t: { name: string; description: string; inputSchema: S; run: (input: z.infer<S>) => Promise<string> }): ToolDef => t;

/** Tools are built per request so every row carries the chat's session id. */
export function makeTools(ctx: { sessionId: string; page?: string }): ToolDef[] {
  const meta = { sessionId: ctx.sessionId, page: ctx.page ?? "", source: "ttf-ira-chat" };

  const searchKnowledgeTool = tool({
    name: "search_knowledge",
    description: "Search The Technology Fiction knowledge base: coaching options, the mentor, fees policy, the free roadmap, OrgReady, the journal, newsletter and contact details. Call this before answering any factual question about The Technology Fiction.",
    inputSchema: z.object({ query: z.string().max(200).describe("What the visitor asked, in a few words") }),
    run: async ({ query }) => searchKnowledge(query).map((p) => `${p.title}: ${p.text}`).join("\n\n"),
  });

  const saveLeadTool = tool({
    name: "save_lead",
    description: "Save the visitor's enquiry to the leads sheet. Call once you know what they need and at least one way to reach them (email or phone). Every contact field is optional for the visitor.",
    inputSchema: z.object({
      name: z.string().max(80).optional(),
      email: z.string().email().max(120).optional(),
      phone: phone.optional(),
      company: z.string().max(120).optional(),
      need: z.enum(["coaching_roadmap_call", "coaching_job_ready", "coaching_senior", "coaching_unsure", "career_question", "business_project", "other"]),
      experience: z.string().max(200).optional().describe("Background: fresher, career switcher, years in IT, current role"),
      details: z.string().max(1000).describe("Their goal or question, in one or two sentences"),
      timeline: z.string().max(100).optional(),
    }),
    run: async (lead) => {
      if (!lead.email && !lead.phone) throw new Error("Ask for an email or phone number first, if the visitor is happy to share one.");
      const { experience, ...rest } = lead;
      // The Leads tab has no Background column, so it rides along in Details.
      const details = experience ? `${rest.details} | Background: ${experience}` : rest.details;
      const ok = await toSheet("lead", { ...meta, ...rest, details });
      if (!ok?.ok) throw new Error("The lead was NOT saved (the sheet did not confirm). Do not tell the visitor it was saved. Ask them to also send their details on WhatsApp so nothing is lost.");
      return "Saved for the team.";
    },
  });

  const getSlotsTool = tool({
    name: "get_available_slots",
    description: "List the next open 20-minute call slots (free 20-minute intro call with the mentor, checked against Google Calendar). Returns up to 6 options with ISO start times.",
    inputSchema: z.object({}),
    run: async () => {
      const res = await toSheet<{ ok: boolean; slots?: string[] }>("slots", { days: 7 });
      const slots = res?.slots?.length ? res.slots.slice(0, 6) : defaultSlots();
      return slots.map((iso) => `${fmt(iso)} (start=${iso})`).join("\n");
    },
  });

  const bookCallTool = tool({
    name: "book_call",
    description: "Request a 20-minute call after the visitor explicitly picked one of the listed slots and gave their name plus an email or phone. Pass the exact ISO start from get_available_slots. Saves to the Calls sheet and, when an email is given, sends a Google Calendar invite.",
    inputSchema: z.object({
      name: z.string().max(80),
      email: z.string().email().max(120).optional(),
      phone: phone.optional(),
      start: z.string().datetime({ offset: true }).describe("ISO start time from get_available_slots"),
      topic: z.string().max(300).optional(),
    }),
    run: async ({ name, email, phone, start, topic }) => {
      if (!email && !phone) throw new Error("Ask for an email or phone number first.");
      const res = await toSheet<{ ok: boolean; invited?: boolean; error?: string }>("call", { ...meta, name, email, phone, start, topic });
      if (res && !res.ok && res.error === "slot_taken") throw new Error("That slot was just taken. Offer another slot.");
      if (!res?.ok) throw new Error("The call was NOT booked (the calendar did not confirm). Do not say it is booked. Tell the visitor the team will contact them to fix a time, and suggest WhatsApp.");
      if (res.invited) return `Booked for ${fmt(start)}. A calendar invite is on its way to ${email}.`;
      return `Booked for ${fmt(start)}. The team will confirm by phone or WhatsApp.`;
    },
  });

  return [searchKnowledgeTool, saveLeadTool, getSlotsTool, bookCallTool];
}
