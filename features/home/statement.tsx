"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const TEXT =
  "No shortcuts, no fake guarantees. Just the work that gets people hired: understand the platform, build something real, and learn to explain it like an engineer. That is what every page here is for.";
const HIGHLIGHT = new Set(["work", "hired:", "real,", "engineer."]);

/** Pinned manifesto: each word ink-fills as you scroll through it. */
export function Statement() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const words = section.querySelectorAll<HTMLElement>(".st-w");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      words.forEach((w) => w.classList.add("on"));
      return;
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=130%",
        pin: ".st-pin",
        scrub: true,
        onUpdate: (self) => {
          const lit = Math.round(self.progress * words.length * 1.08);
          words.forEach((w, i) => w.classList.toggle("on", i < lit));
        },
      });
      gsap.fromTo(".st-orb", { scale: 0.4, opacity: 0 }, { scale: 1.2, opacity: 1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } });
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="st theme-charcoal" aria-label="Our approach">
      <div className="st-pin">
        <span className="st-orb" aria-hidden="true" />
        <p className="ttf-eyebrow">Our approach</p>
        <p className="st-text">
          {TEXT.split(" ").map((word, i) => (
            <span key={i} className={HIGHLIGHT.has(word) ? "st-w st-w--hl" : "st-w"}>{word} </span>
          ))}
        </p>
      </div>
    </section>
  );
}
