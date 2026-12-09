"use client";

import { useEffect } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>/{}[]";

/** Text decodes from random glyphs into the real text. The real text is in the HTML for SEO. */
function scramble(el: HTMLElement, duration: number) {
  const final = el.dataset.final ?? el.textContent ?? "";
  el.dataset.final = final;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const settled = Math.floor(final.length * t);
    let out = "";
    for (let i = 0; i < final.length; i++) {
      const ch = final[i];
      out += i < settled || ch === " " || ch === "/" ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = t < 1 ? out : final;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * Motion for the /harsh-nirwan profile page (no animation library):
 * scroll progress, cursor spotlight, 3D data sphere, scramble text, role typer,
 * terminal typing, scroll-lit quote, timeline fill, tilt, magnetic buttons,
 * count-up stats and the infographic fan.
 */
export function AboutMotion() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const cleanups: Array<() => void> = [];
    const on = (t: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => {
      t.addEventListener(type, fn, opts);
      cleanups.push(() => t.removeEventListener(type, fn, opts));
    };

    if (reduce) {
      document.querySelectorAll("[data-nx-fan]").forEach((el) => el.classList.add("is-open"));
      document.querySelectorAll("[data-nx-words] span").forEach((s) => s.classList.add("on"));
      return;
    }
    root.classList.add("nx-ready");
    cleanups.push(() => root.classList.remove("nx-ready"));

    function typeOut(el: HTMLElement) {
      const text = el.dataset.final ?? el.textContent ?? "";
      el.dataset.final = text;
      el.style.minHeight = `${el.offsetHeight}px`;
      let i = 0;
      el.textContent = "";
      const id = window.setInterval(() => {
        i = Math.min(text.length, i + 3);
        el.textContent = text.slice(0, i);
        if (i >= text.length) window.clearInterval(id);
      }, 12);
      cleanups.push(() => window.clearInterval(id));
    }

    // Reveal + one-shot effects when elements enter the viewport
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          el.classList.add("is-in", "is-open");
          if (el.hasAttribute("data-scramble")) scramble(el, el.hasAttribute("data-scramble-slow") ? 1100 : 700);
          if (el.hasAttribute("data-nx-type")) typeOut(el);
          io.unobserve(el);
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    document.querySelectorAll("[data-nx-reveal],[data-nx-fan],[data-scramble],[data-nx-type]").forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());

    // Glitch NIRWAN once after the entrance
    const glitch = document.querySelector<HTMLElement>(".nx-name__b");
    const gt = window.setTimeout(() => glitch?.classList.add("is-glitch"), 1500);
    const gt2 = window.setTimeout(() => glitch?.classList.remove("is-glitch"), 2300);
    cleanups.push(() => { window.clearTimeout(gt); window.clearTimeout(gt2); });

    // Role typer
    const typer = document.querySelector<HTMLElement>("[data-nx-typer]");
    if (typer) {
      const words = (typer.dataset.words || "").split("|");
      let w = 0, c = words[0].length, deleting = true, timer = 0;
      const tick = () => {
        if (deleting) {
          c--;
          typer.textContent = words[w].slice(0, Math.max(0, c));
          if (c <= 0) { deleting = false; w = (w + 1) % words.length; }
          timer = window.setTimeout(tick, 32);
        } else {
          c++;
          typer.textContent = words[w].slice(0, c);
          if (c >= words[w].length) { deleting = true; timer = window.setTimeout(tick, 1900); return; }
          timer = window.setTimeout(tick, 65);
        }
      };
      timer = window.setTimeout(tick, 2600);
      cleanups.push(() => window.clearTimeout(timer));
    }

    // Count-up
    document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      const target = Number(el.dataset.count || 0);
      const start = performance.now() + 900;
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / 1600));
        el.textContent = Math.round(target * (1 - Math.pow(1 - t, 4))).toLocaleString("en-IN");
        if (t < 1) requestAnimationFrame(step);
      };
      el.textContent = "0";
      requestAnimationFrame(step);
    });

    // Scroll-linked: progress bar, quote words, timeline fill
    const bar = document.querySelector<HTMLElement>("[data-nx-progress]");
    const words = Array.from(document.querySelectorAll<HTMLElement>("[data-nx-words] span"));
    const quote = document.querySelector<HTMLElement>("[data-nx-words]");
    const timeline = document.querySelector<HTMLElement>("[data-nx-timeline]");
    const fill = document.querySelector<HTMLElement>("[data-nx-timeline-fill]");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const vh = window.innerHeight;
        const max = document.documentElement.scrollHeight - vh;
        if (bar) bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
        if (quote) {
          const r = quote.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
          const lit = Math.round(p * words.length);
          words.forEach((w, i) => w.classList.toggle("on", i < lit));
        }
        if (timeline && fill) {
          const r = timeline.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, (vh * 0.7 - r.top) / r.height));
          fill.style.setProperty("--fill", p.toFixed(3));
        }
      });
    };
    onScroll();
    on(window, "scroll", onScroll, { passive: true });
    on(window, "resize", onScroll);

    const hero = document.querySelector<HTMLElement>("[data-nx-hero]");
    if (fine) {
      // Cursor spotlight + hero parallax
      const spot = document.querySelector<HTMLElement>("[data-nx-spot]");
      on(window, "pointermove", ((e: PointerEvent) => {
        if (spot) spot.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
        if (hero) {
          const r = hero.getBoundingClientRect();
          if (e.clientY < r.bottom) {
            hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
            hero.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
          }
        }
      }) as EventListener, { passive: true });

      // Tilt + spotlight inside cards
      document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((card) => {
        on(card, "pointermove", ((e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          card.style.setProperty("--rx", `${(y - 0.5) * -8}deg`);
          card.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
          card.style.setProperty("--gx", `${x * 100}%`);
          card.style.setProperty("--gy", `${y * 100}%`);
        }) as EventListener);
        on(card, "pointerleave", () => {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        });
      });

      // Magnetic buttons
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((btn) => {
        on(btn, "pointermove", ((e: PointerEvent) => {
          const r = btn.getBoundingClientRect();
          btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
        }) as EventListener);
        on(btn, "pointerleave", () => { btn.style.transform = ""; });
      });
    }

    // 3D data sphere (fibonacci points, rotating, tilted by the cursor)
    const canvas = document.querySelector<HTMLCanvasElement>("[data-nx-sphere]");
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx && hero) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let w = 0, h = 0, raf = 0, visible = true, rotY = 0, tiltX = 0.35, targetTilt = 0.35, extraY = 0;
      const N = window.innerWidth < 700 ? 240 : 480;
      const pts = Array.from({ length: N }, (_, i) => {
        const y = 1 - (i / (N - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const th = Math.PI * (3 - Math.sqrt(5)) * i;
        return { x: Math.cos(th) * r, y, z: Math.sin(th) * r };
      });
      const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + 0.3, t: Math.random() * 6 }));
      const resize = () => {
        w = hero.clientWidth; h = hero.clientHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      const draw = (now: number) => {
        ctx.clearRect(0, 0, w, h);
        for (const s of stars) {
          ctx.fillStyle = `rgba(200,230,255,${0.25 + Math.sin(now / 900 + s.t) * 0.2})`;
          ctx.fillRect(s.x * w, s.y * h, s.r, s.r);
        }
        rotY += 0.0022; tiltX += (targetTilt - tiltX) * 0.05;
        const wide = w >= 1000;
        const cx = wide ? w * 0.72 : w * 0.5, cy = wide ? h * 0.5 : h * 0.24;
        const R = wide ? Math.min(w, h) * 0.46 : Math.min(w * 0.62, 330);
        const a = rotY + extraY;
        const cyR = Math.cos(a), syR = Math.sin(a), cx2 = Math.cos(tiltX), sx2 = Math.sin(tiltX);
        const proj = pts.map((p) => {
          const x = p.x * cyR - p.z * syR;
          const z = p.x * syR + p.z * cyR;
          const y = p.y * cx2 - z * sx2;
          const z2 = p.y * sx2 + z * cx2;
          const s = 1 / (1.9 - z2 * 0.6);
          return { x: cx + x * R * s, y: cy + y * R * s, z: z2 };
        });
        ctx.lineWidth = 0.6;
        const lim = R * 0.16;
        for (let i = 0; i < proj.length; i += 2) {
          const p = proj[i];
          if (p.z < -0.1) continue;
          for (let j = i + 1; j < Math.min(proj.length, i + 26); j++) {
            const q = proj[j];
            const d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < lim) {
              ctx.strokeStyle = `rgba(56,225,255,${(1 - d / lim) * 0.22 * (p.z + 0.4)})`;
              ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            }
          }
        }
        for (const p of proj) {
          const depth = (p.z + 1) / 2;
          ctx.fillStyle = depth > 0.55 ? `rgba(56,225,255,${0.25 + depth * 0.65})` : `rgba(139,92,255,${0.12 + depth * 0.5})`;
          const r = 0.6 + depth * 1.5;
          ctx.fillRect(p.x - r / 2, p.y - r / 2, r, r);
        }
        if (visible) raf = requestAnimationFrame(draw);
      };
      const vis = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible) raf = requestAnimationFrame(draw);
      });
      resize();
      vis.observe(hero);
      on(window, "resize", resize);
      if (fine) {
        on(hero, "pointermove", ((e: PointerEvent) => {
          const r = hero.getBoundingClientRect();
          targetTilt = 0.35 + ((e.clientY - r.top) / r.height - 0.5) * 0.6;
          extraY += ((e.clientX - r.left) / r.width - 0.5) * 0.004;
        }) as EventListener);
      }
      cleanups.push(() => { cancelAnimationFrame(raf); vis.disconnect(); });
    }

    return () => cleanups.forEach((c) => c());
  }, []);

  return null;
}
