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
 * Motion for the /harsh-veer-nirwan profile page (no animation library):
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
    const heroEl = document.querySelector<HTMLElement>("[data-nx-hero]");
    const depthSecs = Array.from(document.querySelectorAll<HTMLElement>("[data-nx-depth]"));
    let ticking = false;
    let lastY = window.scrollY;
    let warpBoost = 0;
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      warpBoost = Math.min(0.022, warpBoost + Math.abs(dy) * 0.00025);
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
        // Hero flies away as you scroll
        if (heroEl) {
          const hp = Math.min(1, Math.max(0, window.scrollY / (heroEl.offsetHeight * 0.9)));
          heroEl.style.setProperty("--hp", hp.toFixed(3));
        }
        // Sections rise out of depth, then settle flat (readable) once in view
        depthSecs.forEach((sec) => {
          const r = sec.getBoundingClientRect();
          const wrap = sec.querySelector<HTMLElement>(":scope > .nx-wrap");
          const num = sec.querySelector<HTMLElement>(":scope > .nx-depthnum");
          if (num) num.style.setProperty("--sp", ((r.top + r.height / 2 - vh / 2) / vh).toFixed(3));
          if (!wrap) return;
          const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
          if (p >= 1) {
            if (wrap.style.transform) { wrap.style.transform = ""; wrap.style.opacity = ""; }
            return;
          }
          const q = 1 - p;
          wrap.style.transform = `translate3d(0,${(q * 90).toFixed(1)}px,${(q * -380).toFixed(1)}px) rotateX(${(q * 14).toFixed(2)}deg)`;
          wrap.style.opacity = (0.15 + p * 0.85).toFixed(3);
        });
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

    // Custom cursor ring (follows with a little lag; grows on links)
    const cursor = document.querySelector<HTMLElement>("[data-nx-cursor]");
    if (fine && cursor) {
      let cx = -100, cy = -100, tx = -100, ty = -100, craf = 0;
      const loop = () => {
        cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
        cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`;
        craf = requestAnimationFrame(loop);
      };
      craf = requestAnimationFrame(loop);
      on(window, "pointermove", ((e: PointerEvent) => {
        tx = e.clientX; ty = e.clientY;
        cursor.classList.add("is-on");
        const t = e.target as HTMLElement | null;
        cursor.classList.toggle("is-hover", !!t?.closest("a,button,summary,[data-tilt]"));
      }) as EventListener, { passive: true });
      on(document, "mouseleave", () => cursor.classList.remove("is-on"));
      cleanups.push(() => cancelAnimationFrame(craf));
    }

    // Page-wide 3D starfield: stars fly toward you; scrolling makes it warp
    const warp = document.querySelector<HTMLCanvasElement>("[data-nx-warp]");
    const wctx = warp?.getContext("2d");
    if (warp && wctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      let W = 0, H = 0, wraf = 0, vx = 0, vy = 0, svx = 0, svy = 0, camZ = window.scrollY * 0.008, drift = 0;
      const COUNT = window.innerWidth < 700 ? 260 : 560;
      const colors = ["255,255,255", "56,225,255", "139,92,255", "255,79,216"];
      const stars = Array.from({ length: COUNT }, () => ({
        x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random(), pz: 0,
        c: colors[Math.random() < 0.6 ? 0 : 1 + ((Math.random() * 3) | 0)]
      }));
      const size = () => {
        W = window.innerWidth; H = window.innerHeight;
        warp.width = W * dpr; warp.height = H * dpr;
        wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      // 3D grid tunnel: floor, walls and ceiling receding to a vanishing point.
      // Scrolling moves the camera forward through it; the cursor sways the view.
      const drawTunnel = () => {
        const wide = W > H;
        const F = Math.min(W, H) * (wide ? 0.95 : 1.25);
        const cx = W / 2 - svx * 90, cy = H * 0.5 - svy * 60;
        const BW = wide ? 7 : 3.4, BH = 3.2, NEAR = 0.7, FAR = 48, STEP = 2.4;
        const P = (x: number, y: number, z: number) => [cx + (x * F) / z, cy + (y * F) / z];
        const fade = (z: number) => Math.pow(Math.max(0, 1 - z / FAR), 1.7);
        // horizon glow
        const g = wctx.createRadialGradient(cx, cy, 0, cx, cy, F * 0.55);
        g.addColorStop(0, "rgba(139,92,255,.22)"); g.addColorStop(0.45, "rgba(56,225,255,.06)"); g.addColorStop(1, "rgba(0,0,0,0)");
        wctx.fillStyle = g; wctx.fillRect(0, 0, W, H);
        const line = (a: number[], b: number[], style: string | CanvasGradient, w: number) => {
          wctx.strokeStyle = style; wctx.lineWidth = w;
          wctx.beginPath(); wctx.moveTo(a[0], a[1]); wctx.lineTo(b[0], b[1]); wctx.stroke();
        };
        const SEG = [NEAR, 1.2, 2, 3.2, 5, 8, 12, 18, 27, 38, FAR];
        const lengthwise = (x0: number, y0: number, rgb: string, alpha: number) => {
          for (let i = 0; i < SEG.length - 1; i++) {
            const k = fade(SEG[i]);
            if (k < 0.02) break;
            line(P(x0, y0, SEG[i]), P(x0, y0, SEG[i + 1]), `rgba(${rgb},${alpha * k})`, 0.6 + k * 0.9);
          }
        };
        // lengthwise lines: floor, ceiling, walls
        for (let x = -BW; x <= BW + 0.01; x += 1) lengthwise(x, BH, "56,225,255", 0.55);
        for (let x = -BW; x <= BW + 0.01; x += 2) lengthwise(x, -BH, "139,92,255", 0.22);
        for (let y = -BH + 0.8; y < BH; y += 1.6) { lengthwise(-BW, y, "139,92,255", 0.28); lengthwise(BW, y, "139,92,255", 0.28); }
        // cross rings that move toward you
        const first = STEP - (camZ % STEP);
        for (let z = first; z < FAR; z += STEP) {
          if (z < NEAR) continue;
          const k = fade(z);
          if (k < 0.01) continue;
          const w = 0.8 + k * 1.4;
          line(P(-BW, BH, z), P(BW, BH, z), `rgba(56,225,255,${0.5 * k})`, w);
          line(P(-BW, -BH, z), P(BW, -BH, z), `rgba(139,92,255,${0.2 * k})`, w * 0.8);
          line(P(-BW, -BH, z), P(-BW, BH, z), `rgba(139,92,255,${0.26 * k})`, w * 0.8);
          line(P(BW, -BH, z), P(BW, BH, z), `rgba(139,92,255,${0.26 * k})`, w * 0.8);
        }
        // glow where the floor meets the walls, near you
        const glow = wctx.createLinearGradient(0, H, 0, H * 0.55);
        glow.addColorStop(0, "rgba(56,225,255,.08)"); glow.addColorStop(1, "rgba(56,225,255,0)");
        wctx.fillStyle = glow; wctx.fillRect(0, H * 0.55, W, H * 0.45);
      };
      const frame = () => {
        warpBoost *= 0.93;
        const speed = 0.0016 + warpBoost;
        wctx.clearRect(0, 0, W, H);
        drift += 0.006 + warpBoost * 0.8;
        camZ += (window.scrollY * 0.008 + drift - camZ) * 0.12;
        svx += (vx - svx) * 0.05; svy += (vy - svy) * 0.05;
        drawTunnel();
        const f = Math.max(W, H) * 0.5;
        const ox = W / 2 - svx * 90, oy = H * 0.5 - svy * 60;
        for (const s of stars) {
          s.pz = s.z;
          s.z -= speed;
          if (s.z <= 0.02) { s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; s.z = 1; s.pz = 1; }
          const sx = ox + (s.x / s.z) * f * 0.5, sy = oy + (s.y / s.z) * f * 0.5;
          if (sx < -50 || sx > W + 50 || sy < -50 || sy > H + 50) { s.z = 0; continue; }
          const px = ox + (s.x / s.pz) * f * 0.5, py = oy + (s.y / s.pz) * f * 0.5;
          const a = Math.min(1, (1 - s.z) * 1.3);
          const w = Math.max(0.4, (1 - s.z) * 2.2);
          wctx.strokeStyle = `rgba(${s.c},${a * 0.6})`;
          wctx.lineWidth = w;
          wctx.beginPath(); wctx.moveTo(px, py); wctx.lineTo(sx + 0.1, sy + 0.1); wctx.stroke();
        }
        wraf = requestAnimationFrame(frame);
      };
      size();
      wraf = requestAnimationFrame(frame);
      on(window, "resize", size);
      if (fine) {
        on(window, "pointermove", ((e: PointerEvent) => {
          vx = e.clientX / window.innerWidth - 0.5; vy = e.clientY / window.innerHeight - 0.5;
        }) as EventListener, { passive: true });
      }
      const vis = () => { cancelAnimationFrame(wraf); if (!document.hidden) wraf = requestAnimationFrame(frame); };
      on(document, "visibilitychange", vis);
      cleanups.push(() => cancelAnimationFrame(wraf));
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
