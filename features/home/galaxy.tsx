"use client";

import { useEffect, useRef } from "react";

/**
 * Fixed galaxy backdrop for the homepage: parallax starfield, a tilted solar
 * system orbiting a warm sun, a cursor-following constellation web and the odd
 * shooting star. One canvas, paused when the tab is hidden or the page is
 * scrolled past the homepage. Reduced motion draws a single still frame.
 */

type Planet = {
  a: number; // orbit radius, as a fraction of the system radius
  r: number; // planet radius, fraction of system radius
  speed: number;
  phase: number;
  light: string;
  dark: string;
  ring?: boolean;
  moon?: boolean;
  bands?: boolean;
  label?: string;
};

const PLANETS: Planet[] = [
  { a: 0.15, r: 0.011, speed: 1.6, phase: 1.0, light: "#e7d6c6", dark: "#6f5e53" },
  { a: 0.23, r: 0.017, speed: 1.18, phase: 4.1, light: "#ffe2b3", dark: "#a8702f" },
  { a: 0.32, r: 0.02, speed: 1.0, phase: 2.2, light: "#8fd6ff", dark: "#1d4c93", moon: true, label: "you are here" },
  { a: 0.41, r: 0.015, speed: 0.8, phase: 5.3, light: "#ffa585", dark: "#93351f" },
  { a: 0.57, r: 0.04, speed: 0.44, phase: 0.5, light: "#f6d8b8", dark: "#94603d", bands: true },
  { a: 0.76, r: 0.032, speed: 0.32, phase: 3.5, light: "#f8e6bd", dark: "#9f824c", ring: true },
];

type Star = { x: number; y: number; z: number; r: number; tw: number; ph: number; warm: boolean };
type Dot = { x: number; y: number; vx: number; vy: number };

export function Galaxy() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;

    let W = 0, H = 0, mobile = false, raf = 0, running = false;
    let stars: Star[] = [];
    let dots: Dot[] = [];
    // Pointer, smoothed; px/py are pixels for the web, mx/my are -0.5..0.5 for parallax.
    const m = { px: -999, py: -999, mx: 0, my: 0, tx: 0, ty: 0 };
    let shoot: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let nextShoot = performance.now() + 4000;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      mobile = W < 760;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(mobile ? 160 : 420, Math.round((W * H) / 3200));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        z: 1 + Math.floor(Math.random() * 3),
        r: Math.random() * 1.1 + 0.3,
        tw: 0.6 + Math.random() * 1.8,
        ph: Math.random() * 6.28,
        warm: Math.random() < 0.18,
      }));
      const d = mobile ? 26 : 62;
      dots = Array.from({ length: d }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
      }));
    };

    const drawStars = (t: number, sy: number) => {
      for (const s of stars) {
        const y = (((s.y - sy * 0.04 * s.z) % H) + H) % H;
        const x = s.x - m.mx * s.z * 10;
        const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.tw + s.ph));
        ctx.fillStyle = s.warm ? `rgba(255,214,170,${a})` : `rgba(240,234,255,${a * 0.9})`;
        const r = s.r * (0.7 + s.z * 0.25);
        ctx.fillRect(x, y, r, r);
      }
    };

    const planetBody = (x: number, y: number, r: number, p: Planet, sunX: number, sunY: number) => {
      const ang = Math.atan2(sunY - y, sunX - x);
      const hx = x + Math.cos(ang) * r * 0.45;
      const hy = y + Math.sin(ang) * r * 0.45;
      const g = ctx.createRadialGradient(hx, hy, r * 0.1, x, y, r * 1.05);
      g.addColorStop(0, p.light);
      g.addColorStop(0.75, p.dark);
      g.addColorStop(1, "rgba(10,6,24,1)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (p.bands) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = "rgba(120,62,30,.28)";
        for (let i = -2; i <= 2; i++) ctx.fillRect(x - r, y + i * r * 0.36 - r * 0.07, r * 2, r * 0.13);
        ctx.restore();
      }
      if (p.light === "#8fd6ff") {
        // Earth: a soft atmosphere
        ctx.strokeStyle = "rgba(143,214,255,.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, r + 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const ring = (x: number, y: number, r: number, tilt: number, front: boolean) => {
      ctx.strokeStyle = "rgba(240,214,160,.6)";
      ctx.lineWidth = Math.max(1.5, r * 0.18);
      ctx.beginPath();
      ctx.ellipse(x, y, r * 2.1, r * 2.1 * tilt * 1.1, -0.2, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
      ctx.stroke();
    };

    const drawSystem = (t: number, sy: number) => {
      const s = Math.min(sy / H, 1.4);
      const R = (mobile ? W * 0.95 : Math.min(W * 0.6, H * 1.05)) * (1 + s * 0.35);
      const cx = (mobile ? W * 0.5 : W * 0.7) - m.mx * 30;
      const cy = (mobile ? H * 0.74 : H * 0.52) - m.my * 20 - Math.min(sy, H) * 0.18;
      const tilt = 0.3 + m.my * 0.08;
      const base = 1 - Math.min(s, 1) * 0.68;
      ctx.globalAlpha = base;

      // orbits
      ctx.lineWidth = 1;
      for (const p of PLANETS) {
        ctx.strokeStyle = "rgba(255,226,236,.09)";
        ctx.beginPath();
        ctx.ellipse(cx, cy, p.a * R, p.a * R * tilt, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const placed = PLANETS.map((p) => {
        const th = p.phase + t * p.speed * 0.07;
        const depth = Math.sin(th);
        return { p, th, depth, x: cx + Math.cos(th) * p.a * R, y: cy + depth * p.a * R * tilt, r: p.r * R * (0.86 + 0.14 * depth) };
      });

      const drawPlanet = (q: (typeof placed)[number]) => {
        // Keep the headline side clear: planets passing behind the copy dim out.
        ctx.globalAlpha = mobile ? base : base * Math.max(0.18, Math.min(1, (q.x - W * 0.3) / (W * 0.2)));
        if (q.p.ring) ring(q.x, q.y, q.r, tilt, false);
        planetBody(q.x, q.y, q.r, q.p, cx, cy);
        if (q.p.ring) ring(q.x, q.y, q.r, tilt, true);
        if (q.p.moon) {
          const mth = t * 0.9;
          const mx = q.x + Math.cos(mth) * q.r * 2.4;
          const my = q.y + Math.sin(mth) * q.r * 2.4 * 0.5;
          ctx.fillStyle = "#d9d4e4";
          ctx.beginPath();
          ctx.arc(mx, my, Math.max(1.2, q.r * 0.27), 0, Math.PI * 2);
          ctx.fill();
        }
        if (q.p.label && !mobile) {
          ctx.strokeStyle = "rgba(255,255,255,.35)";
          ctx.beginPath();
          ctx.moveTo(q.x + q.r + 4, q.y - q.r - 4);
          ctx.lineTo(q.x + q.r + 22, q.y - q.r - 22);
          ctx.stroke();
          ctx.fillStyle = "rgba(255,240,246,.8)";
          ctx.font = "500 11px 'JetBrains Mono', ui-monospace, monospace";
          ctx.fillText(q.p.label.toUpperCase(), q.x + q.r + 26, q.y - q.r - 24);
        }
      };

      placed.filter((q) => q.depth < 0).forEach(drawPlanet);
      ctx.globalAlpha = base;

      // sun
      const sr = R * 0.06;
      const pulse = 1 + Math.sin(t * 1.4) * 0.03;
      const halo = ctx.createRadialGradient(cx, cy, sr * 0.4, cx, cy, sr * 5.5 * pulse);
      halo.addColorStop(0, "rgba(255,214,130,.85)");
      halo.addColorStop(0.25, "rgba(243,150,110,.35)");
      halo.addColorStop(0.6, "rgba(242,120,165,.12)");
      halo.addColorStop(1, "rgba(242,120,165,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, sr * 5.5 * pulse, 0, Math.PI * 2);
      ctx.fill();
      const core = ctx.createRadialGradient(cx - sr * 0.3, cy - sr * 0.3, sr * 0.1, cx, cy, sr);
      core.addColorStop(0, "#fff8e2");
      core.addColorStop(0.55, "#ffd27a");
      core.addColorStop(1, "#f39a4c");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, sr, 0, Math.PI * 2);
      ctx.fill();

      placed.filter((q) => q.depth >= 0).forEach(drawPlanet);
      ctx.globalAlpha = 1;
    };

    const drawWeb = () => {
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > W) d.vx *= -1;
        if (d.y < 0 || d.y > H) d.vy *= -1;
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 125) {
            ctx.strokeStyle = `rgba(242,143,165,${(1 - dist / 125) * 0.2})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        const dm = Math.hypot(a.x - m.px, a.y - m.py);
        if (dm < 180) {
          ctx.strokeStyle = `rgba(243,184,72,${(1 - dm / 180) * 0.55})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(m.px, m.py);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(255,226,236,.7)";
        ctx.beginPath();
        ctx.arc(a.x, a.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawShoot = (now: number) => {
      if (!shoot && now > nextShoot) {
        shoot = { x: Math.random() * W * 0.6, y: Math.random() * H * 0.3, vx: 9 + Math.random() * 5, vy: 3 + Math.random() * 2, life: 1 };
        nextShoot = now + 6000 + Math.random() * 5000;
      }
      if (!shoot) return;
      const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 12, shoot.y - shoot.vy * 12);
      g.addColorStop(0, `rgba(255,240,220,${shoot.life})`);
      g.addColorStop(1, "rgba(255,240,220,0)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(shoot.x, shoot.y);
      ctx.lineTo(shoot.x - shoot.vx * 12, shoot.y - shoot.vy * 12);
      ctx.stroke();
      shoot.x += shoot.vx;
      shoot.y += shoot.vy;
      shoot.life -= 0.018;
      if (shoot.life <= 0 || shoot.x > W + 100) shoot = null;
    };

    const frame = (now: number) => {
      const t = now / 1000;
      m.mx += (m.tx - m.mx) * 0.06;
      m.my += (m.ty - m.my) * 0.06;
      const sy = window.scrollY;
      ctx.clearRect(0, 0, W, H);
      drawStars(t, sy);
      drawSystem(t, sy);
      drawWeb();
      drawShoot(now);
      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduce) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      m.px = e.clientX;
      m.py = e.clientY;
      m.tx = e.clientX / W - 0.5;
      m.ty = e.clientY / H - 0.5;
      if (glowRef.current) glowRef.current.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    };
    const onLeave = () => { m.px = m.py = -999; };
    const onResize = () => { resize(); if (reduce) frame(performance.now()); };
    const onVisibility = () => (document.hidden ? stop() : start());

    resize();
    if (reduce) frame(performance.now());
    else start();

    const home = canvas.closest(".home");
    const io = home
      ? new IntersectionObserver(([entry]) => (entry.isIntersecting && !document.hidden ? start() : stop()), { threshold: 0 })
      : null;
    if (home && io) io.observe(home);

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (fine) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      stop();
      io?.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="gx" aria-hidden="true">
      <div className="gx-neb" />
      <canvas ref={canvasRef} className="gx-canvas" />
      <div ref={glowRef} className="gx-glow" />
    </div>
  );
}
