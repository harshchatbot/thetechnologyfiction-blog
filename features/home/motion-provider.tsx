"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide motion: Lenis smooth scrolling driven by GSAP's ticker so every
 * ScrollTrigger (fly-through, pinned journey, reveals) stays in sync.
 * Also runs one batched reveal for any element marked data-reveal / data-split.
 */
export function MotionProvider() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -90 }, autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>("[data-split] .sw > span");
      const blocks = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      if (reduce) {
        gsap.set([...words, ...blocks], { clearProps: "all", opacity: 1 });
        return;
      }
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((heading) => {
        gsap.fromTo(
          heading.querySelectorAll(".sw > span"),
          { yPercent: 115, rotate: 4 },
          { yPercent: 0, rotate: 0, duration: 1.1, ease: "expo.out", stagger: 0.05, scrollTrigger: { trigger: heading, start: "top 88%", once: true } }
        );
      });
      gsap.set(blocks, { y: 48, opacity: 0 });
      ScrollTrigger.batch(blocks, {
        start: "top 90%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: 0.08 }),
      });
    });
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => {
      window.clearTimeout(refresh);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}

/** Renders a heading's words in overflow masks so they can rise into view. */
export function SplitWords({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((word, i) => (
        <span key={i}>
          <span className="sw"><span>{word}</span></span>{" "}
        </span>
      ))}
    </span>
  );
}
