import { postCanonicalUrl } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/utils/format";
import { siteConfig } from "@/lib/content/site-config";
import type { Category, Post } from "@/types/content";
import { profile, profileSameAs } from "@/lib/content/profile";

export const PERSON_ID = () => absoluteUrl(`${profile.slug}#person`);
export const ORG_ID = () => absoluteUrl("/#organization");

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID(),
    name: siteConfig.organizationName,
    url: siteConfig.siteUrl,
    logo: absoluteUrl(siteConfig.organizationLogo || "/"),
    founder: { "@type": "Person", "@id": PERSON_ID(), name: profile.name, url: absoluteUrl(profile.slug) }
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.siteName,
    url: siteConfig.siteUrl,
    description: siteConfig.siteDescription
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path)
    }))
  };
}

export function articleJsonLd(post: Post) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.featuredImage?.url ? [post.featuredImage.url] : undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: isOwner(post.author.name)
      ? { "@type": "Person", "@id": PERSON_ID(), name: profile.name, url: absoluteUrl(profile.slug) }
      : { "@type": "Person", name: post.author.name, description: post.author.role },
    publisher: {
      "@type": "Organization",
      name: siteConfig.organizationName,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl(siteConfig.organizationLogo || "/")
      }
    },
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    url: postCanonicalUrl(post),
    articleSection: post.category.name,
    keywords: post.tags.map((tag) => tag.name).join(", "),
    inLanguage: "en",
    wordCount: post.content
      .map((node) => {
        switch (node.type) {
          case "paragraph":
          case "heading":
          case "blockquote":
            return node.text;
          case "bulletList":
          case "orderedList":
            return node.items.join(" ");
          case "codeBlock":
            return node.code;
          case "callout":
            return `${node.title} ${node.body}`;
          case "image":
            return `${node.alt} ${node.caption || ""}`;
          case "video":
            return `${node.title} ${node.caption || ""}`;
          default:
            return "";
        }
      })
      .join(" ")
      .split(/\s+/)
      .filter(Boolean).length
  };
}

export function categoryJsonLd(category: Category, postsCount: number) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${category.name} Articles`,
    description: category.description,
    url: absoluteUrl(`/category/${category.slug}`),
    isPartOf: absoluteUrl("/blog"),
    numberOfItems: postsCount
  };
}

/** Posts imported from WordPress use several spellings of the owner's name. */
export function isOwner(name?: string) {
  const n = (name || "").toLowerCase();
  return n.includes("harsh") || n.includes("nirwan") || n === "admin" || n === "the technology fiction";
}

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID(),
    name: profile.name,
    alternateName: profile.alternateNames,
    givenName: "Harshveer Singh",
    familyName: "Nirwan",
    jobTitle: [profile.jobTitle, `${profile.currentRole.title}, ${profile.currentRole.org}`],
    description: profile.summary,
    image: absoluteUrl(profile.image),
    url: absoluteUrl(profile.slug),
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location.city,
      addressRegion: profile.location.region,
      addressCountry: "IN"
    },
    nationality: { "@type": "Country", name: "India" },
    knowsAbout: profile.knowsAbout,
    worksFor: [
      { "@type": "Organization", name: profile.currentRole.org, url: profile.currentRole.url },
      { "@type": "Organization", "@id": ORG_ID(), name: siteConfig.organizationName, url: siteConfig.siteUrl },
      { "@type": "Organization", name: "TechFi Labs", url: profile.links.techfiLabs }
    ],
    hasCredential: profile.certifications.length
      ? profile.certifications.map((c) => ({
          "@type": "EducationalOccupationalCredential",
          name: c.name,
          credentialCategory: "certification",
          recognizedBy: { "@type": "Organization", name: "Salesforce" }
        }))
      : undefined,
    sameAs: profileSameAs()
  };
}

export function profilePageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absoluteUrl(profile.slug),
    name: `${profile.name}, ${profile.jobTitle}`,
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", name: siteConfig.siteName, url: siteConfig.siteUrl },
    mainEntity: { "@id": PERSON_ID() }
  };
}

export function faqJsonLd(items: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a }
    }))
  };
}
