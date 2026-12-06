"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Homepage only: Lenis smooth scrolling driven by GSAP's ticker so the
 * fly-through, pinned roadmap and scrubbed scenes stay in sync. Not loaded on
 * blog pages, which stay light and native-scrolling.
 */
export function HomeMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -90 }, autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    // Sections float up out of the galaxy: they rise, untilt and come to full size as they enter.
    const depth = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".float:not(.float--pinned)").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 140, scale: 0.9, rotateX: 12, opacity: 0.35, transformPerspective: 1400, transformOrigin: "50% 0%" },
          { y: 0, scale: 1, rotateX: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: true } }
        );
      });
    });
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      window.clearTimeout(refresh);
      depth.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);
  return null;
}
