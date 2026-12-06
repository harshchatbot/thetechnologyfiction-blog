"use client";

import { useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { subscribeAction } from "@/features/newsletter/actions";
import { trackEvent } from "@/lib/analytics/gtag";
import { cn } from "@/lib/utils/cn";

type NewsletterFormProps = {
  source: string;
  layout?: "row" | "stack";
  buttonLabel?: string;
  onSubscribed?: () => void;
};

/** Stores the address in Firestore (subscribers) instead of opening a mail client. */
export function NewsletterForm({ source, layout = "row", buttonLabel = "Join for free", onSubscribed }: NewsletterFormProps) {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const inputId = `ttf-newsletter-${source}`;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    startTransition(async () => {
      const response = await subscribeAction({ email, source, page: pathname, company }).catch(() => ({
        ok: false,
        message: "Something went wrong. Please try again."
      }));
      setResult(response);
      if (response.ok) {
        trackEvent("newsletter_signup", { placement: source });
        setEmail("");
        onSubscribed?.();
      }
    });
  }

  if (result?.ok) {
    return <p role="status" className="ttf-gold text-base leading-7">{result.message}</p>;
  }

  return (
    <form onSubmit={submit} className={cn("flex w-full flex-col gap-3", layout === "row" && "sm:flex-row")} noValidate>
      <label className="sr-only" htmlFor={inputId}>Email address</label>
      <input
        id={inputId}
        required
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@example.com"
        className="min-h-12 min-w-0 flex-1 border bg-transparent px-4 text-inherit"
        style={{ borderColor: "var(--line)" }}
      />
      <input
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        name="company"
        value={company}
        onChange={(event) => setCompany(event.target.value)}
      />
      <button type="submit" className="ttf-button disabled:opacity-60" disabled={pending}>
        {pending ? "Joining..." : buttonLabel}
      </button>
      {result && !result.ok && (
        <p role="alert" className="text-sm text-[#f28fa5] sm:basis-full">{result.message}</p>
      )}
    </form>
  );
}
