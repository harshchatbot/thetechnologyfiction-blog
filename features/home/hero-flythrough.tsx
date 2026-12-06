"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { openFi } from "@/components/fi/fi-events";
import { FiAvatar } from "@/components/fi/fi-avatar";

gsap.registerPlugin(ScrollTrigger);

type Item =
  | { kind: "chip"; label: string; x: number; y: number; z: number }
  | { kind: "card"; variant: "code" | "cert" | "progress" | "deploy"; x: number; y: number; z: number };

// World coordinates in px around the viewport centre; z is depth (negative = far away).
const ITEMS: Item[] = [
  { kind: "chip", label: "Apex", x: -560, y: -230, z: -250 },
  { kind: "chip", label: "Flow", x: 590, y: -150, z: -520 },
  { kind: "card", variant: "code", x: -470, y: 170, z: -760 },
  { kind: "chip", label: "LWC", x: 520, y: 250, z: -980 },
  { kind: "card", variant: "cert", x: 470, y: -270, z: -1260 },
  { kind: "chip", label: "Data model", x: -320, y: -330, z: -1500 },
  { kind: "card", variant: "progress", x: -520, y: -60, z: -1800 },
  { kind: "chip", label: "Agentforce", x: 620, y: 60, z: -2050 },
  { kind: "chip", label: "Security", x: -600, y: 260, z: -2300 },
  { kind: "card", variant: "deploy", x: 420, y: 230, z: -2550 },
  { kind: "chip", label: "Interview ready", x: -260, y: -300, z: -2800 },
];

const CAPTIONS = [
  { text: "Learn the platform.", from: 0.18, to: 0.38 },
  { text: "Build something real.", from: 0.41, to: 0.61 },
  { text: "Walk in ready.", from: 0.64, to: 0.84 },
];

const QUESTIONS = [
  "Admin or Developer first?",
  "I'm a fresher. Where do I start?",
  "How does coaching work?",
  "Can I switch to Salesforce from testing?",
];

const LOGO_Z = -3400;
const CAMERA_TRAVEL = 3550;

function Card({ variant }: { variant: "code" | "cert" | "progress" | "deploy" }) {
  if (variant === "code") {
    return (
      <div className="hx-card hx-card--code">
        <span className="hx-card__dots"><i /><i /><i /></span>
        <pre>
          <span className="t-k">trigger</span> LeadRouter <span className="t-k">on</span> Lead{"\n"}
          {"  "}(<span className="t-k">before insert</span>) {"{"}{"\n"}
          {"  "}LeadService.<span className="t-f">assign</span>(Trigger.new);{"\n"}
          {"}"}
        </pre>
      </div>
    );
  }
  if (variant === "cert") {
    return (
      <div className="hx-card hx-card--cert">
        <span className="hx-card__badge">✓</span>
        <span><b>Admin certified</b><small>Step 2 complete</small></span>
      </div>
    );
  }
  if (variant === "progress") {
    return (
      <div className="hx-card hx-card--progress">
        <small>Roadmap · step 4 of 6</small>
        <b>Apex + LWC</b>
        <span className="hx-bar"><i style={{ width: "66%" }} /></span>
      </div>
    );
  }
  return (
    <div className="hx-card hx-card--deploy">
      <span className="hx-live" /> <b>Portfolio project</b>
      <small>Deployed · 92% test coverage</small>
    </div>
  );
}

export function HeroFlythrough() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const capRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const logoRef = useRef<HTMLDivElement>(null);
  const [question, setQuestion] = useState(0);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setQuestion((q) => (q + 1) % QUESTIONS.length), 3200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const world = worldRef.current;
    if (!section || !canvas || !world) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) return;

    const state = { p: 0, v: 0, mx: 0, my: 0, rx: 0, ry: 0, visible: true };
    let width = 0;
    let height = 0;
    let scale = 1;
    let raf = 0;

    // Starfield: points in a unit cube flying toward the camera.
    const count = window.innerWidth < 700 ? 280 : 650;
    const stars = Array.from({ length: count }, () => ({
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      z: Math.random(),
      gold: Math.random() < 0.09,
      pz: 0,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      scale = Math.min(1, Math.max(0.42, width / 1400));
    };
    resize();
    window.addEventListener("resize", resize);

    const applyScroll = () => {
      const p = state.p;
      const cam = p * CAMERA_TRAVEL;
      // Start with the scene parked to the right of the headline, then glide to centre as we dolly in.
      const park = width >= 900 ? (1 - Math.min(1, p / 0.16)) * width * 0.3 : 0;
      world.style.transform = `translateX(${park}px) translateZ(${cam}px) rotateX(${state.rx}deg) rotateY(${state.ry}deg)`;
      const calm = width < 900 ? 0.35 + Math.min(1, p / 0.16) * 0.65 : 1;

      itemRefs.current.forEach((el, i) => {
        if (!el) return;
        const ez = ITEMS[i].z + cam;
        const near = ez > 380 ? Math.max(0, 1 - (ez - 380) / 320) : 1;
        const far = ez < -1100 ? Math.max(0, 1 - (-1100 - ez) / 1100) : 1;
        // Keep the headline side clear until the dolly starts.
        const clear = ITEMS[i].x < 0 ? Math.min(1, 0.12 + p / 0.14) : 1;
        el.style.opacity = String(Math.min(near, far) * calm * clear);
        el.style.visibility = ez > 720 ? "hidden" : "visible";
      });

      if (logoRef.current) {
        const ez = LOGO_Z + cam;
        logoRef.current.style.opacity = String(Math.min(1, 0.35 + p * 1.4));
        logoRef.current.style.filter = `drop-shadow(0 ${20 + p * 40}px ${40 + p * 60}px rgba(34,37,42,${0.18 + p * 0.2}))`;
        logoRef.current.dataset.near = ez > -200 ? "1" : "0";
      }

      if (copyRef.current) {
        const t = Math.min(1, p / 0.16);
        copyRef.current.style.opacity = String(1 - t);
        copyRef.current.style.transform = `translateY(${-t * 60}px) scale(${1 + t * 0.35})`;
        copyRef.current.style.pointerEvents = t > 0.5 ? "none" : "auto";
      }
      if (hintRef.current) hintRef.current.style.opacity = String(Math.max(0, 1 - p * 12));

      capRefs.current.forEach((el, i) => {
        if (!el) return;
        const { from, to } = CAPTIONS[i];
        const t = (p - from) / (to - from);
        if (t <= 0 || t >= 1) {
          el.style.opacity = "0";
          return;
        }
        el.style.opacity = String(Math.sin(Math.PI * t));
        el.style.transform = `translate(-50%,-50%) scale(${0.7 + t * 0.9})`;
        el.style.letterSpacing = `${-0.02 + t * 0.03}em`;
      });

      if (portalRef.current) {
        const t = Math.max(0, (p - 0.84) / 0.16);
        const eased = t * t * (3 - 2 * t);
        portalRef.current.style.transform = `translate(-50%,-50%) scale(${eased * 1.02})`;
        portalRef.current.style.opacity = t > 0 ? "1" : "0";
      }
    };

    const frame = () => {
      raf = window.requestAnimationFrame(frame);
      if (!state.visible) return;
      // Ease mouse parallax.
      state.rx += (state.my * -5 - state.rx) * 0.06;
      state.ry += (state.mx * 7 - state.ry) * 0.06;
      state.v *= 0.92;
      applyScroll();

      const speed = 0.0016 + state.p * 0.018 + Math.min(0.04, Math.abs(state.v) * 0.012);
      const cx = width / 2 + state.ry * -6;
      const cy = height / 2 + state.rx * 6;
      const fov = Math.max(width, height) * 0.55;
      const streak = speed > 0.006;
      ctx2d.fillStyle = streak ? "rgba(243,240,234,0.34)" : "rgba(243,240,234,1)";
      ctx2d.fillRect(0, 0, width, height);
      for (const s of stars) {
        s.pz = s.z;
        s.z -= speed;
        if (s.z <= 0.02) {
          s.x = Math.random() * 2 - 1;
          s.y = Math.random() * 2 - 1;
          s.z = 1;
          s.pz = 1;
        }
        const sx = cx + (s.x / s.z) * fov * 0.5;
        const sy = cy + (s.y / s.z) * fov * 0.5;
        if (sx < -50 || sx > width + 50 || sy < -50 || sy > height + 50) continue;
        const alpha = Math.min(1, (1 - s.z) * 1.4);
        const size = (1 - s.z) * (s.gold ? 2.4 : 1.6);
        ctx2d.strokeStyle = ctx2d.fillStyle = s.gold ? `rgba(178,134,47,${alpha * 0.9})` : `rgba(34,37,42,${alpha * 0.55})`;
        if (streak) {
          const px = cx + (s.x / s.pz) * fov * 0.5;
          const py = cy + (s.y / s.pz) * fov * 0.5;
          ctx2d.lineWidth = size;
          ctx2d.beginPath();
          ctx2d.moveTo(px, py);
          ctx2d.lineTo(sx, sy);
          ctx2d.stroke();
        } else {
          ctx2d.beginPath();
          ctx2d.arc(sx, sy, size, 0, Math.PI * 2);
          ctx2d.fill();
        }
      }
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      state.mx = event.clientX / window.innerWidth - 0.5;
      state.my = event.clientY / window.innerHeight - 0.5;
    };

    const observer = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
    });
    observer.observe(section);

    // Layout world items once; scale the spread down on small screens.
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      const item = ITEMS[i];
      el.style.transform = `translate(-50%,-50%) translate3d(${item.x * scale}px, ${item.y * scale}px, ${item.z}px)`;
    });

    const gctx = gsap.context(() => {
      gsap.fromTo(".hx-word > span", { yPercent: 120 }, { yPercent: 0, duration: 1.25, ease: "expo.out", stagger: 0.07, delay: 0.1 });
      gsap.fromTo(".hx-fade", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.12, delay: 0.55 });
      gsap.fromTo(world, { opacity: 0 }, { opacity: 1, duration: 2, ease: "power2.out", delay: 0.2 });
      if (!reduce) {
        ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            state.p = self.progress;
            state.v = self.getVelocity() / 1000;
          },
        });
      }
    }, section);

    if (!reduce) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      raf = window.requestAnimationFrame(frame);
    } else {
      state.p = 0;
      frame();
      window.cancelAnimationFrame(raf);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      observer.disconnect();
      gctx.revert();
    };
  }, []);

  function ask(event: React.FormEvent) {
    event.preventDefault();
    openFi(draft.trim() || QUESTIONS[question]);
    setDraft("");
  }

  return (
    <section ref={sectionRef} className="hx" aria-labelledby="hx-title">
      <div className="hx-sticky">
        <canvas ref={canvasRef} className="hx-stars" aria-hidden="true" />
        <div className="hx-nebula" aria-hidden="true" />

        <div className="hx-stage" aria-hidden="true">
          <div ref={worldRef} className="hx-world">
            <div ref={logoRef} className="hx-logo" style={{ transform: `translate(-50%,-50%) translateZ(${LOGO_Z}px)` }}>
              <Image src="/brand/ttf-logo-512.png" alt="" width={512} height={512} priority />
            </div>
            {ITEMS.map((item, i) => (
              <div key={i} ref={(el) => { itemRefs.current[i] = el; }} className="hx-item">
                {item.kind === "chip" ? <span className="hx-chip">{item.label}</span> : <Card variant={item.variant} />}
              </div>
            ))}
          </div>
        </div>

        {CAPTIONS.map((cap, i) => (
          <p key={cap.text} ref={(el) => { capRefs.current[i] = el; }} className="hx-caption" aria-hidden="true">
            {cap.text}
          </p>
        ))}

        <div ref={copyRef} className="hx-copy">
          <p className="ttf-eyebrow hx-fade">The Technology Fiction · Salesforce careers</p>
          <h1 id="hx-title" className="hx-title">
            <span className="hx-word"><span>Your</span></span> <span className="hx-word"><span>first</span></span>{" "}
            <span className="hx-word"><span><em>Salesforce</em></span></span>{" "}
            <span className="hx-word"><span>job,</span></span>
            <br />
            <span className="hx-word"><span>in</span></span> <span className="hx-word"><span>six</span></span>{" "}
            <span className="hx-word"><span>clear</span></span> <span className="hx-word"><span>steps.</span></span>
          </h1>
          <p className="hx-sub hx-fade">
            Practical roadmaps, honest interview prep and real project guidance from a Salesforce Tech Lead with 14 years in IT. Built for freshers and career switchers.
          </p>
          <div className="hx-actions hx-fade">
            <Link href="/roadmap" className="btn btn--ink">Start the free roadmap</Link>
            <Link href="/salesforce-coaching" className="btn btn--ghost">Explore coaching</Link>
          </div>
          <form className="hx-ask hx-fade" onSubmit={ask}>
            <FiAvatar className="fi-av--sm" />
            <label htmlFor="hx-ask-input" className="sr-only">Ask Fi, our Salesforce career guide</label>
            <input
              id="hx-ask-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Ask Fi: ${QUESTIONS[question]}`}
              autoComplete="off"
            />
            <button type="submit" aria-label="Ask Fi">↗</button>
          </form>
        </div>

        <div ref={hintRef} className="hx-hint" aria-hidden="true">
          <span>Scroll to fly in</span>
          <i />
        </div>

        <div ref={portalRef} className="hx-portal" aria-hidden="true" />
      </div>
    </section>
  );
}
