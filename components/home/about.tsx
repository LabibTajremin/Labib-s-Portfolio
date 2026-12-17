import { FadeUp } from "@/components/site/fade-up";
import { profile, site } from "@/lib/content";

export function About() {
  const now = site.experience[0];
  const study = site.education[0];
  const facts = [
    { k: "Based in", v: profile.location },
    now && { k: "Currently", v: now.role, sub: now.company },
    study && { k: "Studied", v: study.degree, sub: study.school }
  ].filter(Boolean) as { k: string; v: string; sub?: string }[];
  const [lead, ...rest] = profile.about;

  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-line">
      <div className="container-page grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <FadeUp>
            <h2 id="about-title" className="eyebrow">
              About
            </h2>
            <p className="display-m mt-3 max-w-[16ch] [text-wrap:balance]">Who I am and how I work.</p>
          </FadeUp>
          <FadeUp delay={0.1}>
            <dl className="mt-10 max-w-sm">
              {facts.map((f) => (
                <div key={f.k} className="grid grid-cols-[96px_1fr] gap-4 border-t border-line py-3.5 text-[15px] last:border-b">
                  <dt className="text-muted">{f.k}</dt>
                  <dd>
                    <span className="block text-fg">{f.v}</span>
                    {f.sub && <span className="mt-1 block text-muted">{f.sub}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </FadeUp>
        </div>
        <div className="space-y-6 lg:col-span-7 lg:pt-8">
          {lead && (
            <FadeUp>
              <p className="font-serif text-[1.375rem] leading-[1.45] text-fg md:text-[1.625rem]">{lead}</p>
            </FadeUp>
          )}
          {rest.map((p, i) => (
            <FadeUp key={p} delay={(i + 1) * 0.1}>
              <p className="max-w-[62ch] text-[17px] leading-relaxed text-muted">{p}</p>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
