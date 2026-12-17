"use client";

import Image from "next/image";
import {
  AIAutomationPreview,
  AcademicLabPreview,
  DecentralizedDeliveryPreview,
  EcommerceSaasPreview,
  HRSolutionPreview,
  MaapkathiStudioPreview,
  RootLogicCommercePreview
} from "@/components/project-previews";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";
import { Gallery } from "@/components/site/gallery";

/** Illustrative previews, used until real screenshots can be shown. */
const previews: Record<string, () => JSX.Element> = {
  "root-logic-commerce": RootLogicCommercePreview,
  "studio-profile": MaapkathiStudioPreview,
  "academic-lab-platform": AcademicLabPreview,
  "decentralized-delivery": DecentralizedDeliveryPreview,
  "ecommerce-saas": EcommerceSaasPreview,
  "hr-solution": HRSolutionPreview,
  "ai-automation": AIAutomationPreview
};

/** Caption under every illustrative preview. */
export function illustrativeNote(project: Project) {
  return project.context === "own"
    ? "Illustrative preview, not an actual screenshot."
    : "Illustrative preview, not an actual screenshot. This is client work, so the real dashboards stay private for security reasons.";
}

/** Typographic stand-in for projects with no screenshots or preview yet. */
function Placeholder({ project }: { project: Project }) {
  return (
    <div className="group/ph relative flex aspect-[16/11] flex-col justify-between overflow-hidden rounded-3xl border border-line bg-surface p-6 md:p-10">
      <span className="eyebrow">{project.kind}</span>
      <span className="line-clamp-3 break-words font-serif text-4xl leading-[1.02] tracking-tight transition-transform duration-700 group-hover/ph:-translate-y-1 md:text-5xl">
        {project.title}
      </span>
      <ul className="flex flex-wrap gap-2">
        {project.stack.slice(0, 5).map((s) => (
          <li key={s} className="rounded-full border border-line bg-elevated px-2.5 py-1 text-[13px] text-muted">
            {s}
          </li>
        ))}
      </ul>
      <span
        aria-hidden
        className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-accent/30 transition-transform duration-700 group-hover/ph:scale-125"
      />
    </div>
  );
}

/**
 * Media for a project: the coverflow gallery when real screenshots exist,
 * otherwise the illustrative preview (captioned), otherwise a typographic card.
 */
export function ProjectMedia({
  project,
  priority = false,
  compact = false
}: {
  project: Project;
  priority?: boolean;
  compact?: boolean;
}) {
  const shots = project.screenshots ?? [];
  if (shots.length > 1 && compact) {
    return <Gallery images={shots} label={project.title} passive />;
  }
  if (shots.length && !compact) {
    return (
      <figure>
        <Gallery images={shots} label={project.title} priority={priority} />
        {project.screenshotNote && <figcaption className="mt-3 text-center text-[13px] leading-snug text-muted">{project.screenshotNote}</figcaption>}
      </figure>
    );
  }
  if (shots.length) {
    const s = shots[0]!;
    return (
      <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-line bg-surface">
        {s.kind === "video" ? (
          <video src={s.src} poster={s.poster} muted loop autoPlay playsInline aria-label={s.alt} className="h-full w-full object-cover object-top" />
        ) : (
          <Image
            src={s.src}
            alt={s.alt}
            fill
            sizes="(min-width: 1024px) 380px, 90vw"
            className={cn("transition-transform duration-700 group-hover:scale-[1.04]", s.device === "phone" ? "object-contain py-4" : "object-cover object-top")}
          />
        )}
      </div>
    );
  }

  const Preview = previews[project.id];
  if (!Preview) return <Placeholder project={project} />;
  return (
    <figure>
      <div
        className={cn(
          "relative overflow-hidden rounded-3xl border border-line",
          compact ? "aspect-[16/11]" : "aspect-[4/3] lg:aspect-[16/12]"
        )}
        role="img"
        aria-label={`Illustrative preview of ${project.title}`}
      >
        <div className="pointer-events-none absolute inset-0 select-none transition-transform duration-700 group-hover:scale-[1.03]" aria-hidden>
          <Preview />
        </div>
      </div>
      <figcaption className="mt-3 text-[13px] leading-snug text-muted">{illustrativeNote(project)}</figcaption>
    </figure>
  );
}
