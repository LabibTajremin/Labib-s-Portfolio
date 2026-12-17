import Image from "next/image";
import { ArrowUpRight, AtSign, Briefcase, Facebook, Github, Globe, Instagram, Linkedin, MessageCircle, Twitter, Youtube } from "lucide-react";
import type { SocialId, SocialLink } from "@/types";
import { cn } from "@/lib/utils";

const ICONS: Record<SocialId, React.ComponentType<{ className?: string }>> = {
  linkedin: Linkedin,
  github: Github,
  facebook: Facebook,
  x: Twitter,
  instagram: Instagram,
  threads: AtSign,
  youtube: Youtube,
  whatsapp: MessageCircle,
  upwork: Briefcase,
  fiverr: Briefcase,
  website: Globe
};

export function SocialIcon({ id, className }: { id: SocialId; className?: string }) {
  const Icon = ICONS[id] ?? Globe;
  return <Icon className={className} aria-hidden />;
}

/** Profile picture for a social link, with the network's icon as a badge. */
export function SocialAvatar({ link, size = 44 }: { link: SocialLink; size?: number }) {
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      {link.avatar ? (
        <Image
          src={link.avatar}
          alt=""
          width={size * 2}
          height={size * 2}
          unoptimized={link.avatar.startsWith("http")}
          className="h-full w-full rounded-full border border-line object-cover"
        />
      ) : (
        <span className="grid h-full w-full place-items-center rounded-full border border-line bg-surface text-fg">
          <SocialIcon id={link.id} className="h-[45%] w-[45%]" />
        </span>
      )}
      {link.avatar && (
        <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full border-2 border-bg bg-fg text-bg">
          <SocialIcon id={link.id} className="h-2.5 w-2.5" />
        </span>
      )}
    </span>
  );
}

/** Cards with avatar, network and handle. Hover lifts the card and nudges the arrow. */
export function SocialCards({ links, className }: { links: SocialLink[]; className?: string }) {
  return (
    <ul className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {links.map((l) => (
        <li key={l.id}>
          <a
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 rounded-2xl border border-line bg-bg p-3 pr-4 transition duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-[0_12px_30px_-18px_rgb(var(--shadow)/0.45)]"
          >
            <span className="transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-105">
              <SocialAvatar link={l} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">{l.name}</span>
              {l.handle && <span className="block truncate text-[13px] text-muted">{l.handle}</span>}
            </span>
            <ArrowUpRight
              className="h-4 w-4 text-muted transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
              aria-hidden
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Small round icon links (footer, hero). */
export function SocialRow({ links, className }: { links: SocialLink[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {links.map((l) => (
        <li key={l.id}>
          <a
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={l.name}
            title={l.name}
            className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-muted transition duration-300 hover:-translate-y-0.5 hover:border-fg hover:bg-fg hover:text-bg"
          >
            <SocialIcon id={l.id} className="h-4 w-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}
