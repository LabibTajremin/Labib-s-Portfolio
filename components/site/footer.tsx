import { personalInfo } from "@/data/personalInfo";
import { visibleSocialLinks } from "@/data/socialLinks";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="container-page flex flex-col gap-4 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>
          &copy; {new Date().getFullYear()} {personalInfo.name} &middot; {personalInfo.location}
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {visibleSocialLinks
            .filter((l) => l.name !== "Email")
            .map((l) => (
              <li key={l.name}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="hover:text-fg">
                  {l.name}
                </a>
              </li>
            ))}
          <li>
            <a href="/resume.pdf" className="hover:text-fg">
              Résumé (PDF)
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
