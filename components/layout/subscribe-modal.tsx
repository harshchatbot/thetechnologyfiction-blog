"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { trackEvent } from "@/lib/analytics/gtag";

const STORAGE_KEY = "ttf_inner_circle_seen";
const SNOOZE_MS = 30 * 24 * 60 * 60 * 1000;

function recentlySeen() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (!value) return false;
    const seenAt = Number(value);
    // Older versions stored "true": treat as seen.
    return !Number.isFinite(seenAt) || Date.now() - seenAt < SNOOZE_MS;
  } catch {
    return true;
  }
}

function markSeen() {
  try { window.localStorage.setItem(STORAGE_KEY, String(Date.now())); } catch {}
}

/**
 * Invites readers who are clearly engaged: only on article pages, only after
 * they have read most of the piece, and at most once a month. No timed popup.
 */
export function SubscribeModal() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const close = useCallback(() => {
    trackEvent("newsletter_popup_dismiss", { placement: "subscribe_modal" });
    setIsOpen(false);
    markSeen();
  }, []);

  useEffect(() => {
    setIsOpen(false);
    if (!pathname?.startsWith("/blog/") || recentlySeen()) return;

    const onScroll = () => {
      const doc = document.documentElement;
      const progress = (window.scrollY + window.innerHeight) / Math.max(1, doc.scrollHeight);
      if (progress > 0.7) {
        setIsOpen(true);
        markSeen();
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [isOpen, close]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="ttf-subscribe-title"
      className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-md border border-border bg-mist p-6 text-ink shadow-[0_24px_60px_rgba(0,0,0,.35)] sm:inset-x-auto sm:right-6 sm:bottom-6"
    >
      <button
        type="button"
        onClick={close}
        className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center border border-border text-steel transition hover:border-accent hover:text-accent"
        aria-label="Dismiss"
      >
        ×
      </button>
      <p className="text-xs uppercase tracking-[0.24em] text-accent">Inner Circle</p>
      <h2 id="ttf-subscribe-title" className="mt-3 pr-8 font-[var(--font-serif)] text-3xl leading-tight text-ink">
        Enjoying this? Get the next one.
      </h2>
      <p className="mt-3 text-sm leading-7 text-steel">
        Practical Salesforce and AI notes, one email a week at most.
      </p>
      <div className="mt-5">
        <NewsletterForm source="article_slide_in" layout="stack" buttonLabel="Join Inner Circle" onSubscribed={() => setTimeout(() => setIsOpen(false), 2500)} />
      </div>
    </div>
  );
}
