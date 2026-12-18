import Image from "next/image";
import { Star } from "lucide-react";
import { FadeUp } from "@/components/site/fade-up";
import type { Testimonial } from "@/types";
import { cn } from "@/lib/utils";

export const shownTestimonials = (list?: Testimonial[]) => (list ?? []).filter((t) => t.approved && t.quote);

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} aria-hidden className={cn("h-4 w-4", i <= rating ? "fill-accent text-accent" : "text-line-strong")} />
      ))}
    </span>
  );
}

/**
 * The client's mark beside their name: their uploaded logo on a light tile
 * (light in both themes, so the logo keeps its real colours), or the first
 * letter of the company when there is no logo.
 */
export function ClientMark({ t, size = "md" }: { t: Testimonial; size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-10 w-10" : "h-11 w-11";
  if (t.logo) {
    return (
      <span aria-hidden className={cn("grid shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-white p-1.5 dark:border-transparent dark:bg-[#F6F4EF]", box)}>
        <Image src={t.logo} alt="" width={88} height={88} sizes="44px" className="h-full w-full object-contain" />
      </span>
    );
  }
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-full bg-accent font-serif text-on-accent", box, size === "sm" ? "text-base" : "text-lg")}>
      {(t.company || t.author).charAt(0)}
    </span>
  );
}

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Client quotes for one project. Only approved ones are shown. */
export function Testimonials({ items }: { items?: Testimonial[] }) {
  const list = shownTestimonials(items);
  if (!list.length) return null;
  return (
    <section aria-labelledby="testimonials-title" className="container-page pt-16 md:pt-24">
      <FadeUp>
        <h2 id="testimonials-title" className="eyebrow">
          {list.length > 1 ? "What clients say" : "What the client says"}
        </h2>
      </FadeUp>
      <div className={cn("mt-8 grid gap-6", list.length > 1 && "lg:grid-cols-2")}>
        {list.map((t, i) => (
          <FadeUp key={t.company + i} delay={i * 0.12} className="h-full">
            <figure className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface p-7 transition duration-500 hover:-translate-y-1 hover:border-accent/40 md:p-10">
              <span aria-hidden className="pointer-events-none absolute right-6 top-2 font-serif text-[9rem] leading-none text-accent/10 transition-transform duration-700 group-hover:-translate-y-1">
                &ldquo;
              </span>
              <Stars rating={t.rating} />
              <blockquote className="relative mt-6 flex-1 font-serif text-xl leading-snug md:text-2xl">
                <p>&ldquo;{t.quote}&rdquo;</p>
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-4 border-t border-line pt-5">
                <ClientMark t={t} />
                <span className="text-sm">
                  <span className="block font-medium">{[t.author, t.company].filter(Boolean).join(", ")}</span>
                  <span className="block text-muted">
                    {t.role ? `${t.role} \u00b7 ` : ""}
                    {t.url ? (
                      <a href={t.url} target="_blank" rel="noopener noreferrer" className="link-accent">
                        {host(t.url)} &#8599;
                      </a>
                    ) : (
                      "Client"
                    )}
                  </span>
                </span>
              </figcaption>
            </figure>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
