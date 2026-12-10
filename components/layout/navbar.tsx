"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { openFi } from "@/components/fi/fi-events";
import { FiAvatar } from "@/components/fi/fi-avatar";

const links = [
  { href: "/roadmap", label: "Roadmap" },
  { href: "/blog", label: "Journal" },
  { href: "/salesforce-coaching", label: "Coaching" },
  { href: "/harsh-veer-nirwan", label: "About" },
  { href: "https://orgready.in", label: "Free practice", external: true },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  // Routes whose hero sits on the dark space backdrop.
  const dark = pathname === "/" || pathname === "/harsh-veer-nirwan";

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="nav" data-tone={dark ? "space" : "paper"} data-scrolled={scrolled || open || !dark ? "1" : "0"}>
      <div className="nav-inner">
        <BrandLogo />
        <nav aria-label="Primary navigation" className="nav-links">
          {links.map((l) =>
            l.external ? (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
            ) : (
              <Link key={l.href} href={l.href} aria-current={pathname === l.href || pathname?.startsWith(l.href + "/") ? "page" : undefined}>{l.label}</Link>
            )
          )}
        </nav>
        <div className="nav-cta">
          <button type="button" className="btn btn--gold btn--sm" onClick={() => openFi()}>
            <FiAvatar className="fi-av--xs" /> Ask Fi
          </button>
          <button type="button" className="nav-burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="ttf-mobile-nav" onClick={() => setOpen((v) => !v)}>
            <span /><span />
          </button>
        </div>
      </div>
      {open && (
        <nav id="ttf-mobile-nav" aria-label="Mobile navigation" className="nav-mobile">
          {links.map((l, i) =>
            l.external ? (
              <a key={l.href} href={l.href} style={{ animationDelay: `${i * 60}ms` }} target="_blank" rel="noopener noreferrer">{l.label}</a>
            ) : (
              <Link key={l.href} href={l.href} style={{ animationDelay: `${i * 60}ms` }}>{l.label}</Link>
            )
          )}
        </nav>
      )}
    </header>
  );
}
