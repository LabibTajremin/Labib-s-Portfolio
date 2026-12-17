import { FadeUp } from "@/components/site/fade-up";
import { profile, site } from "@/lib/content";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-line">
      <div className="container-page grid gap-12 py-20 md:py-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <FadeUp>
            <h2 id="about-title" className="eyebrow">
              About
            </h2>
          </FadeUp>
        </div>
        <div className="space-y-6 lg:col-span-8">
          {profile.about.map((p, i) => (
            <FadeUp key={p} delay={i * 0.1}>
              <p className="display-s text-fg">{p}</p>
            </FadeUp>
          ))}
          <dl className="!mt-12">
            {site.stack.map((s, i) => (
              <FadeUp key={s.area} delay={i * 0.06} variant="left">
                <div className="group grid gap-1 border-t border-line py-4 transition-colors hover:border-accent md:grid-cols-[160px_1fr] md:gap-8">
                  <dt className="text-sm font-medium transition-colors group-hover:text-accent">{s.area}</dt>
                  <dd className="text-[15px] text-muted transition-transform duration-300 group-hover:translate-x-1">{s.line}</dd>
                </div>
              </FadeUp>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
