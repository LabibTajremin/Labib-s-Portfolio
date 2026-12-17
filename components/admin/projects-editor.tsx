"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ExternalLink, ImagePlus, Loader2, Plus, Star, Trash2 } from "lucide-react";
import { AdminImg, Area, Card, Lines, Select, Tags, Text, Toggle, input, useAdmin } from "@/components/admin/fields";
import type { ArchitectureDiagram, Project, Screenshot } from "@/types";
import { cn } from "@/lib/utils";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

function move<T>(arr: T[], from: number, to: number) {
  if (to < 0 || to >= arr.length) return arr;
  const a = arr.slice();
  const [x] = a.splice(from, 1);
  a.splice(to, 0, x!);
  return a;
}

type Patch = Partial<Project> | ((p: Project) => Partial<Project>);

export function ProjectsEditor({ projects, onChange }: { projects: Project[]; onChange: React.Dispatch<React.SetStateAction<Project[]>> }) {
  const [selected, setSelected] = useState(projects[0]?.id ?? "");
  const idx = projects.findIndex((p) => p.id === selected);
  const current = projects[idx];
  const featuredCount = projects.filter((p) => p.featured).length;

  // Functional update keyed by id, so async work (uploads) never overwrites newer edits.
  const update = (patch: Patch) => {
    const id = current!.id;
    onChange((prev) => prev.map((x) => (x.id === id ? { ...x, ...(typeof patch === "function" ? patch(x) : patch) } : x)));
    if (typeof patch !== "function" && patch.id !== undefined) setSelected(patch.id);
  };

  const add = () => {
    let id = "new-project";
    for (let n = 2; projects.some((p) => p.id === id); n++) id = `new-project-${n}`;
    const p: Project = { id, title: "New project", summary: "", kind: "", year: String(new Date().getFullYear()), role: "", stack: [], context: "own", featured: false };
    onChange([p, ...projects]);
    setSelected(id);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border border-line bg-bg">
          <div className="flex items-center justify-between border-b border-line p-4">
            <div>
              <p className="font-medium">{projects.length} projects</p>
              <p className={cn("text-xs", featuredCount > 4 ? "text-danger" : "text-muted")}>
                {featuredCount} featured on Home {featuredCount > 4 ? "(3–4 looks best)" : ""}
              </p>
            </div>
            <button type="button" onClick={add} className="inline-flex items-center gap-1 rounded-full bg-fg px-3 py-1.5 text-sm text-bg hover:bg-accent">
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
          <ol className="max-h-[70vh] overflow-y-auto p-2">
            {projects.map((p, i) => (
              <li key={p.id + i} className={cn("group flex items-center gap-1 rounded-xl pr-1", p.id === selected ? "bg-surface" : "hover:bg-surface/60")}>
                <button
                  type="button"
                  title={p.featured ? "Featured on Home — click to unfeature" : "Feature on Home"}
                  onClick={() => {
                    const next = projects.slice();
                    next[i] = { ...p, featured: !p.featured };
                    onChange(next);
                  }}
                  className="grid h-9 w-9 shrink-0 place-items-center"
                >
                  <Star className={cn("h-4 w-4", p.featured ? "fill-accent text-accent" : "text-muted")} />
                </button>
                <button type="button" onClick={() => setSelected(p.id)} className="min-w-0 flex-1 py-2 text-left">
                  <span className="block truncate text-sm font-medium">{p.title || "Untitled"}</span>
                  <span className="block truncate text-xs text-muted">
                    {p.kind || "—"} · {p.screenshots?.length ?? 0} images
                  </span>
                </button>
                <span className="flex opacity-60 group-hover:opacity-100">
                  <button type="button" aria-label="Move up" onClick={() => onChange(move(projects, i, i - 1))} className="grid h-7 w-7 place-items-center rounded hover:bg-bg">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" aria-label="Move down" onClick={() => onChange(move(projects, i, i + 1))} className="grid h-7 w-7 place-items-center rounded hover:bg-bg">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </span>
              </li>
            ))}
          </ol>
          <p className="border-t border-line p-3 text-xs text-muted">Star = shown on Home. The order here is the order on the site.</p>
        </div>
      </aside>

      {current ? (
        <ProjectForm
          key={current.id + idx}
          project={current}
          update={update}
          onDelete={() => {
            if (!confirm(`Delete “${current.title}”? Its uploaded images are removed when you save.`)) return;
            const next = projects.filter((_, i) => i !== idx);
            onChange(next);
            setSelected(next[0]?.id ?? "");
          }}
        />
      ) : (
        <p className="text-muted">No project selected.</p>
      )}
    </div>
  );
}

function ProjectForm({ project: p, update, onDelete }: { project: Project; update: (patch: Patch) => void; onDelete: () => void }) {
  const cs = p.caseStudy ?? {};
  const setCs = (patch: Partial<NonNullable<Project["caseStudy"]>>) => update({ caseStudy: { ...cs, ...patch } });
  const [slug, setSlug] = useState(p.id);
  const [archText, setArchText] = useState(cs.architecture ? JSON.stringify(cs.architecture, null, 2) : "");
  const [archErr, setArchErr] = useState("");

  return (
    <div className="space-y-6">
      <Card
        title={p.title || "Untitled"}
        description={`/work/${p.id}`}
        actions={
          <div className="flex gap-2">
            <a href={`/work/${p.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-sm hover:border-fg">
              <ExternalLink className="h-4 w-4" /> View
            </a>
            <button type="button" onClick={onDelete} className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-sm text-danger hover:border-danger">
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </div>
        }
      >
        <Toggle label="Featured on Home" hint="Show this project in the Featured section. 3–4 is ideal." checked={p.featured} onChange={(v) => update({ featured: v })} />
        <div className="grid gap-4 md:grid-cols-2">
          <Text
            label="Title"
            value={p.title}
            onChange={(v) => {
              update({ title: v });
            }}
          />
          <label className="block text-sm font-medium">
            Slug (URL)
            <div className="mt-1.5 flex gap-2">
              <input value={slug} onChange={(e) => setSlug(slugify(e.target.value))} onBlur={() => slug && slug !== p.id && update({ id: slug })} className={cn(input, "mt-0")} />
              <button type="button" onClick={() => { const s = slugify(p.title); setSlug(s); update({ id: s }); }} className="shrink-0 rounded-lg border border-line px-3 text-xs hover:border-fg">
                From title
              </button>
            </div>
            <span className="mt-1 block text-xs font-normal text-muted">Lowercase, numbers and dashes. Changing it changes the page link.</span>
          </label>
        </div>
        <Area label="One-line summary" value={p.summary} onChange={(v) => update({ summary: v })} rows={2} />
        <div className="grid gap-4 md:grid-cols-3">
          <Text label="Kind" placeholder="e.g. Marketplace" value={p.kind} onChange={(v) => update({ kind: v })} />
          <Text label="Year" value={p.year} onChange={(v) => update({ year: v })} />
          <Text label="My role" value={p.role} onChange={(v) => update({ role: v })} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Select
            label="Who it was for"
            value={p.context}
            onChange={(v) => update({ context: v })}
            options={[
              { value: "client", label: "Client work" },
              { value: "own", label: "Personal" },
              { value: "company", label: "Company work" }
            ]}
          />
          <Tags label="Stack" value={p.stack} onChange={(v) => update({ stack: v })} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Text label="Live demo URL" placeholder="https://…" value={p.liveUrl} onChange={(v) => update({ liveUrl: v })} />
          <Text label="Source code URL" placeholder="https://github.com/…" value={p.repoUrl} onChange={(v) => update({ repoUrl: v })} />
        </div>
        <Lines
          label="Live sites (one per line: Name | https://…)"
          value={(p.liveLinks ?? []).map((l) => `${l.label} | ${l.url}`)}
          onChange={(v) =>
            update({
              liveLinks: v.map((line) => {
                const [a, b] = line.includes("|") ? line.split("|") : ["", line];
                return { label: (a ?? "").trim(), url: (b ?? "").trim() };
              })
            })
          }
          rows={3}
          hint="For projects running on several client sites. Leave empty to use the Live demo URL above."
        />
      </Card>

      <GalleryEditor project={p} update={update} />

      <TestimonialsEditor project={p} update={update} />

      <Card title="Case study" description="Everything here is optional. Empty sections are hidden on the page.">
        <Area label="The problem" value={cs.problem} onChange={(v) => setCs({ problem: v })} rows={3} />
        <Text label="“What I built” heading" value={cs.builtTitle} onChange={(v) => setCs({ builtTitle: v })} />
        <Lines label="What I built" value={cs.built} onChange={(v) => setCs({ built: v })} rows={5} hint="One bullet per line." />
        <Lines label="Key decisions" value={cs.decisions} onChange={(v) => setCs({ decisions: v })} rows={4} hint="One bullet per line." />
        <div className="grid gap-4 md:grid-cols-2">
          <Text label="Status heading" value={cs.statusTitle} onChange={(v) => setCs({ statusTitle: v })} />
          <Text label="Preview address bar" placeholder="app.example.com" value={p.previewUrl} onChange={(v) => update({ previewUrl: v })} />
        </div>
        <Area label="Status" value={cs.status} onChange={(v) => setCs({ status: v })} rows={2} />
        <details className="rounded-xl border border-line p-3">
          <summary className="cursor-pointer text-sm font-medium">Architecture diagram (advanced, JSON)</summary>
          <Area
            label=""
            rows={8}
            value={archText}
            placeholder='{"clients":[{"name":"Web","note":"Next.js"}],"core":{"name":"API","note":"Go"},"data":[{"name":"PostgreSQL","note":"main store"}]}'
            onChange={(t) => {
              setArchText(t);
              if (!t.trim()) {
                setArchErr("");
                return setCs({ architecture: undefined });
              }
              try {
                const v = JSON.parse(t) as ArchitectureDiagram;
                if (!Array.isArray(v.clients) || !v.core || !Array.isArray(v.data)) throw new Error("Needs clients[], core and data[]");
                setArchErr("");
                setCs({ architecture: v });
              } catch (e) {
                setArchErr((e as Error).message);
              }
            }}
          />
          {archErr && <p className="mt-1 text-xs text-danger">{archErr} — not saved until it’s valid.</p>}
        </details>
      </Card>
    </div>
  );
}

function TestimonialsEditor({ project: p, update }: { project: Project; update: (patch: Patch) => void }) {
  const list = p.testimonials ?? [];
  type T = NonNullable<Project["testimonials"]>[number];
  const set = (i: number, patch: Partial<T>) =>
    update((x) => ({ testimonials: (x.testimonials ?? []).map((t, j) => (j === i ? { ...t, ...patch } : t)) }));
  return (
    <Card
      title="Client testimonials"
      description="Shown on this project’s page (and as a star line on Home if it’s featured). Only items switched on are shown."
      actions={
        <button
          type="button"
          onClick={() =>
            update((x) => ({ testimonials: [...(x.testimonials ?? []), { quote: "", author: "", role: "", company: "", url: "", rating: 5, approved: false }] }))
          }
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line px-3 py-1.5 text-sm hover:border-fg"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      }
    >
      {list.length === 0 && <p className="text-sm text-muted">No testimonials yet.</p>}
      {list.map((t, i) => (
        <div key={i} className="space-y-3 rounded-xl border border-line p-4">
          <Area label="Quote" value={t.quote} onChange={(v) => set(i, { quote: v })} rows={3} />
          <div className="grid gap-3 md:grid-cols-2">
            <Text label="Company" value={t.company} onChange={(v) => set(i, { company: v })} />
            <Text label="Link (their website)" value={t.url} onChange={(v) => set(i, { url: v })} placeholder="https://" />
            <Text label="Person’s name (optional)" value={t.author} onChange={(v) => set(i, { author: v })} />
            <Text label="Person’s role (optional)" value={t.role} onChange={(v) => set(i, { role: v })} placeholder="Founder" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm">
              Rating
              <select value={t.rating} onChange={(e) => set(i, { rating: Number(e.target.value) })} className="rounded-md border border-field bg-elevated px-2 py-1">
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {"\u2605".repeat(r)} ({r})
                  </option>
                ))}
              </select>
            </label>
            <Toggle label="Show on the site" checked={t.approved} onChange={(v) => set(i, { approved: v })} />
            <button
              type="button"
              aria-label="Remove testimonial"
              onClick={() => update((x) => ({ testimonials: (x.testimonials ?? []).filter((_, j) => j !== i) }))}
              className="grid h-8 w-8 place-items-center rounded text-danger hover:bg-surface"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </Card>
  );
}

function GalleryEditor({ project: p, update }: { project: Project; update: (patch: Patch) => void }) {
  const { upload } = useAdmin();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [err, setErr] = useState("");
  const shots = p.screenshots ?? [];
  const setShots = (s: Screenshot[]) => update({ screenshots: s });

  async function addFiles(files: FileList) {
    setErr("");
    const list = Array.from(files);
    setBusy(list.length);
    const added: Screenshot[] = [];
    for (const f of list) {
      try {
        const r = await upload(f, `projects/${p.id}`, 2000);
        const video = f.type.startsWith("video/");
        added.push({
          src: r.src,
          width: r.width,
          height: r.height,
          ...(video ? { kind: "video" as const } : {}),
          alt: `${p.title} — ${f.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ")}`,
          device: r.height > r.width * 1.25 ? "phone" : "browser"
        });
      } catch (e) {
        setErr(`${f.name}: ${(e as Error).message}`);
      }
      setBusy((b) => b - 1);
    }
    if (added.length) update((x) => ({ screenshots: [...(x.screenshots ?? []), ...added] }));
  }

  return (
    <Card
      title="Gallery"
      description="Real screenshots and short videos. Videos (MP4/WebM, 3–5 seconds, under 3 MB) play muted in the middle slide, and the gallery moves on when a clip ends. The first item is the cover. With nothing here, the illustrative preview (or a title card) is shown."
      actions={
        <button type="button" onClick={() => ref.current?.click()} disabled={busy > 0} className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-fg px-3 py-1.5 text-sm text-bg hover:bg-accent">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {busy ? `Uploading ${busy}…` : "Add images or videos"}
        </button>
      }
    >
      <input
        ref={ref}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) addFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
        }}
        className="rounded-xl border border-dashed border-line p-3"
      >
        {shots.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">Drop images or short videos here. Large images are resized and compressed automatically.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {shots.map((s, i) => (
              <li key={s.src} className="overflow-hidden rounded-xl border border-line bg-surface">
                <div className="relative aspect-[16/10] bg-surface">
                  <AdminImg src={s.src} alt={s.alt} className={cn("h-full w-full", s.device === "phone" ? "object-contain" : "object-cover object-top")} />
                  {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-fg px-2 py-0.5 text-[11px] text-bg">Cover</span>}
                </div>
                <div className="space-y-2 p-2">
                  <input value={s.alt} onChange={(e) => setShots(shots.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))} className={cn(input, "mt-0 py-1.5 text-sm")} aria-label="Description (alt text)" placeholder="Describe the image" />
                  <div className="flex items-center justify-between gap-1">
                    <select value={s.device} onChange={(e) => setShots(shots.map((x, j) => (j === i ? { ...x, device: e.target.value as Screenshot["device"] } : x)))} className="rounded-md border border-field bg-elevated px-2 py-1 text-xs">
                      <option value="browser">Desktop</option>
                      <option value="phone">Phone</option>
                    </select>
                    <span className="flex">
                      <button type="button" aria-label="Move left" onClick={() => setShots(move(shots, i, i - 1))} className="grid h-7 w-7 place-items-center rounded hover:bg-bg">
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" aria-label="Move right" onClick={() => setShots(move(shots, i, i + 1))} className="grid h-7 w-7 place-items-center rounded hover:bg-bg">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" aria-label="Remove image" onClick={() => setShots(shots.filter((_, j) => j !== i))} className="grid h-7 w-7 place-items-center rounded text-danger hover:bg-bg">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {err && <p className="text-sm text-danger">{err}</p>}
      <Text label="Note under the gallery" placeholder="e.g. Screens from UI tests with sample data." value={p.screenshotNote} onChange={(v) => update({ screenshotNote: v })} />
    </Card>
  );
}
