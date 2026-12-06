"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { openFi } from "@/components/fi/fi-events";
import { FiAvatar } from "@/components/fi/fi-avatar";

gsap.registerPlugin(ScrollTrigger);

const ROLES = ["Salesforce job,", "Admin role,", "Developer role,", "Agentforce role,"];

const QUESTIONS = [
  "Admin or Developer first?",
  "I'm a fresher. Where do I start?",
  "How does coaching work?",
  "Can I switch to Salesforce from testing?",
];

/** Glass cards floating in the galaxy at different depths (move with the cursor). */
const FLOATERS = [
  { title: "Step 2 · Admin cert", sub: "in progress", depth: 0.5, cls: "gh-float--a", bar: 64 },
  { title: "Flow deployed", sub: "record-triggered ✓", depth: 1, cls: "gh-float--b" },
  { title: "Apex tests", sub: "92% coverage", depth: 0.35, cls: "gh-float--c" },
];

export function GalaxyHero() {
  const ref = useRef<HTMLElement>(null);
  const [role, setRole] = useState(0);
  const roleRef = useRef(0);
  const [prev, setPrev] = useState(-1);
  const [question, setQuestion] = useState(0);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const words = window.setInterval(() => {
      if (document.hidden) return;
      const r = roleRef.current;
      roleRef.current = (r + 1) % ROLES.length;
      setPrev(r);
      setRole(roleRef.current);
    }, 2600);
    const qs = window.setInterval(() => setQuestion((q) => (q + 1) % QUESTIONS.length), 3400);
    return () => {
      window.clearInterval(words);
      window.clearInterval(qs);
    };
  }, []);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      section.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
      section.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    const ctx = gsap.context(() => {
      gsap.fromTo(".gh-line > span", { yPercent: 115 }, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, delay: 0.1 });
      gsap.fromTo(".gh-fade", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.1, delay: 0.5 });
      gsap.fromTo(".gh-float", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 1.4, ease: "expo.out", stagger: 0.15, delay: 0.8 });
      if (!reduce) {
        gsap.to(".gh-copy", { y: -90, opacity: 0.15, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true } });
        gsap.to(".gh-floats", { y: -220, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true } });
      }
    }, section);
    if (!reduce) window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      ctx.revert();
    };
  }, []);

  function ask(event: React.FormEvent) {
    event.preventDefault();
    openFi(draft.trim() || QUESTIONS[question]);
    setDraft("");
  }

  return (
    <section ref={ref} className="gh" aria-labelledby="gh-title">
      <div className="gh-floats" aria-hidden="true">
        {FLOATERS.map((f) => (
          <div key={f.title} className={`gh-float ${f.cls}`} style={{ "--d": f.depth } as React.CSSProperties}>
            <b>{f.title}</b>
            <small>{f.sub}</small>
            {f.bar ? <span className="gh-bar"><i style={{ width: `${f.bar}%` }} /></span> : null}
          </div>
        ))}
      </div>

      <div className="gh-copy">
        <p className="ttf-eyebrow gh-fade">The Technology Fiction · Salesforce careers</p>
        <h1 id="gh-title" className="gh-title">
          <span className="sr-only">Your first Salesforce job, in six clear steps.</span>
          <span className="gh-line" aria-hidden="true"><span>Your first</span></span>
          <span className="gh-line" aria-hidden="true">
            <span className="gh-rot">
              {ROLES.map((r, i) => (
                <b key={r} className={i === role ? "on" : i === prev ? "out" : undefined}>{r}</b>
              ))}
            </span>
          </span>
          <span className="gh-line" aria-hidden="true"><span>in six clear steps.</span></span>
        </h1>
        <p className="gh-sub gh-fade">
          Practical roadmaps, honest interview prep and real project guidance from a Salesforce Tech Lead with 14 years in IT. Built for freshers and career switchers.
        </p>
        <div className="gh-actions gh-fade">
          <Link href="/roadmap" className="btn btn--gold">Start the free roadmap</Link>
          <Link href="/salesforce-coaching" className="btn btn--glass">Explore coaching</Link>
        </div>
        <form className="gh-ask gh-fade" onSubmit={ask}>
          <FiAvatar className="fi-av--sm" />
          <label htmlFor="gh-ask-input" className="sr-only">Ask Fi, our Salesforce career guide</label>
          <input
            id="gh-ask-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Ask Fi: ${QUESTIONS[question]}`}
            autoComplete="off"
          />
          <button type="submit" aria-label="Ask Fi">↗</button>
        </form>
      </div>

      <div className="gh-hint" aria-hidden="true">
        <span>Scroll</span>
        <i />
      </div>
    </section>
  );
}
