import { FadeUp } from "@/components/site/fade-up";
import { personalInfo } from "@/data/personalInfo";
import { stack } from "@/data/skills";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-line">
      <div className="container-page grid gap-12 py-20 md:py-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="about-title" className="eyebrow">
            About
          </h2>
        </div>
        <FadeUp className="space-y-6 lg:col-span-8">
          {personalInfo.about.map((p) => (
            <p key={p} className="display-s text-fg">
              {p}
            </p>
          ))}
          <dl className="!mt-12">
            {stack.map((s) => (
              <div key={s.area} className="grid gap-1 border-t border-line py-4 md:grid-cols-[160px_1fr] md:gap-8">
                <dt className="text-sm font-medium">{s.area}</dt>
                <dd className="text-[15px] text-muted">{s.line}</dd>
              </div>
            ))}
          </dl>
        </FadeUp>
      </div>
    </section>
  );
}
