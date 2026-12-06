# Ira: the lead agent on thetechnologyfiction.com

Ira answers Salesforce learning and coaching questions, collects a name plus email or phone (optional for visitors), and books a free 20-minute intro call. It reuses the same Google Apps Script and Sheet as Fi on techfilabs.com: rows land in the Leads, Calls and Conversations tabs with Source = `ttf-ira-chat`.

Code: `app/api/agent/route.ts` (prompt + guards), `lib/agent/` (tools, knowledge, LLM loop, spam guard, sheet bridge), `components/ira/` (widget; open it anywhere with `openIra(message?)`).

## Vercel environment variables (copy from the techfilabs project)

| Variable | Required | Notes |
| --- | --- | --- |
| `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` | Yes | OpenAI is used first when both are set. `AGENT_PROVIDER` forces one. |
| `OPENAI_MODEL` / `AGENT_MODEL` | No | Defaults `gpt-5.4-mini` / `claude-haiku-5-5`. |
| `SHEETS_WEBHOOK_URL` | Yes | Same Apps Script `/exec` URL as techfilabs. |
| `SHEETS_WEBHOOK_SECRET` | Yes | Same value as `SECRET` in Apps Script. |
| `ALLOWED_ORIGINS` | Yes | `https://www.thetechnologyfiction.com,https://thetechnologyfiction.com` |
| `SESSION_SECRET`, `TURNSTILE_SECRET` | Optional | Human check, as on techfilabs. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | `https://www.thetechnologyfiction.com` |

Without a key Ira replies that it is offline and points to WhatsApp, so nothing breaks.

## Editing what Ira knows
Edit `lib/agent/knowledge.ts`. Ira only states facts written there and never quotes fees or promises placements.
