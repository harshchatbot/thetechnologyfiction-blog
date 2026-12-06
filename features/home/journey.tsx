"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitWords } from "@/components/layout/split-words";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  { title: "Learn the basics", body: "CRM thinking, objects, records and relationships. Understand how the platform fits together before you click anything.", outcome: "You can explain a data model to a client." },
  { title: "Admin foundations", body: "Users, security, automation and reports. Prepare for the Admin certification with official resources.", outcome: "You can set up an org safely." },
  { title: "Flows", body: "Record-triggered and screen flows, with testing and fault handling, the way real teams build them.", outcome: "You automate without code, and know when to stop." },
  { title: "Apex + LWC", body: "Server-side logic, test classes, security and Lightning Web Components.", outcome: "You ship code that passes review." },
  { title: "Portfolio project", body: "Build and document one realistic end-to-end solution you can demo in an interview.", outcome: "You have something real to show." },
  { title: "Prepare and apply", body: "Practise interviews, tell your project story and apply thoughtfully, not everywhere.", outcome: "You walk in ready." },
];

export function Journey() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => track.scrollWidth - window.innerWidth;
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => barRef.current && (barRef.current.style.transform = `scaleX(${self.progress})`),
        },
      });
      // Each panel's number drifts against the scroll for depth.
      gsap.utils.toArray<HTMLElement>(".jr-num").forEach((num) => {
        gsap.fromTo(num, { xPercent: 30 }, { xPercent: -30, ease: "none", scrollTrigger: { trigger: num.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} className="jr theme-charcoal float float--pinned" aria-labelledby="jr-title">
      <span className="jr-progress" aria-hidden="true"><span ref={barRef} /></span>
      <div ref={trackRef} className="jr-track">
        <div className="jr-intro">
          <p className="ttf-eyebrow">The free roadmap</p>
          <h2 id="jr-title" data-split className="jr-title"><SplitWords text="Six steps. One clear path." /></h2>
          <p className="jr-lead">No 200-hour course, no guesswork. Follow the steps in order, tick them off as you go, and practise every one for free.</p>
          <Link href="/roadmap" className="btn btn--gold">Open the roadmap</Link>
        </div>
        {STEPS.map((step, i) => (
          <article key={step.title} className="jr-panel">
            <span className="jr-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <div className="jr-body">
              <p className="ttf-eyebrow">Step {i + 1} of 6</p>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              <p className="jr-outcome"><span aria-hidden="true">→</span> {step.outcome}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
