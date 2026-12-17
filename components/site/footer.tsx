import Link from "next/link";
import { SocialCarousel } from "@/components/site/social-carousel";
import { profile, site, visibleSocials } from "@/lib/content";
import { intervals } from "@/lib/settings";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="container-page flex flex-col gap-6 py-10 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-serif text-xl text-fg">{profile.name}</p>
          <p className="mt-1">
            &copy; {new Date().getFullYear()} &middot; {profile.location}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/work" className="draw-line hover:text-fg">
            All projects
          </Link>
          <a href={profile.resume || "/resume.pdf"} target="_blank" rel="noopener noreferrer" className="draw-line hover:text-fg">
            Resume (PDF)
          </a>
          <SocialCarousel links={visibleSocials} interval={intervals(site).socials} />
        </div>
      </div>
    </footer>
  );
}
