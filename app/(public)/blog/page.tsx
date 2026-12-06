import Link from "next/link";
import type { Metadata } from "next";
import { ArticleCard } from "@/components/blog/article-card";
import { BlogSearchPanel } from "@/components/blog/blog-search-panel";
import { Container } from "@/components/layout/container";
import { getCategories, getPublishedPosts } from "@/lib/content/repository";
import { matchesEditorialTopic } from "@/lib/content/editorial-topics";
import { buildMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

const metadata = buildMetadata({
  title: "Blog | The Technology Fiction",
  description:
    "Explore Salesforce Admin and Developer tutorials, AI guides, interview preparation and career articles.",
  path: "/blog"
});

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ q?: string; tag?: string }> }): Promise<Metadata> {
  const { q, tag } = await searchParams;
  // Search and tag-filter URLs are navigation states, not distinct editorial landing pages.
  return q?.trim() || tag?.trim()
    ? { ...metadata, robots: { index: false, follow: true } }
    : metadata;
}

function normalizeQuery(value?: string) {
  return (value || "").trim().toLowerCase();
}

export default async function BlogPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; tag?: string }>;
}) {
  const { q, tag } = await searchParams;
  const [allPosts, allCategories] = await Promise.all([getPublishedPosts(), getCategories()]);

  const searchQuery = normalizeQuery(q);
  const selectedTag = normalizeQuery(tag);

  const filteredPosts = allPosts.filter((post) => {
    const tagMatches = !selectedTag || post.tags.some((item) => item.slug === selectedTag);

    if (!tagMatches) return false;
    if (!searchQuery) return true;
    const topicMatch = matchesEditorialTopic(post,searchQuery);
    if (topicMatch !== null) return topicMatch;

    const haystack = [
      post.title,
      post.subtitle,
      post.excerpt,
      post.category.name,
      ...post.tags.map((item) => item.name),
      ...post.content.flatMap((node) => {
        switch (node.type) {
          case "paragraph":
          case "heading":
          case "blockquote":
            return [node.text];
          case "bulletList":
          case "orderedList":
            return node.items;
          case "codeBlock":
            return [node.code];
          case "callout":
            return [node.title, node.body];
          case "image":
            return [node.alt, node.caption || ""];
          case "video":
            return [node.title, node.caption || ""];
          default:
            return [];
        }
      })
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(searchQuery);
  });

  return (
    <div className="page-paper">
      <section className="page-hero">
        <Container>
          <p className="ttf-eyebrow">The journal · Salesforce & beyond</p>
          <h1 className="mt-5 max-w-4xl text-[clamp(3.2rem,8vw,7.5rem)] leading-[.92] tracking-[-.03em]">Ideas worth <em className="text-[var(--gold-hi)]">building</em> on.</h1>
          <p className="mt-6 max-w-xl leading-8 text-[#c9c5ea]">Practical Salesforce tutorials, interview preparation, AI and career notes from real projects.</p>
          <div className="mt-10 max-w-3xl"><BlogSearchPanel categories={allCategories} defaultQuery={q || ""} selectedTag={tag || ""} /></div>
        </Container>
      </section>
      <div className="theme-paper pb-24">
        <Container className="pt-14 sm:pt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--line)" }}>
            <h2 className="text-4xl sm:text-6xl">{searchQuery ? `Results for “${q}”` : "Latest articles"}</h2>
            <span className="ttf-muted font-[var(--font-mono)] text-xs uppercase tracking-[.16em]">{filteredPosts.length} articles</span>
          </div>
          {filteredPosts.length ? (
            <div className="mt-10 grid gap-x-14 gap-y-10 md:grid-cols-2">{filteredPosts.map((post) => <div key={post.id} data-reveal><ArticleCard post={post} /></div>)}</div>
          ) : (
            <div className="py-16">
              <h3 className="text-4xl">No matching articles yet.</h3>
              <p className="ttf-muted mt-3">Try a broader term, or ask Ira what to read next.</p>
              <Link href="/blog" className="ttf-button mt-6">Clear filters</Link>
            </div>
          )}
        </Container>
      </div>
    </div>
  );
}
