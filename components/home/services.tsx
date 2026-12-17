import { FadeUp } from "@/components/site/fade-up";
import { site } from "@/lib/content";

export function Services() {
  return (
    <>
      <section id="services" aria-labelledby="services-title" className="bg-surface">
        <div className="container-page py-20 md:py-28">
          <FadeUp>
            <h2 id="services-title" className="eyebrow">
              Services
            </h2>
            <p className="display-l mt-3 max-w-[22ch]">What I can build for you.</p>
          </FadeUp>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {site.services.map((s, i) => (
              <FadeUp as="li" key={s.id} delay={i * 0.08}>
                <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-elevated p-6 transition duration-500 hover:-translate-y-2 hover:border-accent/50 hover:shadow-[0_24px_50px_-30px_rgb(var(--shadow)/0.5)]">
                  <span className="font-serif text-4xl text-highlight transition-colors duration-500 group-hover:text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="display-s mt-6">{s.title}</h3>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{s.description}</p>
                  <p className="mt-6 border-t border-line pt-4 text-sm font-medium">{s.startingPrice || "Price on request"}</p>
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
                </div>
              </FadeUp>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="process-title" className="container-page py-20 md:py-28">
        <FadeUp>
          <h2 id="process-title" className="eyebrow">
            How I work
          </h2>
        </FadeUp>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {site.process.map((step, i) => (
            <FadeUp as="li" key={step.title} delay={i * 0.1} className="group relative border-t border-line pt-5">
              <span aria-hidden className="absolute left-0 top-[-1px] h-px w-0 bg-accent transition-all duration-700 group-hover:w-full" />
              <span className="inline-block font-serif text-3xl text-accent transition-transform duration-500 group-hover:-translate-y-1">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-medium">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
            </FadeUp>
          ))}
        </ol>
      </section>
    </>
  );
}
