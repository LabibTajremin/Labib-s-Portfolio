import Image from "next/image";
import { ButtonLink } from "@/components/site/button";
import { SocialRow } from "@/components/site/socials";
import { initials, profile, projects, site, visibleSocials } from "@/lib/content";

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className="rise-word" style={{ "--i": i } as React.CSSProperties}>
          {w}&nbsp;
        </span>
      ))}
    </>
  );
}

export function Hero() {
  const tech = Array.from(new Set(projects.flatMap((p) => p.stack))).slice(0, 28);
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="container-page grid items-center gap-14 pb-16 pt-14 md:pt-24 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-8">
          <p className="rise-in inline-flex items-center gap-2 rounded-full border border-line bg-bg px-3 py-1.5 text-[13px] font-medium">
            <span className="pulse-dot h-2 w-2 rounded-full bg-accent" aria-hidden />
            {profile.availability}
          </p>
          <h1 id="hero-title" className="display-xl mt-7 max-w-[19ch] text-balance">
            <Words text={profile.headline} />
          </h1>
          <p className="rise-in mt-6 max-w-xl text-base leading-relaxed text-muted md:mt-8 md:text-lg" style={{ "--d": "0.5s" } as React.CSSProperties}>
            {profile.intro}
          </p>
          <div className="rise-in mt-8 flex flex-wrap items-center gap-3" style={{ "--d": "0.65s" } as React.CSSProperties}>
            <ButtonLink href="#work" arrow>
              See my work
            </ButtonLink>
            <ButtonLink href="#contact" variant="secondary">
              Book a call
            </ButtonLink>
            <SocialRow links={visibleSocials} className="ml-1" />
          </div>
        </div>

        <div className="rise-in lg:col-span-4" style={{ "--d": "0.3s" } as React.CSSProperties}>
          <div className="group relative mx-auto w-full max-w-[260px] sm:max-w-[340px]">
            <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-[2rem] border border-accent/40 transition-transform duration-500 group-hover:translate-x-5 group-hover:translate-y-5" aria-hidden />
            <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-line bg-surface lg:aspect-[4/5]">
              {profile.photo ? (
                <Image
                  src={profile.photo}
                  alt={profile.name}
                  fill
                  priority
                  sizes="340px"
                  unoptimized={profile.photo.startsWith("http")}
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              ) : (
                <div className="grid h-full place-items-center">
                  <span className="font-serif text-[5.5rem] leading-none sm:text-[7rem] tracking-tight text-accent transition-transform duration-700 group-hover:scale-110">
                    {initials(profile.name)}
                  </span>
                </div>
              )}
              <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-line bg-bg/95 px-4 py-3">
                <p className="text-sm font-medium">{profile.name}</p>
                <p className="text-[13px] text-muted">
                  {profile.title} &middot; {profile.location}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page flex flex-wrap items-baseline gap-x-8 gap-y-2 pb-10">
        <span className="text-sm text-muted">Worked at</span>
        {site.experience.map((e) => (
          <span key={e.id} className="font-serif text-lg text-muted transition-colors hover:text-fg md:text-xl">
            {e.company}
          </span>
        ))}
      </div>

      <div className="marquee overflow-hidden border-y border-line bg-surface py-4" aria-label="Technologies I use">
        <ul className="marquee-track flex w-max gap-10 whitespace-nowrap">
          {[...tech, ...tech].map((t, i) => (
            <li key={i} aria-hidden={i >= tech.length} className="flex items-center gap-10 font-serif text-xl text-muted md:text-2xl">
              {t}
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
