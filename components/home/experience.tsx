import Image from "next/image";
import { FadeUp } from "@/components/site/fade-up";
import { site } from "@/lib/content";

export function Experience() {
  const rows = [
    ...site.experience.map((e) => ({ key: e.id, period: e.period, org: e.company, detail: `${e.role} \u00b7 ${e.summary}`, logo: e.logo })),
    ...site.education.map((e) => ({ key: e.school, period: e.period, org: e.school, detail: `${e.degree} \u00b7 ${e.grade}`, logo: e.logo }))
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
              {r.logo && (
                <span aria-hidden className="pointer-events-none absolute inset-y-2 right-0 w-[min(42%,320px)] opacity-0 transition-opacity duration-700 group-hover:opacity-[0.09] dark:group-hover:opacity-[0.12]">
                  <Image src={r.logo} alt="" fill sizes="320px" loading="eager" className="object-contain object-right grayscale mix-blend-multiply dark:mix-blend-screen dark:invert" />
                </span>
              )}
              <span aria-hidden className="absolute left-0 top-[-1px] h-px w-0 bg-accent transition-all duration-700 group-hover:w-full" />
              <span className="relative text-sm text-muted">{r.period}</span>
              <span className="relative display-s transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent">{r.org}</span>
              <span className="relative text-[15px] leading-relaxed text-muted">{r.detail}</span>
            </div>
          </FadeUp>
        ))}
      </ol>
    </section>
  );
}
