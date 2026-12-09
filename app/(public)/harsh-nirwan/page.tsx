import Link from "next/link";
import "./about.css";
import { JsonLd } from "@/components/layout/json-ld";
import { FiButton } from "@/components/fi/fi-button";
import { AboutMotion } from "@/components/about/about-motion";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, faqJsonLd, personJsonLd, profilePageJsonLd } from "@/lib/seo/json-ld";
import { getPublishedPosts } from "@/lib/content/repository";
import { profile } from "@/lib/content/profile";
import { formatDate } from "@/lib/utils/format";

export const revalidate = 600;

const title = `${profile.name} (Harsh Veer Nirwan) · ${profile.jobTitle}, Jaipur`;
const description = `${profile.name} (Harsh Veer Nirwan) is a ${profile.jobTitle} and engineering leader from Jaipur with ${profile.yearsInIt}+ years in enterprise software across healthcare, life sciences, banking and aviation. 9× Salesforce certified.`;

export const metadata = {
  ...buildMetadata({ title, description, path: profile.slug, image: profile.image }),
  openGraph: {
    type: "profile",
    title,
    description,
    url: profile.slug,
    siteName: "The Technology Fiction",
    images: [{ url: profile.image, width: 800, height: 800, alt: profile.name }],
    firstName: "Harsh",
    lastName: "Nirwan"
  },
  authors: [{ name: profile.name, url: profile.slug }]
};

const orbitChips = profile.orbit.map((label, i) => ({
  label,
  ring: i % 2 === 0 ? 1 : 2,
  at: (i % 2 === 0 ? 0 : 60) + Math.floor(i / 2) * 120
}));

const roles = ["Salesforce Architect", "Engineering Leader", "Data & Integration Designer", "AI Builder", "Salesforce Simplified Writer"];

const pillarIcons = [
  <svg key="a" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6 42 15 24 24 6 15Z" /><path d="M6 24l18 9 18-9" /><path d="M6 33l18 9 18-9" /></svg>,
  <svg key="b" viewBox="0 0 48 48" aria-hidden="true"><path d="M17 12 6 24l11 12" /><path d="M31 12l11 12-11 12" /><path d="M27 8 21 40" /></svg>,
  <svg key="c" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4v10M24 34v10M4 24h10M34 24h10M10 10l7 7M31 31l7 7M38 10l-7 7M17 31l-7 7" /><circle cx="24" cy="24" r="5" /></svg>
];

function Eyebrow({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="nx-eyebrow">
      <span className="nx-eyebrow__n">{n}</span>
      <span data-scramble>{children}</span>
    </p>
  );
}

export default async function HarshNirwanPage() {
  const posts = await getPublishedPosts().catch(() => []);
  const latest = posts.slice(0, 5);
  const linkedin = profile.links.linkedin;
  const elsewhere = [
    { href: linkedin, label: "LinkedIn" },
    profile.links.trailblazer && { href: profile.links.trailblazer, label: "Trailblazer" },
    { href: profile.links.github, label: "GitHub" }
  ].filter(Boolean) as Array<{ href: string; label: string }>;
  const facts: Array<[string, string]> = [
    ["based", `${profile.location.city}, ${profile.location.region}, India`],
    ["now", `${profile.currentRole.title} @ ${profile.currentRole.org}`],
    ["experience", `${profile.yearsInIt}+ years in enterprise software`],
    ["industries", profile.industries.join(" · ")],
    ["certified", `${profile.certificationsTotal}× Salesforce`],
    ["stack", "Salesforce · Python · Next.js · PostgreSQL"]
  ];
  const stats: Array<[string, number, boolean]> = [
    ["Years building", profile.yearsInIt, true],
    ["Certifications", profile.certificationsTotal, false],
    ["SF Simplified", profile.simplifiedEditions, true],
    ["Followers", profile.linkedinFollowers, true]
  ];

  return (
    <div className="nx page-paper">
      <JsonLd data={personJsonLd()} />
      <JsonLd data={profilePageJsonLd()} />
      <JsonLd data={faqJsonLd(profile.faq)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: profile.name, path: profile.slug }])} />
      <AboutMotion />

      <div className="nx-progress" aria-hidden="true"><span data-nx-progress /></div>
      <div className="nx-spot" data-nx-spot aria-hidden="true" />
      <div className="nx-bg" aria-hidden="true" />
      <canvas className="nx-warp" data-nx-warp aria-hidden="true" />
      <div className="nx-grain" aria-hidden="true" />
      <div className="nx-cursor" data-nx-cursor aria-hidden="true"><i /></div>

      {/* HERO ------------------------------------------------------------ */}
      <section className="nx-hero" data-nx-hero>
        <canvas className="nx-sphere" data-nx-sphere aria-hidden="true" />
        <div className="nx-floor" aria-hidden="true"><div /></div>
        <div className="nx-depth" aria-hidden="true">
          <span className="nx-neb nx-neb--a" /><span className="nx-neb nx-neb--b" /><span className="nx-neb nx-neb--c" />
          {[
            { c: "nx-obj--cube1", k: "cube" }, { c: "nx-obj--cube2", k: "cube" }, { c: "nx-obj--ring1", k: "ring" }, { c: "nx-obj--ring2", k: "ring" }, { c: "nx-obj--oct", k: "oct" }
          ].map((o) => (
            <span key={o.c} className={`nx-obj ${o.c}`}>
              {o.k === "cube" && <span className="nx-cube">{["f", "b", "l", "r", "t", "d"].map((f) => <i key={f} className={`nx-cube__${f}`} />)}</span>}
              {o.k === "ring" && <span className="nx-torus"><i /><i /><i /></span>}
              {o.k === "oct" && <span className="nx-oct"><i /><i /><i /><i /></span>}
            </span>
          ))}
        </div>
        <div className="nx-hero__inner">
          <div className="nx-hero__copy">
            <p className="nx-status nx-in" style={{ ["--d" as string]: "0ms" }}>
              <span className="nx-pulse" />
              <span data-scramble>SYS.ONLINE // SALESFORCE ARCHITECT // JAIPUR_IN</span>
            </p>
            <h1 className="nx-name">
              <span className="nx-name__a nx-in" style={{ ["--d" as string]: "120ms" }}>
                <span data-scramble data-scramble-slow>HARSH</span>
              </span>
              <span className="nx-name__b nx-in" style={{ ["--d" as string]: "260ms" }} data-text="NIRWAN">
                <span data-scramble data-scramble-slow>NIRWAN</span>
              </span>
              <span className="nx-name__full nx-in" style={{ ["--d" as string]: "380ms" }}>{profile.fullName} · Harsh Veer Nirwan</span>
            </h1>
            <p className="nx-typer nx-in" style={{ ["--d" as string]: "480ms" }}>
              <span className="nx-typer__prompt">&gt;</span>
              <span data-nx-typer data-words={roles.join("|")}>{roles[0]}</span>
              <span className="nx-caret" />
            </p>
            <p className="nx-tagline nx-in" style={{ ["--d" as string]: "560ms" }}>{profile.tagline}</p>
            <div className="nx-actions nx-in" style={{ ["--d" as string]: "640ms" }}>
              <a className="nx-btn nx-btn--glow" data-magnetic href={linkedin} target="_blank" rel="me noopener noreferrer">
                <span>Connect on LinkedIn</span><i>↗</i>
              </a>
              <FiButton className="nx-btn nx-btn--ghost" message="Hi Fi, tell me about Harsh Nirwan's work.">
                <span>Ask Fi about me</span>
              </FiButton>
            </div>
            <dl className="nx-stats nx-in" style={{ ["--d" as string]: "740ms" }}>
              {stats.map(([label, value, plus]) => (
                <div key={label} className="nx-hud">
                  <dt>{label}</dt>
                  <dd data-count={value} data-plus={plus ? "" : undefined}>{value.toLocaleString("en-IN")}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="nx-orbit" data-nx-orbit aria-hidden="true">
            <div className="nx-ring nx-ring--1"><div className="nx-ring__spin">
              {orbitChips.filter((c) => c.ring === 1).map((c) => (
                <span key={c.label} className="nx-chip" style={{ ["--a" as string]: `${c.at}deg` }}><b>{c.label}</b></span>
              ))}
            </div></div>
            <div className="nx-ring nx-ring--2"><div className="nx-ring__spin">
              {orbitChips.filter((c) => c.ring === 2).map((c) => (
                <span key={c.label} className="nx-chip" style={{ ["--a" as string]: `${c.at}deg` }}><b>{c.label}</b></span>
              ))}
            </div></div>
            <div className="nx-portrait">
              <div className="nx-portrait__img">
                <picture>
                  <source srcSet="/about/harshveer-singh-nirwan-480.webp 480w, /about/harshveer-singh-nirwan-800.webp 800w" sizes="(max-width: 900px) 70vw, 400px" type="image/webp" />
                  <img src={profile.image} alt={`${profile.name}, ${profile.jobTitle}`} width={800} height={800} fetchPriority="high" />
                </picture>
                <i className="nx-scan" />
              </div>
            </div>
            <span className="nx-bracket nx-bracket--tl" /><span className="nx-bracket nx-bracket--tr" />
            <span className="nx-bracket nx-bracket--bl" /><span className="nx-bracket nx-bracket--br" />
            <span className="nx-tag nx-tag--a">ID · HVN-014</span>
            <span className="nx-tag nx-tag--b">26.91°N · 75.78°E</span>
          </div>
        </div>
        <a href="#whoami" className="nx-scroll" aria-label="Scroll to introduction"><span>SCROLL</span><i /></a>
      </section>

      {/* MARQUEE ----------------------------------------------------------- */}
      <div className="nx-marquee" aria-hidden="true">
        <div className="nx-marquee__row"><div className="nx-marquee__track">
          {[...profile.marquee, ...profile.marquee].map((m, i) => <span key={i}>{m}<i>◆</i></span>)}
        </div></div>
        <div className="nx-marquee__row nx-marquee__row--rev"><div className="nx-marquee__track">
          {[...profile.industries, ...profile.knowsAbout.slice(0, 6), ...profile.industries, ...profile.knowsAbout.slice(0, 6)].map((m, i) => <span key={i}>{m}<i>/</i></span>)}
        </div></div>
      </div>

      {/* WHOAMI (AEO) ------------------------------------------------------- */}
      <section id="whoami" className="nx-sec" data-nx-depth>
        <span className="nx-depthnum" aria-hidden="true">01</span>
        <div className="nx-wrap nx-split">
          <div>
            <Eyebrow n="01">The short answer</Eyebrow>
            <h2 className="nx-h2" data-nx-reveal>Who is <span className="nx-grad">Harsh Nirwan?</span></h2>
            <p className="nx-elsewhere" data-nx-reveal>
              {elsewhere.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="me noopener noreferrer">{l.label} ↗</a>
              ))}
            </p>
          </div>
          <div className="nx-term" data-nx-reveal>
            <div className="nx-term__bar"><i /><i /><i /><span>harsh@ttf: ~</span></div>
            <div className="nx-term__body">
              <p className="nx-term__cmd"><span>$</span> whoami</p>
              <p className="nx-term__out" data-nx-type>{profile.summary}</p>
              <p className="nx-term__cmd"><span>$</span> cat profile.json</p>
              <dl className="nx-term__json">
                <span className="nx-k">{"{"}</span>
                {facts.map(([k, v], i) => (
                  <div key={k}>
                    <dt>&quot;{k}&quot;:</dt>
                    <dd>&quot;{v}&quot;{i < facts.length - 1 ? "," : ""}</dd>
                  </div>
                ))}
                <span className="nx-k">{"}"}</span>
              </dl>
              <p className="nx-term__cmd"><span>$</span> <span className="nx-caret nx-caret--sm" /></p>
            </div>
          </div>
        </div>
      </section>

      {/* STORY ------------------------------------------------------------- */}
      <section className="nx-sec nx-story" data-nx-depth>
        <span className="nx-depthnum" aria-hidden="true">02</span>
        <div className="nx-wrap">
          <Eyebrow n="02">My story</Eyebrow>
          <blockquote className="nx-quote" data-nx-words>
            {profile.story.quote.split(" ").map((w, i) => <span key={i}>{w} </span>)}
          </blockquote>
          <div className="nx-story__body">
            {profile.story.paragraphs.map((p, i) => (
              <p key={i} data-nx-reveal><span className="nx-story__n">0{i + 1}</span>{p}</p>
            ))}
          </div>
          <p className="nx-story__sign" data-nx-reveal><span className="nx-grad">{profile.story.signoff}</span></p>
        </div>
      </section>

      {/* WHAT I DO ---------------------------------------------------------- */}
      <section className="nx-sec" data-nx-depth>
        <span className="nx-depthnum" aria-hidden="true">03</span>
        <div className="nx-wrap">
          <Eyebrow n="03">What I do</Eyebrow>
          <h2 className="nx-h2" data-nx-reveal>Architect. Build. <span className="nx-grad">Teach.</span></h2>
          <ol className="nx-cards">
            {profile.pillars.map((p, i) => (
              <li key={p.tag} className="nx-card" data-nx-reveal data-tilt>
                <div className="nx-card__in">
                  <div className="nx-card__icon">{pillarIcons[i]}</div>
                  <p className="nx-card__tag">0{i + 1} / {p.tag}</p>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* WORK IN PUBLIC ----------------------------------------------------- */}
      <section className="nx-sec" data-nx-depth>
        <span className="nx-depthnum" aria-hidden="true">04</span>
        <div className="nx-wrap">
          <div className="nx-head">
            <div>
              <Eyebrow n="04">Work in public</Eyebrow>
              <h2 className="nx-h2" data-nx-reveal>Salesforce, <span className="nx-grad">simplified.</span></h2>
            </div>
            <p className="nx-head__note" data-nx-reveal>{profile.simplifiedEditions}+ editions of posts and visual explainers, twice a week on LinkedIn. Architecture, integrations, security and engineering, told as short stories instead of slides.</p>
          </div>
          <div className="nx-fan" data-nx-fan>
            {profile.infographics.map((g, i) => (
              <figure key={g.title} className="nx-fan__card" style={{ ["--i" as string]: i }} data-tilt>
                <img src={g.image} alt={g.alt} width={900} height={1125} loading="lazy" decoding="async" />
                <i className="nx-holo" />
                <figcaption>{g.title}</figcaption>
              </figure>
            ))}
          </div>
          <p className="nx-center">
            <a className="nx-btn nx-btn--ghost" data-magnetic href={profile.links.linkedinActivity} target="_blank" rel="noopener noreferrer"><span>See the full series</span><i>↗</i></a>
          </p>

          {latest.length > 0 && (
            <div className="nx-writing">
              <div className="nx-head nx-head--tight">
                <h3 className="nx-h3">Latest writing</h3>
                <Link className="nx-link" href="/blog">All {posts.length} articles →</Link>
              </div>
              <ul className="nx-posts">
                {latest.map((post) => (
                  <li key={post.id} data-nx-reveal>
                    <Link href={`/blog/${post.slug}`}>
                      <span className="nx-posts__cat">{post.category?.name}</span>
                      <span className="nx-posts__title">{post.title}</span>
                      <span className="nx-posts__date">{formatDate(post.publishedAt)}</span>
                      <span className="nx-posts__arrow">↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* BUILT ---------------------------------------------------------------- */}
      <section className="nx-sec" data-nx-depth>
        <span className="nx-depthnum" aria-hidden="true">05</span>
        <div className="nx-wrap">
          <Eyebrow n="05">Things I&apos;ve built</Eyebrow>
          <h2 className="nx-h2" data-nx-reveal>Small, sharp, <span className="nx-grad">shipped.</span></h2>
          <ul className="nx-bento">
            {profile.projects.map((p, i) => {
              const external = p.href.startsWith("http");
              return (
                <li key={p.name} className={`nx-bento__item nx-bento__item--${i}`} data-nx-reveal data-tilt>
                  <a href={p.href} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
                    <span className="nx-bento__kind">{p.kind}</span>
                    <span className="nx-bento__name">{p.name}</span>
                    <span className="nx-bento__body">{p.body}</span>
                    <span className="nx-bento__arrow">↗</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* EXPERIENCE + CERTS --------------------------------------------------- */}
      <section className="nx-sec" data-nx-depth>
        <span className="nx-depthnum" aria-hidden="true">06</span>
        <div className="nx-wrap nx-cv">
          <div>
            <Eyebrow n="06">Experience</Eyebrow>
            <h2 className="nx-h2 nx-h2--sm" data-nx-reveal>Fourteen years, <span className="nx-grad">five companies.</span></h2>
            <ol className="nx-timeline" data-nx-timeline>
              <span className="nx-timeline__fill" data-nx-timeline-fill aria-hidden="true" />
              {profile.experience.map((e) => (
                <li key={e.role + e.org} data-nx-reveal>
                  <span className="nx-timeline__period">{e.period}</span>
                  <h3>{e.role}</h3>
                  <p className="nx-timeline__org">{e.org}</p>
                  {e.body && <p>{e.body}</p>}
                </li>
              ))}
            </ol>
          </div>
          <div className="nx-cv__side">
            <Eyebrow n="07">Certifications</Eyebrow>
            <h2 className="nx-h2 nx-h2--sm" data-nx-reveal><span className="nx-grad">{profile.certificationsTotal}×</span> certified.</h2>
            <ul className="nx-certs">
              {profile.certifications.map((c) => (
                <li key={c.name} data-nx-reveal><span className="nx-certs__badge">☁</span><b>{c.name}</b>{c.year && <small>{c.year}</small>}</li>
              ))}
              {profile.certificationsTotal > profile.certifications.length && (
                <li className="nx-certs__more" data-nx-reveal>
                  <a href={`${linkedin.replace(/\/$/, "")}/details/certifications/`} target="_blank" rel="noopener noreferrer">
                    + {profile.certificationsTotal - profile.certifications.length} more on LinkedIn ↗
                  </a>
                </li>
              )}
            </ul>
            {profile.links.trailblazer && (
              <a className="nx-link" href={profile.links.trailblazer} target="_blank" rel="me noopener noreferrer">Verify on Trailblazer →</a>
            )}
          </div>
        </div>
      </section>

      {/* FAQ ------------------------------------------------------------------ */}
      <section className="nx-sec" data-nx-depth>
        <span className="nx-depthnum" aria-hidden="true">08</span>
        <div className="nx-wrap nx-split">
          <div>
            <Eyebrow n="08">Questions people ask</Eyebrow>
            <h2 className="nx-h2" data-nx-reveal>Good to <span className="nx-grad">know.</span></h2>
          </div>
          <div>
            {profile.faq.map((f, i) => (
              <details key={f.q} className="nx-qa" open={i === 0} data-nx-reveal>
                <summary>{f.q}<i aria-hidden="true" /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA ------------------------------------------------------------------- */}
      <section className="nx-cta">
        <div className="nx-floor nx-floor--cta" aria-hidden="true"><div /></div>
        <div className="nx-wrap">
          <Eyebrow n="09">Say hello</Eyebrow>
          <h2 className="nx-cta__title" data-nx-reveal>Let&apos;s <span className="nx-grad">connect.</span></h2>
          <p className="nx-cta__sub" data-nx-reveal>Architecture questions, Salesforce Simplified ideas, or just to say hi.</p>
          <div className="nx-actions nx-actions--center">
            <a className="nx-btn nx-btn--glow" data-magnetic href={linkedin} target="_blank" rel="me noopener noreferrer"><span>Connect on LinkedIn</span><i>↗</i></a>
            <a className="nx-btn nx-btn--ghost" data-magnetic href={`mailto:${profile.email}`}><span>Email</span></a>
          </div>
        </div>
      </section>
    </div>
  );
}
