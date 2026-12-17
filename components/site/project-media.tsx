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
import type { Project, Screenshot } from "@/types";
import { cn } from "@/lib/utils";

/** Illustrative previews, used until real screenshots can be shown. */
const previews: Record<string, () => JSX.Element> = {
  "root-logic-commerce": RootLogicCommercePreview,
  maapkathi: MaapkathiStudioPreview,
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

export function hasMedia(project: Project) {
  return Boolean(project.screenshots?.length || previews[project.id]);
}

function BrowserFrame({ shot, priority, sizes }: { shot: Screenshot; priority?: boolean; sizes: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2" aria-hidden>
        <span className="h-2 w-2 rounded-full bg-line" />
        <span className="h-2 w-2 rounded-full bg-line" />
        <span className="h-2 w-2 rounded-full bg-line" />
      </div>
      <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} priority={priority} className="h-auto w-full" />
    </div>
  );
}

function PhoneFrame({ shot, sizes, className }: { shot: Screenshot; sizes: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[1.75rem] border-[6px] border-fg/90 bg-fg/90", className)}>
      <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} className="h-auto w-full rounded-[1.25rem]" />
    </div>
  );
}

/** Cover image for a project row/card: real screenshots if any, else the illustrative preview. */
export function ProjectCover({
  project,
  compact = false,
  priority = false
}: {
  project: Project;
  compact?: boolean;
  priority?: boolean;
}) {
  const shots = project.screenshots ?? [];
  if (shots.length) {
    const browser = shots.find((s) => s.device === "browser");
    const phone = shots.find((s) => s.device === "phone");
    return (
      <figure>
        <div className="group relative rounded-2xl bg-surface p-4 md:p-8">
          {browser && (
            <div className="transition-transform duration-500 group-hover:-translate-y-1">
              <BrowserFrame shot={browser} priority={priority} sizes="(min-width: 1024px) 560px, 92vw" />
            </div>
          )}
          {phone && !compact && (
            <PhoneFrame shot={phone} sizes="140px" className="absolute -bottom-4 right-4 w-[26%] max-w-[150px] md:right-8" />
          )}
        </div>
        {project.screenshotNote && (
          <figcaption className="mt-6 text-[13px] leading-snug text-muted">{project.screenshotNote}</figcaption>
        )}
      </figure>
    );
  }

  const Preview = previews[project.id];
  if (!Preview) return null;
  return (
    <figure>
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-line",
          compact ? "aspect-[16/11]" : "aspect-[4/3] lg:aspect-[16/12]"
        )}
        role="img"
        aria-label={`Illustrative preview of ${project.title}`}
      >
        <div className="pointer-events-none absolute inset-0 select-none" aria-hidden>
          <Preview />
        </div>
      </div>
      <figcaption className="mt-3 text-[13px] leading-snug text-muted">{illustrativeNote(project)}</figcaption>
    </figure>
  );
}

/** Screenshot gallery for a case study page. */
export function ProjectGallery({ project }: { project: Project }) {
  const shots = project.screenshots ?? [];
  if (!shots.length) return null;
  const browsers = shots.filter((s) => s.device === "browser");
  const phones = shots.filter((s) => s.device === "phone");
  return (
    <figure className="space-y-6">
      {browsers.map((s) => (
        <div key={s.src} className="rounded-2xl bg-surface p-4 md:p-10">
          <BrowserFrame shot={s} sizes="(min-width: 1200px) 1100px, 92vw" />
        </div>
      ))}
      {phones.length > 0 && (
        <div className="grid grid-cols-2 gap-4 rounded-2xl bg-surface p-4 md:grid-cols-4 md:gap-8 md:p-10">
          {phones.map((s) => (
            <PhoneFrame key={s.src} shot={s} sizes="(min-width: 768px) 240px, 45vw" />
          ))}
        </div>
      )}
      {project.screenshotNote && <figcaption className="text-[13px] text-muted">{project.screenshotNote}</figcaption>}
    </figure>
  );
}
