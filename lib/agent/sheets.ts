// Sends leads, call requests and chat logs to a Google Apps Script web app,
// which writes them to your Google Sheet (free; no Cal.com or paid CRM needed).
// Apps Script cannot read request headers, so the shared secret goes in the body.

type SheetAction = "lead" | "call" | "conversation" | "slots";

export async function toSheet<T = { ok: boolean }>(action: SheetAction, data: Record<string, unknown>): Promise<T | null> {
  const url = process.env.SHEETS_WEBHOOK_URL;
  if (!url) {
    console.error("sheet webhook skipped", action, "SHEETS_WEBHOOK_URL is not set");
    return null;
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    // Apps Script answers with a redirect to the result; fetch follows it.
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      // site: "ttf" makes the shared Apps Script write to the TTF Leads / TTF Calls / TTF Conversations tabs.
      body: JSON.stringify({ action, site: "ttf", secret: process.env.SHEETS_WEBHOOK_SECRET ?? "", ...data }),
      redirect: "follow",
      signal: ctrl.signal,
    });
    if (!res.ok) {
      console.error("sheet webhook failed", action, res.status);
      return null;
    }
    const out = (await res.json().catch(() => null)) as (T & { ok?: boolean; error?: string }) | null;
    if (!out) console.error("sheet webhook failed", action, "response was not JSON (check the Apps Script deployment URL and access: Anyone)");
    else if (out.ok === false) console.error("sheet webhook failed", action, out.error);
    return out;
  } catch (err) {
    console.error("sheet webhook failed", action, err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
