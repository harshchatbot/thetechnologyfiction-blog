import { FiButton } from "@/components/fi/fi-button";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { FiAvatar } from "@/components/fi/fi-avatar";

/** End-of-article: ask Fi a follow-up, or join the newsletter. */
export function ArticleCta({ topic }: { topic: string }) {
  return (
    <aside className="article-cta" aria-label="Keep learning">
      <div className="article-cta__fi">
        <FiAvatar className="fi-av--lg" />
        <div>
          <p className="ttf-eyebrow">Stuck on something?</p>
          <p className="article-cta__title">Ask Fi what to learn next, or book a free intro call with the mentor.</p>
          <FiButton className="btn btn--gold mt-4" message={`I just read "${topic.slice(0, 120)}". What should I learn next?`}>Ask Fi</FiButton>
        </div>
      </div>
      <div className="article-cta__news">
        <p className="ttf-eyebrow">Inner Circle</p>
        <p className="article-cta__sub">One practical Salesforce email a week, at most.</p>
        <NewsletterForm source="article_end" layout="stack" buttonLabel="Join for free" />
      </div>
    </aside>
  );
}
