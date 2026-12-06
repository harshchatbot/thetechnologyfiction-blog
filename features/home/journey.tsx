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

type Sample = { x: number; y: number; len: number };

export function Journey() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const roadRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    const track = trackRef.current;
    const svg = roadRef.current;
    if (!section || !card || !track || !svg) return;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const base = svg.querySelector<SVGPathElement>(".jr-road__base")!;
      const lane = svg.querySelector<SVGPathElement>(".jr-road__lane")!;
      const lit = svg.querySelector<SVGPathElement>(".jr-road__lit")!;
      const traveller = track.querySelector<HTMLElement>(".jr-traveller")!;
      const stops = Array.from(track.querySelectorAll<HTMLElement>(".jr-stop"));
      let samples: Sample[] = [];
      let total = 1;
      let stopLens: number[] = [];

      // Lay a winding road through the panels, one bend per step.
      const buildRoad = () => {
        const w = track.scrollWidth;
        const h = card.clientHeight;
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        svg.style.width = `${w}px`;
        const baseY = h * 0.8;
        const amp = h * 0.075;
        const intro = track.querySelector<HTMLElement>(".jr-intro")!;
        const panels = Array.from(track.querySelectorAll<HTMLElement>(".jr-panel"));
        const pts = [{ x: intro.offsetWidth * 0.35, y: baseY }];
        panels.forEach((p, i) => pts.push({ x: p.offsetLeft + p.offsetWidth * 0.32, y: baseY + (i % 2 ? -amp : amp) }));
        pts.push({ x: w - 40, y: baseY });
        let d = `M${pts[0].x},${pts[0].y}`;
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i], mx = (a.x + b.x) / 2;
          d += ` C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`;
        }
        [base, lane, lit].forEach((el) => el.setAttribute("d", d));
        total = lit.getTotalLength();
        lit.style.strokeDasharray = `${total}`;
        samples = [];
        for (let i = 0; i <= 500; i++) {
          const len = (total * i) / 500;
          const pt = lit.getPointAtLength(len);
          samples.push({ x: pt.x, y: pt.y, len });
        }
        stopLens = pts.slice(1, -1).map((pt, i) => {
          const s = samples.reduce((best, c) => (Math.abs(c.x - pt.x) < Math.abs(best.x - pt.x) ? c : best));
          stops[i].style.transform = `translate(${s.x}px, ${s.y}px)`;
          return s.len;
        });
      };

      const at = (x: number) => {
        let lo = 0, hi = samples.length - 1;
        if (x <= samples[0].x) return samples[0];
        if (x >= samples[hi].x) return samples[hi];
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (samples[mid].x < x) lo = mid; else hi = mid;
        }
        return samples[hi];
      };

      const distance = () => track.scrollWidth - card.clientWidth;
      const tilt = gsap.quickTo(card, "rotateY", { duration: 0.6, ease: "power3.out" });

      const update = (progress: number, velocity = 0) => {
        if (!samples.length) return;
        barRef.current && (barRef.current.style.transform = `scaleX(${progress})`);
        // The traveller sits a little left of centre, then drives on to the finish as the road runs out.
        const x = progress * distance() + card.clientWidth * (0.42 + progress * 0.5);
        const s = at(x);
        const prev = at(x - 6);
        const angle = (Math.atan2(s.y - prev.y, s.x - prev.x) * 180) / Math.PI;
        traveller.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${angle}deg)`;
        lit.style.strokeDashoffset = `${total - s.len}`;
        stops.forEach((st, i) => st.classList.toggle("on", s.len >= stopLens[i] - 2));
        tilt(gsap.utils.clamp(-7, 7, -velocity / 400));
        traveller.classList.toggle("fast", Math.abs(velocity) > 600);
      };

      buildRoad();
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
          onRefresh: (self) => { buildRoad(); update(self.progress); },
          onUpdate: (self) => update(self.progress, self.getVelocity()),
          onLeave: () => tilt(0),
          onLeaveBack: () => tilt(0),
        },
      });
      update(0);

      // The card floats up out of the galaxy before it pins.
      gsap.fromTo(card, { y: 120, scale: 0.9, rotateX: 10, opacity: 0.4, transformPerspective: 1400, transformOrigin: "50% 0%" },
        { y: 0, scale: 1, rotateX: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top top", scrub: true } });

      // Each panel's number drifts against the scroll for depth.
      gsap.utils.toArray<HTMLElement>(".jr-num").forEach((num) => {
        gsap.fromTo(num, { xPercent: 30 }, { xPercent: -30, ease: "none", scrollTrigger: { trigger: num.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
      // Step text slides in as it reaches the traveller.
      gsap.utils.toArray<HTMLElement>(".jr-body").forEach((body) => {
        gsap.fromTo(body, { x: 80, opacity: 0.15 }, { x: 0, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: body.parentElement, containerAnimation: tween, start: "left 85%", end: "left 40%", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} className="jr theme-charcoal" aria-labelledby="jr-title">
      <div ref={cardRef} className="jr-card">
        <span className="jr-progress" aria-hidden="true"><span ref={barRef} /></span>
        <div ref={trackRef} className="jr-track">
          <svg ref={roadRef} className="jr-road" aria-hidden="true" preserveAspectRatio="none">
            <defs>
              <linearGradient id="jr-lit" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#f28fa5" />
                <stop offset="1" stopColor="#f3b848" />
              </linearGradient>
            </defs>
            <path className="jr-road__base" />
            <path className="jr-road__lane" />
            <path className="jr-road__lit" stroke="url(#jr-lit)" />
          </svg>
          {STEPS.map((step) => (
            <span key={step.title} className="jr-stop" aria-hidden="true"><i /></span>
          ))}
          <span className="jr-traveller" aria-hidden="true"><i /></span>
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
      </div>
    </section>
  );
}
