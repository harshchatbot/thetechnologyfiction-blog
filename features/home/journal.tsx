"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Post } from "@/types/content";
import { ExternalImage } from "@/components/blog/external-image";
import { editorialTopic } from "@/lib/content/editorial-topics";
import { formatDate } from "@/lib/utils/format";
import { SplitWords } from "@/components/layout/split-words";

/** Featured story plus an editorial index; on desktop a preview image follows the cursor. */
export function Journal({ posts }: { posts: Post[] }) {
  const [featured, ...rest] = posts;
  const list = rest.slice(0, 5);
  const previewRef = useRef<HTMLLIElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const p = pos.current;
      p.x += (p.tx - p.x) * 0.15;
      p.y += (p.ty - p.y) * 0.15;
      if (previewRef.current) previewRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%,-50%) rotate(${(p.tx - p.x) * 0.04}deg)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!featured) return null;
  const hovered = hover !== null ? list[hover] : null;

  return (
    <section className="jn theme-paper float" aria-labelledby="jn-title">
      <div className="jn-inner">
        <div className="jn-head">
          <div>
            <p className="ttf-eyebrow">The journal</p>
            <h2 id="jn-title" data-split><SplitWords text="Notes from real projects." /></h2>
          </div>
          <Link href="/blog" className="jn-all">All articles <span aria-hidden="true">↗</span></Link>
        </div>

        <div className="jn-grid">
          <Link href={`/blog/${featured.slug}`} className="jn-feature" data-reveal>
            {featured.featuredImage && (
              <span className="jn-feature__img">
                <ExternalImage src={featured.featuredImage.url} alt={featured.featuredImage.alt || featured.title} className="h-full w-full object-cover" />
              </span>
            )}
            <span className="ttf-eyebrow">{editorialTopic(featured)} · {formatDate(featured.publishedAt)}</span>
            <span className="jn-feature__title">{featured.title}</span>
            <span className="jn-feature__ex">{featured.excerpt}</span>
          </Link>

          <ul
            className="jn-list"
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              pos.current.tx = e.clientX - rect.left;
              pos.current.ty = e.clientY - rect.top;
            }}
            onPointerLeave={() => setHover(null)}
          >
            {list.map((post, i) => (
              <li key={post.id} data-reveal>
                <Link href={`/blog/${post.slug}`} onPointerEnter={() => setHover(i)} onFocus={() => setHover(null)}>
                  <span className="jn-list__meta">{editorialTopic(post)} · {post.readingTime} min</span>
                  <span className="jn-list__title">{post.title}</span>
                  <span className="jn-list__arrow" aria-hidden="true">↗</span>
                </Link>
              </li>
            ))}
            <li ref={previewRef} className="jn-preview" data-show={hovered?.featuredImage ? "1" : "0"} aria-hidden="true">
              {hovered?.featuredImage && <ExternalImage src={hovered.featuredImage.url} alt="" className="h-full w-full object-cover" />}
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
