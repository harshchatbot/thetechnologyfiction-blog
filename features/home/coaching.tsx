"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitWords } from "@/components/layout/split-words";
import { openFi } from "@/components/fi/fi-events";

gsap.registerPlugin(ScrollTrigger);

const STATS = [
  { value: 14, suffix: "", label: "years in IT" },
  { value: 12, suffix: "", label: "Salesforce certifications" },
  { value: 30, suffix: "+", label: "engineers led on one program" },
];

const OPTIONS = [
  { name: "Roadmap Call", tag: "Find your direction", body: "Talk through your background, choose Admin or Developer, and leave with a practical plan.", ask: "I'd like a Roadmap Call. Can you tell me how it works?" },
  { name: "Job-Ready Program", tag: "Recommended", body: "Structured learning, project guidance, portfolio feedback and honest interview preparation.", ask: "I'm interested in the Job-Ready Program." },
  { name: "Switch to Senior", tag: "For experienced pros", body: "Architecture thinking, sharper project narratives and guidance for your next role.", ask: "I'm experienced and interested in Switch to Senior." },
];

export function Coaching() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".co-num").forEach((el) => {
        const target = Number(el.dataset.value);
        const counter = { v: 0 };
        gsap.to(counter, {
          v: target,
          duration: 1.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => { el.textContent = String(Math.round(counter.v)); },
        });
      });
      gsap.fromTo(".co-ring", { scale: 0.6, opacity: 0 }, { scale: 1.15, opacity: 1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } });
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="co theme-charcoal float" aria-labelledby="co-title">
      <div className="co-ring" aria-hidden="true" />
      <div className="co-inner">
        <div className="co-head">
          <p className="ttf-eyebrow">One-to-one coaching</p>
          <h2 id="co-title" data-split><SplitWords text="Learn from someone who has shipped it." /></h2>
          <p className="co-lead" data-reveal>
            Coaching with a Salesforce Tech Lead: practical guidance, real project thinking and honest preparation. No placement guarantees, no inflated success numbers.
          </p>
        </div>

        <dl className="co-stats" data-reveal>
          {STATS.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="co-num" data-value={s.value}>{s.value}</span>{s.suffix}
                <small>{s.label}</small>
              </dd>
            </div>
          ))}
        </dl>

        <ol className="co-list">
          {OPTIONS.map((o, i) => (
            <li key={o.name} data-reveal>
              <button type="button" className="co-row" onClick={() => openFi(o.ask)}>
                <span className="co-row__n">0{i + 1}</span>
                <span className="co-row__name">{o.name}<small>{o.tag}</small></span>
                <span className="co-row__body">{o.body}</span>
                <span className="co-row__cta">Ask Fi <i aria-hidden="true">↗</i></span>
              </button>
            </li>
          ))}
        </ol>

        <div className="co-actions" data-reveal>
          <button type="button" className="btn btn--gold" onClick={() => openFi("I'd like to book a free 20-minute intro call.")}>Book a free intro call</button>
          <Link href="/salesforce-coaching" className="btn btn--ghost">See coaching details</Link>
        </div>
      </div>
    </section>
  );
}
