import { NewsletterForm } from "@/components/layout/newsletter-form";

export function InnerCircleSignup({ source = "homepage" }: { source?: string }) {
  return (
    <div className="grid gap-8 md:grid-cols-2 md:items-center">
      <div>
        <p className="ttf-eyebrow">Free newsletter</p>
        <h2 className="mt-3 text-5xl sm:text-7xl">Inner Circle.</h2>
        <p className="ttf-muted mt-4 max-w-lg leading-7">
          Salesforce insights, practical projects, and career guidance. One email a week at most. Unsubscribe any time.
        </p>
      </div>
      <NewsletterForm source={source} />
    </div>
  );
}
