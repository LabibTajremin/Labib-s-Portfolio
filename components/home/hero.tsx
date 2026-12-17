import { ButtonLink } from "@/components/site/button";
import { personalInfo } from "@/data/personalInfo";
import { experience } from "@/data/experience";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="container-page pb-20 pt-16 md:pb-28 md:pt-28">
      <h1 id="hero-title" className="display-xl max-w-[16ch] text-balance md:max-w-[19ch]">
        {personalInfo.headline}
      </h1>
      <p className="mt-6 max-w-xl text-base leading-relaxed text-muted md:mt-8 md:text-lg">{personalInfo.intro}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="#work">See my work</ButtonLink>
        <ButtonLink href="#contact" variant="secondary">
          Book a call
        </ButtonLink>
      </div>
      <div className="mt-14 flex flex-wrap items-baseline gap-x-8 gap-y-2 md:mt-20">
        <span className="text-sm text-muted">Worked at</span>
        {experience.map((e) => (
          <span key={e.id} className="font-serif text-lg text-muted md:text-xl">
            {e.company}
          </span>
        ))}
      </div>
    </section>
  );
}
