import { IraButton } from "@/components/ira/ira-button";
import { NewsletterForm } from "@/components/layout/newsletter-form";

/** End-of-article: ask Ira a follow-up, or join the newsletter. */
export function ArticleCta({ topic }: { topic: string }) {
  return (
    <aside className="article-cta" aria-label="Keep learning">
      <div className="article-cta__ira">
        <span className="ira-orb ira-orb--lg" aria-hidden="true"><i /></span>
        <div>
          <p className="ttf-eyebrow">Stuck on something?</p>
          <p className="article-cta__title">Ask Ira what to learn next, or book a free intro call with the mentor.</p>
          <IraButton className="btn btn--gold mt-4" message={`I just read "${topic.slice(0, 120)}". What should I learn next?`}>Ask Ira</IraButton>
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
