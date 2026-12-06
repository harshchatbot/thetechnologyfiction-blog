import { InnerCircleSignup } from "@/components/layout/inner-circle-signup";

const TOPICS = ["Apex", "Flows", "LWC", "Agentforce", "Data Cloud", "Security", "Integrations", "Interview prep", "Admin", "OmniStudio"];

/** Topic marquee and the newsletter. */
export function Closing() {
  const row = [...TOPICS, ...TOPICS];
  return (
    <section className="cl theme-charcoal" aria-label="Topics and newsletter">
      <div className="cl-marquee" aria-hidden="true">
        <div className="cl-marquee__track">
          {row.map((t, i) => (
            <span key={i}>{t}<i>✦</i></span>
          ))}
        </div>
      </div>
      <div className="cl-inner" data-reveal>
        <InnerCircleSignup />
      </div>
    </section>
  );
}
