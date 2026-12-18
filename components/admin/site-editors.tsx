"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, FileText, FileUp, ImagePlus, Loader2, Plus, Trash2, Undo2 } from "lucide-react";
import { AdminImg, Area, Card, ImageField, Lines, Tags, Text, Toggle, useAdmin } from "@/components/admin/fields";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/initials";
import type { SiteContent, SocialId } from "@/types";
import { SocialIcon } from "@/components/site/socials";
import { DEFAULT_INTERVALS, INTERVAL_LIMITS, type IntervalKey } from "@/lib/settings";

type Props = { site: SiteContent; onChange: React.Dispatch<React.SetStateAction<SiteContent>> };

/** The hero card as it appears on the site, for previewing the avatar. */
function HeroCardPreview({ src, name, title, caption, tone }: { src: string; name: string; title: string; caption: string; tone: "live" | "new" }) {
  return (
    <figure className="w-full max-w-[220px]">
      <figcaption className="mb-2 flex items-center gap-2 text-xs font-medium">
        <span className={cn("h-2 w-2 rounded-full", tone === "live" ? "bg-accent" : "bg-highlight")} />
        {caption}
      </figcaption>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.4rem] border border-line bg-surface">
        {src ? (
          <AdminImg src={src} alt={name} className="h-full w-full object-cover object-[50%_25%]" />
        ) : (
          <div className="grid h-full place-items-center font-serif text-6xl text-accent">{initials(name)}</div>
        )}
        <div className="absolute inset-x-2 bottom-2 rounded-xl border border-line bg-elevated/95 px-3 py-2">
          <p className="truncate text-xs font-medium">{name}</p>
          <p className="truncate text-[11px] font-normal text-muted">{title}</p>
        </div>
      </div>
    </figure>
  );
}

/** Avatar / profile photo: shows what is live now and, while changing it, the new one side by side. */
function AvatarField({ value, published, name, title, onChange }: { value: string; published: string; name: string; title: string; onChange: (src: string) => void }) {
  const { upload } = useAdmin();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const changed = value !== published;
  return (
    <div className="rounded-xl border border-line p-4">
      <p className="text-sm font-medium">Avatar (hero card)</p>
      <p className="mt-0.5 text-xs text-muted">Square or portrait image, at least 1000 px. It is cropped to the card the same way as below.</p>
      <div className="mt-4 flex flex-wrap items-start gap-5">
        <HeroCardPreview src={published} name={name} title={title} caption="Live on the site now" tone="live" />
        {changed && <HeroCardPreview src={value} name={name} title={title} caption="New, not published yet" tone="new" />}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="inline-flex items-center gap-1.5 rounded-full bg-fg px-3.5 py-1.5 text-sm text-bg hover:bg-accent">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {busy ? "Uploading…" : value ? "Change avatar" : "Upload avatar"}
        </button>
        {changed && (
          <button type="button" onClick={() => onChange(published)} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm hover:border-fg">
            <Undo2 className="h-4 w-4" /> Keep the current one
          </button>
        )}
        {value && (
          <button type="button" onClick={() => onChange("")} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:border-danger hover:text-danger">
            <Trash2 className="h-4 w-4" /> Remove (show initials)
          </button>
        )}
      </div>
      {changed && <p className="mt-2 text-xs text-highlight">Click “Save &amp; publish” at the top to put the new avatar live.</p>}
      {err && <p className="mt-2 text-xs text-danger">{err}</p>}
      <input
        ref={ref}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          setErr("");
          try {
            const r = await upload(f, "uploads", 1400);
            onChange(r.src);
          } catch (x) {
            setErr((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}

function ListControls({ i, n, onMove, onRemove }: { i: number; n: number; onMove: (to: number) => void; onRemove: () => void }) {
  return (
    <span className="flex shrink-0">
      <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => onMove(i - 1)} className="grid h-8 w-8 place-items-center rounded hover:bg-surface disabled:opacity-30">
        <ArrowUp className="h-4 w-4" />
      </button>
      <button type="button" aria-label="Move down" disabled={i === n - 1} onClick={() => onMove(i + 1)} className="grid h-8 w-8 place-items-center rounded hover:bg-surface disabled:opacity-30">
        <ArrowDown className="h-4 w-4" />
      </button>
      <button type="button" aria-label="Remove" onClick={onRemove} className="grid h-8 w-8 place-items-center rounded text-danger hover:bg-surface">
        <Trash2 className="h-4 w-4" />
      </button>
    </span>
  );
}

function moveItem<T>(arr: T[], from: number, to: number) {
  const a = arr.slice();
  const [x] = a.splice(from, 1);
  a.splice(to, 0, x!);
  return a;
}

function AddButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-sm hover:border-fg">
      <Plus className="h-4 w-4" /> {children}
    </button>
  );
}

const DEFAULT_RESUME = "/resume.pdf";
const fileName = (src: string) => decodeURIComponent(src.split("/").pop() || src);

/** Resume PDF behind the footer link: what is live now, and the new upload before it is published. */
function ResumeField({ value, published, onChange }: { value: string; published: string; onChange: (src: string) => void }) {
  const { upload, imageSrc } = useAdmin();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const live = published || DEFAULT_RESUME;
  const changed = value !== published;
  const row = (src: string, caption: string, tone: "live" | "new", href: string) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-line bg-elevated px-3.5 py-3 text-sm transition-colors hover:border-fg"
    >
      <FileText className="h-5 w-5 shrink-0 text-accent" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{fileName(src)}</span>
        <span className={cn("flex items-center gap-1.5 text-xs", tone === "live" ? "text-muted" : "text-highlight")}>
          <span className={cn("h-1.5 w-1.5 rounded-full", tone === "live" ? "bg-accent" : "bg-highlight")} />
          {caption}
        </span>
      </span>
      <ExternalLink className="h-4 w-4 shrink-0 text-muted" aria-hidden />
    </a>
  );
  return (
    <div className="rounded-xl border border-line p-4">
      <p className="text-sm font-medium">Resume (PDF)</p>
      <p className="mt-0.5 text-xs text-muted">Opens from “Resume (PDF)” in the footer. PDF only, under 3 MB.</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        {row(live, "Live on the site now", "live", live)}
        {changed && value && row(value, "New, not published yet", "new", imageSrc(value))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="inline-flex items-center gap-1.5 rounded-full bg-fg px-3.5 py-1.5 text-sm text-bg hover:bg-accent">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
          {busy ? "Uploading…" : "Upload new resume"}
        </button>
        {changed && (
          <button type="button" onClick={() => onChange(published)} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm hover:border-fg">
            <Undo2 className="h-4 w-4" /> Keep the current one
          </button>
        )}
      </div>
      {changed && <p className="mt-2 text-xs text-highlight">Click “Save &amp; publish” at the top to put the new resume live.</p>}
      {err && <p className="mt-2 text-xs text-danger">{err}</p>}
      <input
        ref={ref}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setErr("");
          setBusy(true);
          try {
            const r = await upload(f, "uploads");
            onChange(r.src);
          } catch (x) {
            setErr((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}

export function ProfileEditor({ site, onChange, publishedPhoto = "", publishedResume = "" }: Props & { publishedPhoto?: string; publishedResume?: string }) {
  const p = site.profile;
  const set = (patch: Partial<typeof p>) => onChange({ ...site, profile: { ...p, ...patch } });
  return (
    <div className="space-y-6">
      <Card title="Profile" description="Your name, the hero text and contact details.">
        <AvatarField
          value={p.photo}
          published={publishedPhoto}
          name={p.name}
          title={`${p.title} \u00b7 ${p.location}`}
          onChange={(v) => onChange((s) => ({ ...s, profile: { ...s.profile, photo: v } }))}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Text label="Name" value={p.name} onChange={(v) => set({ name: v })} />
          <Text label="Title" value={p.title} onChange={(v) => set({ title: v })} />
        </div>
        <Area label="Hero headline" value={p.headline} onChange={(v) => set({ headline: v })} rows={2} />
        <Area label="Hero intro" value={p.intro} onChange={(v) => set({ intro: v })} rows={2} />
        <Text label="Availability badge" value={p.availability} onChange={(v) => set({ availability: v })} />
        <div className="grid gap-4 md:grid-cols-3">
          <Text label="Location" value={p.location} onChange={(v) => set({ location: v })} />
          <Text label="Email" value={p.email} onChange={(v) => set({ email: v })} />
          <Text label="Phone" value={p.phone} onChange={(v) => set({ phone: v })} hint="Leave empty to hide it on the site." />
        </div>
        <ResumeField
          value={p.resume ?? ""}
          published={publishedResume}
          onChange={(v) => onChange((st) => ({ ...st, profile: { ...st.profile, resume: v } }))}
        />
      </Card>
      <Card title="About" description="Short first-person paragraphs.">
        <Lines label="Paragraphs" value={p.about} onChange={(v) => set({ about: v })} rows={6} hint="One paragraph per line." />
      </Card>
    </div>
  );
}

export function SkillsEditor({ site, onChange }: Props) {
  type Cat = SiteContent["skills"][number];
  const skills = site.skills ?? [];
  const setCat = (i: number, patch: Partial<Cat>) =>
    onChange((s) => ({ ...s, skills: s.skills.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));
  return (
    <div className="space-y-6">
      <SlideTiming site={site} onChange={onChange} />
      <p className="text-sm text-muted">
        The skills band under the hero. Categories become tabs; each has groups of names. Names only, no versions or levels.
      </p>
      {skills.map((c, i) => (
        <Card
          key={i}
          title={c.title || `Category ${i + 1}`}
          actions={
            <ListControls
              i={i}
              n={skills.length}
              onMove={(to) => onChange((s) => ({ ...s, skills: moveItem(s.skills, i, to) }))}
              onRemove={() => onChange((s) => ({ ...s, skills: s.skills.filter((_, j) => j !== i) }))}
            />
          }
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Text label="Category" value={c.title} onChange={(v) => setCat(i, { title: v })} />
            <Text label="Short note" value={c.note} onChange={(v) => setCat(i, { note: v })} hint="e.g. Languages and frameworks" />
          </div>
          {c.groups.map((g, gi) => (
            <div key={gi} className="flex items-end gap-3 border-t border-line pt-4">
              <div className="grid flex-1 gap-3 md:grid-cols-[200px_1fr]">
                <Text label="Group" value={g.name} onChange={(v) => setCat(i, { groups: c.groups.map((x, j) => (j === gi ? { ...x, name: v } : x)) })} />
                <Tags label="Skills" value={g.items} onChange={(v) => setCat(i, { groups: c.groups.map((x, j) => (j === gi ? { ...x, items: v } : x)) })} hint="Comma separated." />
              </div>
              <ListControls
                i={gi}
                n={c.groups.length}
                onMove={(to) => setCat(i, { groups: moveItem(c.groups, gi, to) })}
                onRemove={() => setCat(i, { groups: c.groups.filter((_, j) => j !== gi) })}
              />
            </div>
          ))}
          <AddButton onClick={() => setCat(i, { groups: [...c.groups, { name: "", items: [] }] })}>Add group</AddButton>
        </Card>
      ))}
      <AddButton
        onClick={() =>
          onChange((s) => ({ ...s, skills: [...(s.skills ?? []), { id: `skills-${Date.now().toString(36)}`, title: "", note: "", groups: [{ name: "", items: [] }] }] }))
        }
      >
        Add category
      </AddButton>
    </div>
  );
}

const SOCIAL_IDS: SocialId[] = ["linkedin", "github", "facebook", "x", "instagram", "threads", "youtube", "whatsapp", "upwork", "fiverr", "website"];

export function SocialsEditor({ site, onChange }: Props) {
  const set = (i: number, patch: Partial<SiteContent["socials"][number]>) =>
    onChange({ ...site, socials: site.socials.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const missing = SOCIAL_IDS.filter((id) => !site.socials.some((s) => s.id === id));
  return (
    <Card
      title="Social links"
      description="Turn a link on to show it on the site (hero, contact cards and footer). A link only shows when it is on and has a URL. Upload your profile picture for each network; it appears on the contact cards."
      actions={
        missing.length > 0 && (
          <select
            className="rounded-full border border-field bg-elevated px-3 py-1.5 text-sm"
            value=""
            onChange={(e) => {
              const id = e.target.value as SocialId;
              if (!id) return;
              const name = id === "x" ? "X (Twitter)" : id[0]!.toUpperCase() + id.slice(1);
              onChange({ ...site, socials: [...site.socials, { id, name, url: "", handle: "", enabled: true, avatar: "" }] });
            }}
          >
            <option value="">+ Add network</option>
            {missing.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        )
      }
    >
      {site.socials.map((s, i) => (
        <div key={s.id} className="rounded-xl border border-line p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <SocialIcon id={s.id} className="h-5 w-5" />
              <span className="font-medium">{s.name}</span>
              {s.enabled && !s.url && <span className="text-xs text-danger">On, but no URL — hidden</span>}
            </div>
            <div className="flex items-center gap-3">
              <Toggle label={s.enabled ? "Shown" : "Hidden"} checked={s.enabled} onChange={(v) => set(i, { enabled: v })} />
              <ListControls i={i} n={site.socials.length} onMove={(to) => onChange({ ...site, socials: moveItem(site.socials, i, to) })} onRemove={() => onChange({ ...site, socials: site.socials.filter((_, j) => j !== i) })} />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-[auto_1fr_1fr] md:items-start">
            <ImageField label="Profile picture" value={s.avatar} onChange={(v) => onChange((cur) => ({ ...cur, socials: cur.socials.map((x) => (x.id === s.id ? { ...x, avatar: v } : x)) }))} round maxDim={400} />
            <Text label="URL" placeholder="https://…" value={s.url} onChange={(v) => set(i, { url: v })} />
            <Text label="Handle / username" value={s.handle} onChange={(v) => set(i, { handle: v })} />
          </div>
        </div>
      ))}
    </Card>
  );
}

export function ServicesEditor({ site, onChange }: Props) {
  return (
    <div className="space-y-6">
      <Card
        title="Services"
        actions={<AddButton onClick={() => onChange({ ...site, services: [...site.services, { id: `service-${Date.now().toString(36)}`, title: "", description: "" }] })}>Add service</AddButton>}
      >
        {site.services.map((s, i) => (
          <div key={s.id} className="flex gap-3 rounded-xl border border-line p-4">
            <div className="flex-1 space-y-3">
              <div className="grid gap-3 md:grid-cols-2">
                <Text label="Title" value={s.title} onChange={(v) => onChange({ ...site, services: site.services.map((x, j) => (j === i ? { ...x, title: v } : x)) })} />
                <Text label="Starting price" placeholder="Empty = “Price on request”" value={s.startingPrice} onChange={(v) => onChange({ ...site, services: site.services.map((x, j) => (j === i ? { ...x, startingPrice: v } : x)) })} />
              </div>
              <Area label="Description" value={s.description} onChange={(v) => onChange({ ...site, services: site.services.map((x, j) => (j === i ? { ...x, description: v } : x)) })} rows={2} />
            </div>
            <ListControls i={i} n={site.services.length} onMove={(to) => onChange({ ...site, services: moveItem(site.services, i, to) })} onRemove={() => onChange({ ...site, services: site.services.filter((_, j) => j !== i) })} />
          </div>
        ))}
      </Card>
      <Card title="How I work" actions={<AddButton onClick={() => onChange({ ...site, process: [...site.process, { title: "", description: "" }] })}>Add step</AddButton>}>
        {site.process.map((s, i) => (
          <div key={i} className="flex gap-3 rounded-xl border border-line p-4">
            <div className="flex-1 space-y-3">
              <Text label={`Step ${i + 1}`} value={s.title} onChange={(v) => onChange({ ...site, process: site.process.map((x, j) => (j === i ? { ...x, title: v } : x)) })} />
              <Area label="Description" value={s.description} onChange={(v) => onChange({ ...site, process: site.process.map((x, j) => (j === i ? { ...x, description: v } : x)) })} rows={2} />
            </div>
            <ListControls i={i} n={site.process.length} onMove={(to) => onChange({ ...site, process: moveItem(site.process, i, to) })} onRemove={() => onChange({ ...site, process: site.process.filter((_, j) => j !== i) })} />
          </div>
        ))}
      </Card>
    </div>
  );
}

const LOGO_HINT = "Shown small, in colour, next to the name when someone hovers this row. The plain background around the logo is removed and the image is cropped automatically.";

export function ExperienceEditor({ site, onChange }: Props) {
  return (
    <div className="space-y-6">
      <Card
        title="Experience"
        actions={<AddButton onClick={() => onChange({ ...site, experience: [{ id: `exp-${Date.now().toString(36)}`, role: "", company: "", period: "", summary: "", stack: [] }, ...site.experience] })}>Add job</AddButton>}
      >
        {site.experience.map((e, i) => {
          const set = (patch: Partial<typeof e>) => onChange({ ...site, experience: site.experience.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
          return (
            <div key={e.id} className="flex gap-3 rounded-xl border border-line p-4">
              <div className="flex-1 space-y-3">
                <div className="grid gap-3 md:grid-cols-3">
                  <Text label="Company" value={e.company} onChange={(v) => set({ company: v })} />
                  <Text label="Role" value={e.role} onChange={(v) => set({ role: v })} />
                  <Text label="Period" placeholder="2022 – now" value={e.period} onChange={(v) => set({ period: v })} />
                </div>
                <Area label="Summary" value={e.summary} onChange={(v) => set({ summary: v })} rows={2} />
                <Tags label="Stack" value={e.stack} onChange={(v) => set({ stack: v })} />
                <ImageField label="Logo" value={e.logo ?? ""} onChange={(v) => set({ logo: v || undefined })} contain logo maxDim={400} hint={LOGO_HINT} />
              </div>
              <ListControls i={i} n={site.experience.length} onMove={(to) => onChange({ ...site, experience: moveItem(site.experience, i, to) })} onRemove={() => onChange({ ...site, experience: site.experience.filter((_, j) => j !== i) })} />
            </div>
          );
        })}
      </Card>
      <Card title="Education" actions={<AddButton onClick={() => onChange({ ...site, education: [...site.education, { degree: "", school: "", period: "", grade: "" }] })}>Add</AddButton>}>
        {site.education.map((e, i) => {
          const set = (patch: Partial<typeof e>) => onChange({ ...site, education: site.education.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
          return (
            <div key={i} className="flex gap-3 rounded-xl border border-line p-4">
              <div className="grid flex-1 gap-3 md:grid-cols-2">
                <Text label="Degree" value={e.degree} onChange={(v) => set({ degree: v })} />
                <Text label="School" value={e.school} onChange={(v) => set({ school: v })} />
                <Text label="Period" value={e.period} onChange={(v) => set({ period: v })} />
                <Text label="Grade" value={e.grade} onChange={(v) => set({ grade: v })} />
                <div className="md:col-span-2">
                  <ImageField label="Logo" value={e.logo ?? ""} onChange={(v) => set({ logo: v || undefined })} contain logo maxDim={400} hint={LOGO_HINT} />
                </div>
              </div>
              <ListControls i={i} n={site.education.length} onMove={(to) => onChange({ ...site, education: moveItem(site.education, i, to) })} onRemove={() => onChange({ ...site, education: site.education.filter((_, j) => j !== i) })} />
            </div>
          );
        })}
      </Card>
    </div>
  );
}

/** Seconds between slides on the home page, shown at the top of the Skills tab. */
function SlideTiming({ site, onChange }: Props) {
  type Key = IntervalKey;
  const cur = site.settings ?? {};
  const value = (key: Key) => cur[key] ?? DEFAULT_INTERVALS[key];
  const put = (key: Key, n: number | undefined) =>
    onChange((st) => ({ ...st, settings: { ...st.settings, [key]: n } }));
  const step = (key: Key, d: number) => {
    const [min, max] = INTERVAL_LIMITS[key];
    put(key, Math.min(max, Math.max(min, Math.round(value(key)) + d)));
  };
  const btn =
    "grid h-10 w-10 place-items-center text-lg text-fg transition-colors hover:bg-surface disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
  const field = (key: Key, label: string, hint: string) => {
    const v = value(key);
    const [MIN, MAX] = INTERVAL_LIMITS[key];
    return (
      <div>
        <span id={`${key}-label`} className="block text-sm font-medium">{label}</span>
        <span className="mt-1.5 flex items-center gap-3">
          <span className="inline-flex items-center overflow-hidden rounded-lg border border-field bg-elevated">
            <button type="button" className={btn} onClick={() => step(key, -1)} disabled={v <= MIN} aria-label={`${label}: one second less`}>
              −
            </button>
            <input
              type="number"
              min={MIN}
              max={MAX}
              step={1}
              inputMode="numeric"
              aria-labelledby={`${key}-label`}
              value={cur[key] ?? DEFAULT_INTERVALS[key]}
              onChange={(e) => put(key, e.target.value === "" ? undefined : Number(e.target.value))}
              className="h-10 w-16 border-x border-field bg-transparent text-center text-[15px] text-fg [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button type="button" className={btn} onClick={() => step(key, 1)} disabled={v >= MAX} aria-label={`${label}: one second more`}>
              +
            </button>
          </span>
          <span className="text-sm text-muted">seconds</span>
        </span>
        <span className="mt-1 block text-xs text-muted">{hint}</span>
      </div>
    );
  };
  return (
    <Card title="Slide timing" description="How long each slide stays before the next one comes in, in seconds.">
      <div className="grid gap-6 md:grid-cols-3">
        {field("skillsInterval", "Skills band", `The Engineering / Cloud & DevOps… tabs under the hero. 3 to 120, default ${DEFAULT_INTERVALS.skillsInterval}.`)}
        {field("testimonialsInterval", "Client feedback", `The three-card row of client reviews. 3 to 120, default ${DEFAULT_INTERVALS.testimonialsInterval}.`)}
        {field("socialsInterval", "Social icons", `Hero and footer show four icons; the row moves one icon at a time. 1 to 30, default ${DEFAULT_INTERVALS.socialsInterval}.`)}
      </div>
    </Card>
  );
}
