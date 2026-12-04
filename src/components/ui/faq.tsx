import { ChevronDown } from "lucide-react";
import { faqLd, ldJson, type Faq } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section";

/** Visible FAQ (answer-first copy) + matching FAQPage JSON-LD. */
export function FaqSection({ title = "أسئلة شائعة", subtitle, faqs, className }: { title?: string; subtitle?: string; faqs: Faq[]; className?: string }) {
  if (!faqs.length) return null;
  return (
    <section className={cn(className)} aria-labelledby="faq-heading">
      <SectionHeading title={title} subtitle={subtitle} id="faq-heading" />
      <div className="divide-y divide-ink-100 overflow-hidden rounded-card bg-surface ring-1 ring-ink-200/60">
        {faqs.map((f) => (
          <details key={f.q} className="group px-4 sm:px-6">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[15px] font-semibold text-ink-900 [&::-webkit-details-marker]:hidden">
              <h3>{f.q}</h3>
              <ChevronDown className="size-5 shrink-0 text-ink-400 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <p className="pb-4 text-[15px] leading-7 text-ink-600">{f.a}</p>
          </details>
        ))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(faqLd(faqs)) }} />
    </section>
  );
}
