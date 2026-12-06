import Link from "next/link";
import { Container } from "@/components/layout/container";

/** Shared 404 body: a real 404 status plus a way back into the content. */
export function NotFoundContent() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-start justify-center gap-6 py-24">
      <p className="ttf-eyebrow">404 / Page not found</p>
      <h1 className="text-[clamp(2.8rem,6vw,5.5rem)] leading-[1] tracking-[-.03em]">
        This page took a different path.
      </h1>
      <p className="ttf-muted max-w-xl leading-8">
        The link may be old or the article may have moved. Search the journal or start with the free roadmap.
      </p>
      <form action="/blog" method="get" role="search" className="flex w-full max-w-xl flex-col gap-3 sm:flex-row">
        <label htmlFor="ttf-404-search" className="sr-only">Search articles</label>
        <input
          id="ttf-404-search"
          name="q"
          type="search"
          placeholder="Search Apex, Flow, interview prep..."
          className="min-h-12 min-w-0 flex-1 border bg-transparent px-4 text-inherit"
          style={{ borderColor: "var(--line)" }}
        />
        <button type="submit" className="ttf-button">Search</button>
      </form>
      <div className="flex flex-wrap gap-6 text-sm">
        <Link href="/roadmap" className="ttf-gold underline underline-offset-8">Free roadmap</Link>
        <Link href="/blog" className="ttf-gold underline underline-offset-8">All articles</Link>
        <Link href="/" className="ttf-gold underline underline-offset-8">Home</Link>
      </div>
    </Container>
  );
}
