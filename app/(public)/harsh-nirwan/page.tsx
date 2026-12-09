import Link from "next/link";
import "./about.css";
import { JsonLd } from "@/components/layout/json-ld";
import { SplitWords } from "@/components/layout/split-words";
import { FiButton } from "@/components/fi/fi-button";
import { AboutMotion } from "@/components/about/about-motion";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, faqJsonLd, personJsonLd, profilePageJsonLd } from "@/lib/seo/json-ld";
import { getPublishedPosts } from "@/lib/content/repository";
import { profile } from "@/lib/content/profile";
import { formatDate } from "@/lib/utils/format";

export const revalidate = 600;

const title = `${profile.name} (${profile.fullName}) · ${profile.jobTitle}, Jaipur`;
const description = `${profile.name} is a ${profile.jobTitle} from Jaipur, India with ${profile.yearsInIt} years in IT. Data architecture, Salesforce integrations, AI agents, and founder of The Technology Fiction and TechFi Labs.`;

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

const orbitChips = [
  { label: "Data Cloud", ring: 1, at: 0 },
  { label: "Apex", ring: 1, at: 120 },
  { label: "Integration", ring: 1, at: 240 },
  { label: "Agentforce", ring: 2, at: 60 },
  { label: "Data model", ring: 2, at: 180 },
  { label: "LWC", ring: 2, at: 300 }
];

export default async function HarshNirwanPage() {
  const posts = await getPublishedPosts().catch(() => []);
  const latest = posts.slice(0, 5);
  const linkedin = profile.links.linkedin;
  const sameAsLinks = [
    linkedin && { href: linkedin, label: "LinkedIn" },
    profile.links.trailblazer && { href: profile.links.trailblazer, label: "Trailblazer" },
    { href: profile.links.github, label: "GitHub" },
    { href: profile.links.techfiLabs, label: "TechFi Labs" }
  ].filter(Boolean) as Array<{ href: string; label: string }>;

  return (
    <div className="me page-paper">
      <JsonLd data={personJsonLd()} />
      <JsonLd data={profilePageJsonLd()} />
      <JsonLd data={faqJsonLd(profile.faq)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: profile.name, path: profile.slug }])} />
      <AboutMotion />

      {/* HERO ------------------------------------------------------------ */}
      <section className="me-hero" data-me-hero>
        <canvas className="me-sky" data-me-sky aria-hidden="true" />
        <div className="me-hero__glow" aria-hidden="true" />
        <div className="me-hero__inner">
          <div className="me-hero__copy">
            <p className="me-eyebrow me-in" style={{ ["--d" as string]: "0ms" }}>
              <span className="me-dot" /> {profile.jobTitle} · {profile.location.city}, India
            </p>
            <h1 className="me-name">
              <span className="me-name__line me-in" style={{ ["--d" as string]: "80ms" }}><span>Harsh</span></span>
              <span className="me-name__line me-in" style={{ ["--d" as string]: "180ms" }}><em>Nirwan</em></span>
              <span className="me-name__full me-in" style={{ ["--d" as string]: "320ms" }}>{profile.fullName}</span>
            </h1>
            <p className="me-tagline me-in" style={{ ["--d" as string]: "420ms" }}>{profile.tagline}</p>
            <div className="me-actions me-in" style={{ ["--d" as string]: "520ms" }}>
              <FiButton className="btn btn--gold" message="Hi Fi, I'd like to talk to Harsh about a Salesforce or AI project.">
                Work with me
              </FiButton>
              {linkedin ? (
                <a className="btn btn--glass" href={linkedin} target="_blank" rel="me noopener noreferrer">Follow on LinkedIn ↗</a>
              ) : (
                <Link className="btn btn--glass" href="/blog">Read the journal</Link>
              )}
            </div>
            <dl className="me-stats me-in" style={{ ["--d" as string]: "620ms" }}>
              <div><dt>Years in IT</dt><dd data-count={profile.yearsInIt} data-plus>{profile.yearsInIt}</dd></div>
              <div><dt>Articles written</dt><dd data-count={posts.length}>{posts.length}</dd></div>
              <div><dt>Products shipped</dt><dd data-count={profile.projects.length}>{profile.projects.length}</dd></div>
            </dl>
          </div>

          <div className="me-orbit" data-me-orbit aria-hidden="true">
            <div className="me-ring me-ring--1"><div className="me-ring__spin">
              {orbitChips.filter((c) => c.ring === 1).map((c) => (
                <span key={c.label} className="me-chip" style={{ ["--a" as string]: `${c.at}deg` }}><b>{c.label}</b></span>
              ))}
            </div></div>
            <div className="me-ring me-ring--2"><div className="me-ring__spin">
              {orbitChips.filter((c) => c.ring === 2).map((c) => (
                <span key={c.label} className="me-chip" style={{ ["--a" as string]: `${c.at}deg` }}><b>{c.label}</b></span>
              ))}
            </div></div>
            <div className="me-portrait">
              <picture>
                <source srcSet="/about/harshveer-singh-nirwan-480.webp 480w, /about/harshveer-singh-nirwan-800.webp 800w" sizes="(max-width: 900px) 70vw, 420px" type="image/webp" />
                <img src={profile.image} alt={`${profile.name}, ${profile.jobTitle}`} width={800} height={800} fetchPriority="high" />
              </picture>
            </div>
            <div className="me-badge"><span className="me-dot" /> Open to architecture work</div>
          </div>
        </div>
        <a href="#short" className="me-scroll" aria-label="Scroll to introduction"><i /></a>
      </section>

      {/* MARQUEE ----------------------------------------------------------- */}
      <div className="me-marquee" aria-hidden="true">
        <div className="me-marquee__track">
          {[...profile.marquee, ...profile.marquee].map((m, i) => (
            <span key={i}>{m}<i>✦</i></span>
          ))}
        </div>
      </div>

      {/* THE SHORT ANSWER (AEO) -------------------------------------------- */}
      <section id="short" className="me-sec me-short">
        <div className="me-wrap me-short__grid">
          <div>
            <p className="ttf-eyebrow">The short answer</p>
            <h2 className="me-h2" data-split><SplitWords text="Who is Harsh Nirwan?" /></h2>
          </div>
          <div data-reveal>
            <p className="me-lede">{profile.summary}</p>
            <dl className="me-facts">
              <div><dt>Based in</dt><dd>{profile.location.city}, {profile.location.region}, India</dd></div>
              <div><dt>Role</dt><dd>{profile.jobTitle}</dd></div>
              <div><dt>Experience</dt><dd>{profile.yearsInIt} years in IT</dd></div>
              <div><dt>Focus</dt><dd>Data architecture, integrations, AI agents</dd></div>
              <div><dt>Founder of</dt><dd><Link href="/">The Technology Fiction</Link> · <a href={profile.links.techfiLabs} target="_blank" rel="noopener">TechFi Labs</a></dd></div>
              <div><dt>Elsewhere</dt><dd>{sameAsLinks.map((l, i) => (<span key={l.href}>{i > 0 && " · "}<a href={l.href} target="_blank" rel="me noopener noreferrer">{l.label}</a></span>))}</dd></div>
            </dl>
          </div>
        </div>
      </section>

      {/* WHAT I DO ---------------------------------------------------------- */}
      <section className="me-sec me-dark">
        <div className="me-wrap">
          <p className="ttf-eyebrow">What I do</p>
          <h2 className="me-h2" data-split><SplitWords text="Architect. Build. Teach." /></h2>
          <ol className="me-pillars">
            {profile.pillars.map((p, i) => (
              <li key={p.tag} className="me-pillar" data-reveal data-tilt>
                <span className="me-pillar__n">0{i + 1}</span>
                <p className="me-pillar__tag">{p.tag}</p>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* WORK IN PUBLIC ----------------------------------------------------- */}
      <section className="me-sec me-public">
        <div className="me-wrap">
          <div className="me-head">
            <div>
              <p className="ttf-eyebrow">Work in public</p>
              <h2 className="me-h2" data-split><SplitWords text="Salesforce, in plain English." /></h2>
            </div>
            <p className="me-head__note" data-reveal>A visual series on LinkedIn that explains architecture topics (record locking, async Apex, governor limits) as short stories, not slides.</p>
          </div>
          <div className="me-fan" data-me-fan>
            {profile.infographics.map((g, i) => (
              <figure key={g.title} className="me-fan__card" style={{ ["--i" as string]: i }} data-tilt>
                <img src={g.image} alt={g.alt} width={900} height={1125} loading="lazy" decoding="async" />
                <figcaption>{g.title}</figcaption>
              </figure>
            ))}
          </div>
          {linkedin && (
            <p className="me-center"><a className="btn btn--ink" href={linkedin} target="_blank" rel="me noopener noreferrer">See the full series on LinkedIn ↗</a></p>
          )}

          {latest.length > 0 && (
            <div className="me-writing">
              <div className="me-head me-head--tight">
                <h3 className="me-h3">Latest writing</h3>
                <Link className="me-link" href="/blog">All {posts.length} articles →</Link>
              </div>
              <ul className="me-posts">
                {latest.map((post) => (
                  <li key={post.id} data-reveal>
                    <Link href={`/blog/${post.slug}`}>
                      <span className="me-posts__cat">{post.category?.name}</span>
                      <span className="me-posts__title">{post.title}</span>
                      <span className="me-posts__date">{formatDate(post.publishedAt)}</span>
                      <span className="me-posts__arrow">↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* BUILT ---------------------------------------------------------------- */}
      <section className="me-sec me-dark me-built">
        <div className="me-wrap">
          <p className="ttf-eyebrow">Things I&apos;ve built</p>
          <h2 className="me-h2" data-split><SplitWords text="Small, sharp, shipped." /></h2>
          <ul className="me-projects">
            {profile.projects.map((p, i) => {
              const external = p.href.startsWith("http");
              return (
                <li key={p.name} data-reveal>
                  <a href={p.href} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
                    <span className="me-projects__n">0{i + 1}</span>
                    <span className="me-projects__name">{p.name}</span>
                    <span className="me-projects__kind">{p.kind}</span>
                    <span className="me-projects__body">{p.body}</span>
                    <span className="me-projects__arrow">↗</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* EXPERIENCE + CERTS (hidden until filled) ----------------------------- */}
      {(profile.experience.length > 0 || profile.certifications.length > 0) && (
        <section className="me-sec">
          <div className="me-wrap me-cv">
            {profile.experience.length > 0 && (
              <div>
                <p className="ttf-eyebrow">Experience</p>
                <ol className="me-timeline">
                  {profile.experience.map((e) => (
                    <li key={e.role + e.org} data-reveal>
                      <span className="me-timeline__period">{e.period}</span>
                      <h3>{e.role}</h3>
                      <p className="me-timeline__org">{e.org}</p>
                      {e.body && <p>{e.body}</p>}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {profile.certifications.length > 0 && (
              <div>
                <p className="ttf-eyebrow">Certifications</p>
                <ul className="me-certs">
                  {profile.certifications.map((c) => (
                    <li key={c.name} data-reveal><span>☁</span>{c.name}{c.year && <small>{c.year}</small>}</li>
                  ))}
                </ul>
                {profile.links.trailblazer && (
                  <a className="me-link" href={profile.links.trailblazer} target="_blank" rel="me noopener noreferrer">Verify on Trailblazer →</a>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* FAQ ------------------------------------------------------------------ */}
      <section className="me-sec me-faq">
        <div className="me-wrap me-short__grid">
          <div>
            <p className="ttf-eyebrow">Questions people ask</p>
            <h2 className="me-h2" data-split><SplitWords text="Good to know." /></h2>
          </div>
          <div>
            {profile.faq.map((f, i) => (
              <details key={f.q} className="me-qa" open={i === 0} data-reveal>
                <summary>{f.q}<i aria-hidden="true" /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA ------------------------------------------------------------------- */}
      <section className="me-cta">
        <div className="me-wrap">
          <p className="ttf-eyebrow">Say hello</p>
          <h2 className="me-cta__title" data-split><SplitWords text="Let's build something that holds up." /></h2>
          <div className="me-actions me-actions--center">
            <FiButton className="btn btn--gold" message="Hi Fi, I'd like to talk to Harsh about a Salesforce or AI project.">Ask Fi to set up a call</FiButton>
            <a className="btn btn--glass" href={`mailto:${profile.email}`}>Email</a>
            <a className="btn btn--glass" href={profile.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
          </div>
        </div>
      </section>
    </div>
  );
}
