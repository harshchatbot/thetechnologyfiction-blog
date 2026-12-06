"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics/gtag";
import { FiAvatar } from "@/components/fi/fi-avatar";

type Msg = { role: "user" | "assistant"; content: string };

const STORE = "ttf_fi_chat_v1";
const GREETING: Msg = {
  role: "assistant",
  content: "Hi, I'm Fi, the guide at The Technology Fiction. Ask me how to start in Salesforce, which path fits you, or how coaching works.",
};
const CHIPS = ["I'm a fresher", "Switching careers", "How does coaching work?", "Book a free intro call"];
const WHATSAPP = "https://wa.me/917976111087?text=" + encodeURIComponent("Hi, I have a question about Salesforce coaching.");

function newSession() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join("");
}

/** Linkify bare /paths and URLs in Fi's replies. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+|(?:^|\s)\/(?:roadmap|blog|salesforce-coaching)\b|orgready\.in)/g);
  return (
    <>
      {parts.map((part, i) => {
        const trimmed = part.trim();
        if (/^https?:\/\//.test(trimmed)) return <a key={i} href={trimmed} target="_blank" rel="noopener noreferrer">{trimmed}</a>;
        if (trimmed === "orgready.in") return <a key={i} href="https://orgready.in" target="_blank" rel="noopener noreferrer">orgready.in</a>;
        if (/^\/(roadmap|blog|salesforce-coaching)$/.test(trimmed)) return <span key={i}> <a href={trimmed}>{trimmed}</a></span>;
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export function FiWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [nudge, setNudge] = useState(false);
  const session = useRef<{ id: string; pass?: string }>({ id: "" });
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  useEffect(() => {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(STORE) || "null");
      if (saved?.id) {
        session.current = { id: saved.id, pass: saved.pass };
        if (Array.isArray(saved.messages) && saved.messages.length) setMessages(saved.messages);
      }
    } catch {}
    if (!session.current.id) session.current = { id: newSession() };
    const t = window.setTimeout(() => setNudge(true), 9000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORE, JSON.stringify({ ...session.current, messages: messages.slice(-30) }));
    } catch {}
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = useCallback(async (text: string) => {
    const content = text.trim().slice(0, 1200);
    if (!content || busy) return;
    const history = [...messagesRef.current, { role: "user" as const, content }];
    setMessages(history);
    setInput("");
    setBusy(true);
    trackEvent("fi_message", { page: pathname });
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sessionId: session.current.id,
          messages: history.filter((m) => m !== GREETING).slice(-20),
          page: pathname,
          pass: session.current.pass,
          website: "",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; pass?: string };
      if (data.pass) session.current.pass = data.pass;
      setMessages((m) => [...m, { role: "assistant", content: data.reply || "Sorry, I couldn't answer that. Message us on WhatsApp and a person will reply." }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "I'm having trouble connecting. Message us on WhatsApp and a person will reply." }]);
    } finally {
      setBusy(false);
    }
  }, [busy, pathname]);

  useEffect(() => {
    const onOpen = (event: Event) => {
      const message = (event as CustomEvent<{ message?: string }>).detail?.message;
      setOpen(true);
      setNudge(false);
      trackEvent("fi_open", { page: pathname, with_message: Boolean(message) });
      if (message) void send(message);
      window.setTimeout(() => inputRef.current?.focus(), 250);
    };
    window.addEventListener("fi:open", onOpen);
    return () => window.removeEventListener("fi:open", onOpen);
  }, [send, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <div className="fi" data-open={open ? "1" : "0"}>
      {open && (
        <section className="fi-panel" role="dialog" aria-label="Chat with Fi" aria-modal="false">
          <header className="fi-head">
            <FiAvatar className="fi-av--sm" />
            <span className="fi-head__text">
              <b>Fi</b>
              <small><span className="fi-dot" /> Salesforce career guide</small>
            </span>
            <a className="fi-wa" href={WHATSAPP} target="_blank" rel="noopener noreferrer" aria-label="Message us on WhatsApp">WhatsApp</a>
            <button type="button" className="fi-close" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
          </header>
          <div ref={listRef} className="fi-list" aria-live="polite">
            {messages.map((m, i) => (
              <p key={i} className={m.role === "user" ? "fi-msg fi-msg--me" : "fi-msg"}>
                <Rich text={m.content} />
              </p>
            ))}
            {busy && <p className="fi-msg fi-typing" aria-label="Fi is typing"><i /><i /><i /></p>}
            {messages.length < 3 && !busy && (
              <div className="fi-chips">
                {CHIPS.map((chip) => (
                  <button key={chip} type="button" onClick={() => send(chip)}>{chip}</button>
                ))}
              </div>
            )}
          </div>
          <form className="fi-form" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
            <label htmlFor="fi-input" className="sr-only">Message Fi</label>
            <input id="fi-input" ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about Salesforce or coaching..." autoComplete="off" maxLength={1200} />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send">↗</button>
          </form>
          <p className="fi-note">Fi is an AI guide. Sharing your contact is optional. Fees are shared on a call, never in chat.</p>
        </section>
      )}
      {!open && nudge && (
        <button type="button" className="fi-nudge" onClick={() => { setOpen(true); setNudge(false); }}>
          Not sure where to start? <b>Ask Fi</b>
        </button>
      )}
      <button
        type="button"
        className="fi-launcher"
        onClick={() => { setOpen((v) => !v); setNudge(false); }}
        aria-expanded={open}
        aria-label={open ? "Close chat with Fi" : "Chat with Fi, our Salesforce career guide"}
      >
        <FiAvatar className="fi-av--lg" />
      </button>
    </div>
  );
}
