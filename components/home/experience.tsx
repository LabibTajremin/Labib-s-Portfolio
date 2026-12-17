import { FadeUp } from "@/components/site/fade-up";
import { site } from "@/lib/content";

export function Experience() {
  const rows = [
    ...site.experience.map((e) => ({ key: e.id, period: e.period, org: e.company, detail: `${e.role} \u00b7 ${e.summary}` })),
    ...site.education.map((e) => ({ key: e.school, period: e.period, org: e.school, detail: `${e.degree} \u00b7 ${e.grade}` }))
  ];
  return (
    <section id="experience" aria-labelledby="experience-title" className="container-page pb-20 md:pb-28">
      <FadeUp>
        <h2 id="experience-title" className="eyebrow">
          Experience
        </h2>
      </FadeUp>
      <ol className="mt-6">
        {rows.map((r, i) => (
          <FadeUp as="li" key={r.key} delay={i * 0.06}>
            <div className="group relative grid gap-1 border-t border-line py-6 transition-colors md:grid-cols-[180px_minmax(0,1fr)_minmax(0,1.4fr)] md:items-baseline md:gap-8">
              <span aria-hidden className="absolute left-0 top-[-1px] h-px w-0 bg-accent transition-all duration-700 group-hover:w-full" />
              <span className="text-sm text-muted">{r.period}</span>
              <span className="display-s transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent">{r.org}</span>
              <span className="text-[15px] leading-relaxed text-muted">{r.detail}</span>
            </div>
          </FadeUp>
        ))}
      </ol>
    </section>
  );
}
