// Spam and abuse protection for the public chat and form endpoints.
// Layers: origin check, body size cap, honeypot, per-IP and per-session rate
// limits, a daily cap that bounds spend, and optional Cloudflare Turnstile.
// The counters are in memory, so they apply per server instance. On Vercel
// with heavy traffic, move them to Upstash Redis (@upstash/ratelimit).
import { createHmac, timingSafeEqual } from "node:crypto";

const env = (k: string, d: number) => Number(process.env[k] ?? d);
const PER_IP = env("RATE_LIMIT_PER_IP", 20); // requests per IP per window
const WINDOW_MS = env("RATE_LIMIT_WINDOW_MIN", 10) * 60_000;
const PER_SESSION = env("MAX_MESSAGES_PER_SESSION", 30);
const DAILY = env("MAX_REQUESTS_PER_DAY", 2000);

const ipHits = new Map<string, { n: number; reset: number }>();
const sessionHits = new Map<string, number>();
let day = { key: "", n: 0 };

export class Blocked extends Error {
  constructor(public status: number, public reply: string) {
    super(reply);
  }
}

export function clientIp(req: Request) {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

export function checkOrigin(req: Request) {
  const allowed = (process.env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!allowed.length) return;
  const origin = req.headers.get("origin") ?? "";
  if (!allowed.includes(origin)) throw new Blocked(403, "This chat only works on thetechnologyfiction.com.");
}

export function checkSize(req: Request, max = 32_000) {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > max) throw new Blocked(413, "That message is too long.");
}

export function checkHoneypot(body: { website?: unknown }) {
  // Hidden field real visitors never fill in.
  if (typeof body.website === "string" && body.website.length > 0) throw new Blocked(400, "Thanks, we got it.");
}

export function rateLimit(ip: string, sessionId?: string) {
  const now = Date.now();
  if (ipHits.size > 50_000) ipHits.clear();
  const h = ipHits.get(ip);
  if (!h || h.reset < now) ipHits.set(ip, { n: 1, reset: now + WINDOW_MS });
  else if (++h.n > PER_IP) throw new Blocked(429, "You're sending messages quickly. Please wait a few minutes, or message us on WhatsApp.");

  if (sessionId) {
    const n = (sessionHits.get(sessionId) ?? 0) + 1;
    if (sessionHits.size > 50_000) sessionHits.clear();
    sessionHits.set(sessionId, n);
    if (n > PER_SESSION) throw new Blocked(429, "We've reached the chat limit for this visit. Please message us on WhatsApp and a person will reply.");
  }

  const key = new Date().toISOString().slice(0, 10);
  if (day.key !== key) day = { key, n: 0 };
  if (++day.n > DAILY) throw new Blocked(503, "Ira is resting for today. Please message us on WhatsApp and a person will reply.");
}

// Turnstile: the widget gets a token from Cloudflare once per chat; we verify it
// and hand back a signed session pass, so later messages skip the check.
const sign = (sid: string, exp: number) =>
  createHmac("sha256", process.env.SESSION_SECRET ?? "dev-only-secret").update(`${sid}.${exp}`).digest("base64url");

export function issuePass(sid: string) {
  const exp = Date.now() + 2 * 3600_000;
  return `${exp}.${sign(sid, exp)}`;
}

function validPass(sid: string, pass: string | undefined) {
  if (!pass) return false;
  const [expStr, sig] = pass.split(".");
  const exp = Number(expStr);
  if (!exp || exp < Date.now() || !sig) return false;
  const want = Buffer.from(sign(sid, exp));
  const got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got);
}

/** Returns a new pass when a Turnstile token was verified, or null when no new pass is needed. */
export async function checkHuman(sid: string, ip: string, pass?: string, turnstileToken?: string): Promise<string | null> {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret) return null; // Turnstile not configured
  if (validPass(sid, pass)) return null;
  if (!turnstileToken) throw new Blocked(401, "Please confirm you're human to keep chatting.");
  const form = new URLSearchParams({ secret, response: turnstileToken, remoteip: ip });
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
  const out = (await res.json().catch(() => ({}))) as { success?: boolean };
  if (!out.success) throw new Blocked(401, "We couldn't confirm you're human. Please refresh and try again.");
  return issuePass(sid);
}
