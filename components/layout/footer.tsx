import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";

export function Footer() {
  return (
    <footer className="ft">
      <div className="ft-inner">
        <div className="ft-top">
          <div className="ft-brand">
            <BrandLogo size={52} />
            <p className="ft-tag">Learn. Practise. Grow.</p>
            <p className="ft-copy">Practical Salesforce learning, thoughtful technology writing and a free practice platform built by Technical Architects. From Jaipur, for everyone.</p>
          </div>
          <nav aria-label="Footer navigation" className="ft-nav">
            <div>
              <p className="ttf-eyebrow">Learn</p>
              <Link href="/roadmap">Free roadmap</Link>
              <Link href="/blog">Journal</Link>
              <a href="https://orgready.in" target="_blank" rel="noopener noreferrer">OrgReady ↗</a>
            </div>
            <div>
              <p className="ttf-eyebrow">Grow</p>
              <Link href="/salesforce-coaching">Coaching</Link>
              <Link href="/harsh-veer-nirwan">About Harsh Veer Nirwan</Link>
              <a href="mailto:hello@thetechnologyfiction.com">Email us</a>
              <a href="https://wa.me/917976111087" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
            </div>
            <div>
              <p className="ttf-eyebrow">Studio</p>
              <a href="https://www.techfilabs.com" target="_blank" rel="noopener">TechFi Labs ↗</a>
              <span className="ft-small">AI agents and Salesforce delivery, a unit of The Technology Fiction.</span>
            </div>
          </nav>
        </div>
        <p className="ft-word" aria-hidden="true">The Technology <em>Fiction</em></p>
        <div className="ft-bottom">
          <span>© {new Date().getFullYear()} The Technology Fiction. All rights reserved.</span>
          <span>Salesforce is a trademark of Salesforce, Inc. This site is independent.</span>
        </div>
      </div>
    </footer>
  );
}
