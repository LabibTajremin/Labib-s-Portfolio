import { experience } from "@/data/experience";
import { education } from "@/data/achievements";

export function Experience() {
  const rows = [
    ...experience.map((e) => ({ key: e.id, period: e.period, org: e.company, detail: `${e.role} \u00b7 ${e.summary}` })),
    ...education.map((e) => ({ key: e.school, period: e.period, org: e.school, detail: `${e.degree} \u00b7 ${e.grade}` }))
  ];
  return (
    <section id="experience" aria-labelledby="experience-title" className="container-page pb-20 md:pb-28">
      <h2 id="experience-title" className="eyebrow">
        Experience
      </h2>
      <ol className="mt-6">
        {rows.map((r) => (
          <li key={r.key} className="grid gap-1 border-t border-line py-6 md:grid-cols-[180px_minmax(0,1fr)_minmax(0,1.4fr)] md:items-baseline md:gap-8">
            <span className="text-sm text-muted">{r.period}</span>
            <span className="display-s">{r.org}</span>
            <span className="text-[15px] leading-relaxed text-muted">{r.detail}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
