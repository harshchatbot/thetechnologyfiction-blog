"use client";

import { useEffect } from "react";

/**
 * Motion for the /harsh-nirwan profile page, with no animation library:
 * a "data constellation" canvas behind the hero (nodes link up near the cursor),
 * pointer parallax on the portrait orbit, count-up stats, tilt on cards and
 * the infographic fan opening as it scrolls into view.
 */
export function AboutMotion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: Array<() => void> = [];
    document.documentElement.classList.add("me-ready");

    // Count-up stats
    const counters = Array.from(document.querySelectorAll<HTMLElement>("[data-count]"));
    if (!reduce) {
      counters.forEach((el) => {
        const target = Number(el.dataset.count || 0);
        const start = performance.now() + 700;
        const dur = 1400;
        el.textContent = "0";
        const tick = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - start) / dur));
          el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))).toLocaleString("en-IN");
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }

    // In-view classes for the fan
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("is-open")),
      { threshold: 0.25 }
    );
    document.querySelectorAll("[data-me-fan]").forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());

    if (reduce) return () => cleanups.forEach((c) => c());

    // Pointer parallax on the hero orbit
    const hero = document.querySelector<HTMLElement>("[data-me-hero]");
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (hero && fine) {
      const onMove = (e: PointerEvent) => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        hero.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      };
      hero.addEventListener("pointermove", onMove);
      cleanups.push(() => hero.removeEventListener("pointermove", onMove));
    }

    // Tilt cards
    if (fine) {
      document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((card) => {
        const move = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--rx", `${(((e.clientY - r.top) / r.height) - 0.5) * -8}deg`);
          card.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) - 0.5) * 10}deg`);
          card.style.setProperty("--gx", `${((e.clientX - r.left) / r.width) * 100}%`);
          card.style.setProperty("--gy", `${((e.clientY - r.top) / r.height) * 100}%`);
        };
        const leave = () => {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        };
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", leave);
        });
      });
    }

    // Data constellation canvas
    const canvas = document.querySelector<HTMLCanvasElement>("[data-me-sky]");
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx && hero) {
      let w = 0, h = 0, raf = 0, visible = true;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const mouse = { x: -9999, y: -9999 };
      type Node = { x: number; y: number; vx: number; vy: number; r: number; hue: number };
      let nodes: Node[] = [];
      const resize = () => {
        w = hero.clientWidth; h = hero.clientHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.round(Math.min(110, (w * h) / 14000));
        nodes = Array.from({ length: count }, () => ({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() * 1.6 + 0.4, hue: Math.random()
        }));
      };
      const draw = () => {
        ctx.clearRect(0, 0, w, h);
        for (const n of nodes) {
          n.x += n.vx; n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            const near = dm < 180 ? 1 - dm / 180 : 0;
            const max = 90 + near * 80;
            if (d < max) {
              ctx.strokeStyle = `rgba(242,143,165,${(1 - d / max) * (0.08 + near * 0.35)})`;
              ctx.lineWidth = 0.7;
              ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            }
          }
          ctx.fillStyle = a.hue > 0.82 ? "rgba(243,184,72,.9)" : a.hue > 0.6 ? "rgba(242,143,165,.85)" : "rgba(255,244,240,.7)";
          ctx.beginPath(); ctx.arc(a.x, a.y, a.r + (dm < 140 ? 0.8 : 0), 0, Math.PI * 2); ctx.fill();
        }
        if (visible) raf = requestAnimationFrame(draw);
      };
      const onMove = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      };
      const onLeave = () => { mouse.x = mouse.y = -9999; };
      const vis = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible) raf = requestAnimationFrame(draw);
      });
      resize();
      vis.observe(hero);
      window.addEventListener("resize", resize);
      hero.addEventListener("pointermove", onMove);
      hero.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        vis.disconnect();
        window.removeEventListener("resize", resize);
        hero.removeEventListener("pointermove", onMove);
        hero.removeEventListener("pointerleave", onLeave);
      });
    }

    return () => cleanups.forEach((c) => c());
  }, []);

  return null;
}
