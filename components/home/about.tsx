import { FadeUp } from "@/components/site/fade-up";
import { profile } from "@/lib/content";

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
        </div>
      </div>
    </section>
  );
}
