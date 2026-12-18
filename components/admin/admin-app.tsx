"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, Loader2, LogOut, RotateCcw, Save } from "lucide-react";
import { AdminContext, type AdminCtx, compressImage } from "@/components/admin/fields";
import { prepareLogo, readPdf, readVideo } from "@/components/admin/image-utils";
import { ProjectsEditor } from "@/components/admin/projects-editor";
import { AllTestimonialsEditor } from "@/components/admin/testimonials-editor";
import { ExperienceEditor, ProfileEditor, ServicesEditor, SkillsEditor, SocialsEditor } from "@/components/admin/site-editors";
import type { Project, SiteContent } from "@/types";
import { cn } from "@/lib/utils";

type Loaded = { site: SiteContent; projects: Project[]; mode: "github" | "local" | "none"; repo: string; branch: string };
type Upload = { path: string; blobSha?: string };

const TABS = [
  { id: "projects", label: "Projects" },
  { id: "testimonials", label: "Testimonials" },
  { id: "profile", label: "Profile & about" },
  { id: "skills", label: "Skills" },
  { id: "socials", label: "Social links" },
  { id: "services", label: "Services" },
  { id: "experience", label: "Experience" }
] as const;
type Tab = (typeof TABS)[number]["id"];

export function AdminApp() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [site, setSite] = useState<SiteContent | null>(null);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [tab, setTab] = useState<Tab>("projects");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<{ commitUrl?: string; at: number } | null>(null);
  const uploads = useRef<Upload[]>([]);
  const previews = useRef<Map<string, string>>(new Map());

  const load = useCallback(async () => {
    setError("");
    const res = await fetch("/api/admin/content", { cache: "no-store" });
    if (res.status === 401) return void (window.location.href = "/admin/login");
    const data = await res.json();
    if (!res.ok) return setError(data.error ?? "Could not load content");
    setLoaded(data);
    setSite(data.site);
    setProjects(data.projects);
    uploads.current = [];
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const dirty = useMemo(
    () => !!loaded && (JSON.stringify(site) !== JSON.stringify(loaded.site) || JSON.stringify(projects) !== JSON.stringify(loaded.projects)),
    [loaded, site, projects]
  );

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const ctx: AdminCtx = useMemo(
    () => ({
      repoRawBase: loaded ? `https://raw.githubusercontent.com/${loaded.repo}/${loaded.branch}` : "",
      imageSrc: (src) => previews.current.get(src) ?? src,
      upload: async (file, folder, maxDim = 2000, opts) => {
        const c =
          file.type === "application/pdf"
            ? await readPdf(file)
            : file.type.startsWith("video/")
              ? await readVideo(file)
              : opts?.logo
                ? await prepareLogo(file, maxDim)
                : await compressImage(file, maxDim);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ folder, name: c.name, type: c.type, data: c.data })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Upload failed");
        uploads.current.push({ path: data.path, blobSha: data.blobSha });
        previews.current.set(data.src, c.previewUrl);
        return { src: data.src as string, width: c.width, height: c.height };
      }
    }),
    [loaded]
  );

  async function save() {
    if (!site || !projects) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site, projects, uploads: uploads.current })
      });
      const data = await res.json();
      if (res.status === 401) return void (window.location.href = "/admin/login");
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      setLoaded((l) => l && { ...l, site: data.site, projects: data.projects });
      setSite(data.site);
      setProjects(data.projects);
      uploads.current = [];
      setSaved({ commitUrl: data.commitUrl, at: Date.now() });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (!site || !projects || !loaded) {
    return (
      <div className="grid min-h-screen place-items-center text-muted">
        {error ? (
          <div className="text-center">
            <p className="text-danger">{error}</p>
            <button onClick={load} className="mt-4 rounded-full border border-line px-4 py-2 text-sm">
              Try again
            </button>
          </div>
        ) : (
          <Loader2 className="h-6 w-6 animate-spin" />
        )}
      </div>
    );
  }

  return (
    <AdminContext.Provider value={ctx}>
      <div className="min-h-screen bg-surface/60">
        <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3 md:px-6">
            <Link href="/" target="_blank" className="mr-2 font-serif text-xl">
              Admin <span className="text-muted">· {site.profile.name}</span>
            </Link>
            <nav className="order-3 -mx-1 flex w-full gap-1 overflow-x-auto md:order-none md:w-auto">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn("shrink-0 rounded-full px-3 py-1.5 text-sm", tab === t.id ? "bg-fg text-bg" : "text-muted hover:bg-surface hover:text-fg")}
                >
                  {t.label}
                </button>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-2">
              {dirty ? (
                <span className="hidden text-sm text-muted sm:inline">Unsaved changes</span>
              ) : saved ? (
                <span className="hidden items-center gap-1 text-sm text-accent sm:inline-flex">
                  <Check className="h-4 w-4" /> Saved
                </span>
              ) : null}
              <button
                type="button"
                disabled={!dirty || saving}
                onClick={() => {
                  if (confirm("Discard all unsaved changes?")) {
                    setSite(loaded.site);
                    setProjects(loaded.projects);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-sm disabled:opacity-40"
              >
                <RotateCcw className="h-4 w-4" /> Discard
              </button>
              <button
                type="button"
                disabled={!dirty || saving}
                onClick={save}
                className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-on-accent disabled:opacity-40"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? "Saving…" : "Save & publish"}
              </button>
              <button
                type="button"
                title="Sign out"
                onClick={async () => {
                  await fetch("/api/admin/logout", { method: "POST" });
                  window.location.href = "/admin/login";
                }}
                className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-fg"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-6 md:px-6">
          {loaded.mode === "none" && (
            <Banner tone="error">
              Saving is not set up yet. Add a <code>GITHUB_TOKEN</code> environment variable in Vercel (see the README), then redeploy.
            </Banner>
          )}
          {loaded.mode === "local" && <Banner>Local mode: saves write straight to the files in this folder.</Banner>}
          {error && <Banner tone="error">{error}</Banner>}
          {saved && !dirty && (
            <Banner tone="ok">
              Saved. {loaded.mode === "github" ? "The site is rebuilding and will show your changes in about 1–2 minutes." : "Reload the site to see it."}{" "}
              {saved.commitUrl && (
                <a href={saved.commitUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline">
                  View commit <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </Banner>
          )}

          {tab === "projects" && <ProjectsEditor projects={projects} onChange={setProjects as React.Dispatch<React.SetStateAction<Project[]>>} onOpenTestimonials={() => setTab("testimonials")} />}
          <div className="mx-auto max-w-4xl">
            {tab === "testimonials" && <AllTestimonialsEditor projects={projects} onChange={setProjects as React.Dispatch<React.SetStateAction<Project[]>>} />}
            {tab === "profile" && <ProfileEditor site={site} publishedPhoto={loaded?.site.profile.photo ?? ""} publishedResume={loaded?.site.profile.resume ?? ""} onChange={setSite as React.Dispatch<React.SetStateAction<SiteContent>>} />}
            {tab === "skills" && <SkillsEditor site={site} onChange={setSite as React.Dispatch<React.SetStateAction<SiteContent>>} />}
            {tab === "socials" && <SocialsEditor site={site} onChange={setSite as React.Dispatch<React.SetStateAction<SiteContent>>} />}
            {tab === "services" && <ServicesEditor site={site} onChange={setSite as React.Dispatch<React.SetStateAction<SiteContent>>} />}
            {tab === "experience" && <ExperienceEditor site={site} onChange={setSite as React.Dispatch<React.SetStateAction<SiteContent>>} />}
          </div>
        </main>
      </div>
    </AdminContext.Provider>
  );
}

function Banner({ children, tone }: { children: React.ReactNode; tone?: "error" | "ok" }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "mb-6 rounded-xl border px-4 py-3 text-sm",
        tone === "error" ? "border-danger/40 bg-danger/10 text-danger" : tone === "ok" ? "border-accent/40 bg-accent/10" : "border-line bg-elevated"
      )}
    >
      {children}
    </div>
  );
}
