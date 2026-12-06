import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleHero } from "@/components/blog/article-hero";
import { CommentSection } from "@/components/blog/comment-section";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { RelatedPosts } from "@/components/blog/related-posts";
import { RichContentRenderer } from "@/components/blog/rich-content-renderer";
import { SocialShare } from "@/components/blog/social-share";
import { TableOfContents } from "@/components/blog/table-of-contents";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/layout/json-ld";
import { Card } from "@/components/ui/card";
import { ArticleCta } from "@/components/blog/article-cta";
import { getPostPageData, getPublishedPosts } from "@/lib/content/repository";
import { buildPostMetadata } from "@/lib/seo/metadata";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";

// Cached and refreshed every 10 minutes; publishing from /admin revalidates immediately.
export const revalidate = 600;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPostPageData(slug);
  if (!data) return {};
  return buildPostMetadata(data.post);
}

export default async function BlogPostPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPostPageData(slug);

  if (!data) notFound();

  const { post, toc, comments, relatedPosts, previousPost, nextPost } = data;

  return (
    <div className="theme-paper pb-20">
      <ReadingProgress />
      <Container className="pt-10 sm:pt-14 lg:pt-16">
        <JsonLd data={articleJsonLd(post)} />
        <JsonLd
          data={breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` }
          ])}
        />

        <ArticleHero post={post} />

        <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-10">
          <div className="min-w-0 space-y-6 sm:space-y-8">
            <div className="lg:hidden">
              <TableOfContents items={toc} />
            </div>
            <RichContentRenderer content={post.content} />
            <ArticleCta topic={post.title} />
            <Card className="overflow-hidden p-4 sm:p-6">
              <SocialShare slug={post.slug} title={post.title} />
            </Card>
            <CommentSection post={post} comments={comments} />
            <div className="grid gap-4 md:grid-cols-2">
              {previousPost ? (
                <Link href={`/blog/${previousPost.slug}`} className="ttf-card p-4 transition hover:border-accent sm:p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-steel">Previous article</p>
                  <p className="mt-3 text-base font-semibold leading-7 text-ink sm:text-lg">{previousPost.title}</p>
                </Link>
              ) : (
                <div />
              )}
              {nextPost && (
                <Link href={`/blog/${nextPost.slug}`} className="ttf-card p-4 transition hover:border-accent sm:p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-steel">Next article</p>
                  <p className="mt-3 text-base font-semibold leading-7 text-ink sm:text-lg">{nextPost.title}</p>
                </Link>
              )}
            </div>
            <RelatedPosts posts={relatedPosts} />
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-28 space-y-6">
              <TableOfContents items={toc} />
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
