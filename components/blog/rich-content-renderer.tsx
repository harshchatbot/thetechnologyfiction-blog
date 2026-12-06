import { cn } from "@/lib/utils/cn";
import { ExternalImage } from "@/components/blog/external-image";
import { LinkifiedText } from "@/components/blog/linkified-text";
import type { RichTextNode } from "@/types/content";

export function RichContentRenderer({ content }: { content: RichTextNode[] }) {
  return (
    <div id="article-content" className="prose-article space-y-6 sm:space-y-7">
      {content.map((node, index) => {
        switch (node.type) {
          case "paragraph":
            return (
              <p
                key={index}
                className="break-words text-base leading-8 text-ink sm:text-lg"
                style={{
                  textAlign: node.align || "left",
                  color: node.color || undefined
                }}
              >
                <LinkifiedText text={node.text} />
              </p>
            );
          case "heading":
            if (node.level === 2) {
              return (
                <h2
                  key={index}
                  id={node.id}
                  className="scroll-mt-28 pt-6 text-[1.9rem] font-normal leading-[1.1] text-ink sm:pt-8 sm:text-[2.4rem]"
                  style={{
                    textAlign: node.align || "left",
                    color: node.color || undefined
                  }}
                >
                  {node.text}
                </h2>
              );
            }
            return (
              <h3
                key={index}
                id={node.id}
                className="scroll-mt-28 pt-4 text-[1.45rem] font-normal leading-tight text-ink sm:text-[1.8rem]"
                style={{
                  textAlign: node.align || "left",
                  color: node.color || undefined
                }}
              >
                {node.text}
              </h3>
            );
          case "bulletList":
            return (
              <ul
                key={index}
                className="space-y-3 pl-5 text-base leading-8 text-ink sm:pl-6 sm:text-lg"
                style={{ color: node.color || undefined }}
              >
                {node.items.map((item) => (
                  <li key={item} className="list-disc">
                    <LinkifiedText text={item} />
                  </li>
                ))}
              </ul>
            );
          case "orderedList":
            return (
              <ol
                key={index}
                className="space-y-3 pl-5 text-base leading-8 text-ink sm:pl-6 sm:text-lg"
                style={{ color: node.color || undefined }}
              >
                {node.items.map((item) => (
                  <li key={item} className="list-decimal">
                    <LinkifiedText text={item} />
                  </li>
                ))}
              </ol>
            );
          case "blockquote":
            return (
              <blockquote
                key={index}
                className="border border-border bg-[var(--card)] p-4 text-lg leading-8 text-ink sm:rounded-[2rem] sm:p-6 sm:text-xl"
                style={{
                  textAlign: node.align || "left",
                  color: node.color || undefined
                }}
              >
                <p>
                  <LinkifiedText text={node.text} />
                </p>
                {node.citation && (
                  <footer className="mt-4 text-sm uppercase tracking-[0.18em] text-steel">
                    {node.citation}
                  </footer>
                )}
              </blockquote>
            );
          case "codeBlock":
            return (
              <pre
                key={index}
                className="overflow-x-auto rounded-[1.5rem] bg-slate-950 p-4 text-xs leading-7 text-slate-100 sm:rounded-[2rem] sm:p-5 sm:text-sm"
              >
                <code>{node.code}</code>
              </pre>
            );
          case "image":
            return (
              <figure key={index} className="space-y-3">
                <div className="overflow-hidden rounded-[1.5rem] border border-border bg-[var(--card)] p-2 sm:rounded-[2rem] sm:p-4">
                  <ExternalImage
                    src={node.src}
                    alt={node.alt}
                    loading="lazy"
                    className="mx-auto h-auto max-h-[60vh] w-full rounded-[1rem] object-contain sm:max-h-[70vh] sm:rounded-[1.25rem]"
                  />
                </div>
                {node.caption && (
                  <figcaption className="text-sm leading-6 text-steel">{node.caption}</figcaption>
                )}
              </figure>
            );
          case "video":
            return (
              <figure key={index} className="space-y-3">
                <div className="overflow-hidden rounded-[1.5rem] border border-border bg-[var(--card)] p-2 sm:rounded-[2rem] sm:p-4">
                  <video
                    src={node.src}
                    controls
                    preload="metadata"
                    playsInline
                    className="mx-auto h-auto max-h-[60vh] w-full rounded-[1rem] bg-black object-contain sm:max-h-[70vh] sm:rounded-[1.25rem]"
                  />
                </div>
                <figcaption className="space-y-1">
                  <p className="text-base font-medium text-ink">{node.title}</p>
                  {node.caption ? (
                    <p className="text-sm text-steel">{node.caption}</p>
                  ) : null}
                </figcaption>
              </figure>
            );
          case "callout":
            return (
              <div
                key={index}
                className={cn(
                  "rounded-[1.5rem] border p-4 sm:rounded-[2rem] sm:p-6",
                  node.tone === "info" && "border-border bg-[var(--card)]",
                  node.tone === "warning" && "border-border bg-[var(--card)]",
                  node.tone === "success" && "border-border bg-[var(--card)]"
                )}
              >
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-steel">
                  {node.title}
                </p>
                <p className="mt-3 text-base leading-7 text-ink">{node.body}</p>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
