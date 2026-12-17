import { FadeUp } from "@/components/site/fade-up";
import { process, services } from "@/data/services";

export function Services() {
  return (
    <>
      <section id="services" aria-labelledby="services-title" className="bg-surface">
        <div className="container-page py-20 md:py-28">
          <h2 id="services-title" className="eyebrow">
            Services
          </h2>
          <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {services.map((s, i) => (
              <li key={s.id}>
                <FadeUp delay={i * 0.05}>
                  <h3 className="display-s">{s.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.description}</p>
                  <p className="mt-4 text-sm font-medium">{s.startingPrice ?? "Price on request"}</p>
                </FadeUp>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="process-title" className="container-page py-20 md:py-28">
        <h2 id="process-title" className="eyebrow">
          How I work
        </h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((step, i) => (
            <li key={step.title} className="border-t border-line pt-5">
              <span className="font-serif text-3xl text-accent">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 font-medium">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
