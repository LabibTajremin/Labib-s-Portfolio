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
              <span aria-hidden className="absolute left-0 top-[-1px] h-px w-0 bg-accent transition-all duration-700 group-hover:w-full" />
              <span className="relative text-sm text-muted">{r.period}</span>
              <span className="relative transition-transform duration-300 group-hover:translate-x-1">
                <OrgName name={r.org} logo={r.logo} />
              </span>
              <span className="relative text-[15px] leading-relaxed text-muted">{r.detail}</span>
            </div>
          </FadeUp>
        ))}
      </ol>
    </section>
  );
}

/**
 * The name, with the logo small and in colour right after its last word (the
 * two never wrap apart). The logo is hidden until the row is hovered on
 * pointer devices and always faintly there on touch screens, which have no
 * hover. The dark theme puts it on a light tile so dark marks stay visible.
 */
function OrgName({ name, logo }: { name: string; logo?: string }) {
  const plain = <span className="display-s transition-colors duration-300 group-hover:text-accent">{name}</span>;
  if (!logo) return plain;
  const cut = name.lastIndexOf(" ");
  const head = cut > 0 ? name.slice(0, cut + 1) : "";
  const last = name.slice(cut + 1);
  return (
    <span className="display-s transition-colors duration-300 group-hover:text-accent">
      {head}
      <span className="whitespace-nowrap">
        {last}
        <span
          aria-hidden
          className="pointer-events-none -my-2 ml-3 inline-flex h-9 -translate-x-1 align-middle opacity-0 transition duration-500 ease-out group-hover:translate-x-0 group-hover:opacity-75 motion-reduce:transition-none dark:rounded-md dark:bg-[#F6F4EF] dark:px-1.5 dark:py-1 dark:group-hover:opacity-90 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-60 dark:[@media(hover:none)]:opacity-80"
        >
          <Image src={logo} alt="" width={160} height={72} sizes="80px" loading="eager" className="h-full w-auto max-w-[5rem] object-contain" />
        </span>
      </span>
    </span>
  );
}
