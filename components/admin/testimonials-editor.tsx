"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Area, Card, ImageField, Select, Text, Toggle } from "@/components/admin/fields";
import type { Project, Testimonial } from "@/types";

export const blankTestimonial = (): Testimonial => ({ quote: "", author: "", role: "", company: "", url: "", rating: 5, approved: false });

/** The form for one testimonial; `header` (the project picker) goes above the fields. */
export function TestimonialFields({
  t,
  onChange,
  onRemove,
  header,
  id
}: {
  id?: string;
  t: Testimonial;
  onChange: (patch: Partial<Testimonial>) => void;
  onRemove: () => void;
  header?: React.ReactNode;
}) {
  return (
    <div data-review={id} className="space-y-3 rounded-xl border border-line p-4">
      {header}
      <Area label="Quote" value={t.quote} onChange={(v) => onChange({ quote: v })} rows={3} />
      <div className="grid gap-3 md:grid-cols-2">
        <Text label="Company" value={t.company} onChange={(v) => onChange({ company: v })} />
        <Text label="Link (their website)" value={t.url} onChange={(v) => onChange({ url: v })} placeholder="https://" />
        <Text label="Person’s name (optional)" value={t.author} onChange={(v) => onChange({ author: v })} />
        <Text label="Person’s role (optional)" value={t.role} onChange={(v) => onChange({ role: v })} placeholder="Founder" />
      </div>
      <ImageField
        label="Company logo (optional)"
        value={t.logo ?? ""}
        onChange={(v) => onChange({ logo: v || undefined })}
        contain
        logo
        maxDim={400}
        hint="Shown beside the company name wherever this review appears, instead of the first letter. The plain background around the logo is removed and the image is cropped automatically."
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm">
          Rating
          <select value={t.rating} onChange={(e) => onChange({ rating: Number(e.target.value) })} className="rounded-md border border-field bg-elevated px-2 py-1">
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {"\u2605".repeat(r)} ({r})
              </option>
            ))}
          </select>
        </label>
        <Toggle label="Show on the site" checked={t.approved} onChange={(v) => onChange({ approved: v })} />
        <button type="button" aria-label="Remove testimonial" onClick={onRemove} className="grid h-8 w-8 place-items-center rounded text-danger hover:bg-surface">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/**
 * Every testimonial from every project in one list. Each one is still stored
 * on its project; the Project picker moves it to another project.
 */
export function AllTestimonialsEditor({ projects, onChange }: { projects: Project[]; onChange: React.Dispatch<React.SetStateAction<Project[]>> }) {
  const rows = projects.flatMap((p) => (p.testimonials ?? []).map((t, i) => ({ t, projectId: p.id, index: i })));
  const options = projects.map((p) => ({ value: p.id, label: p.title || p.id }));

  const edit = (projectId: string, index: number, patch: Partial<Testimonial>) =>
    onChange((prev) => prev.map((p) => (p.id === projectId ? { ...p, testimonials: (p.testimonials ?? []).map((t, j) => (j === index ? { ...t, ...patch } : t)) } : p)));

  const remove = (projectId: string, index: number) =>
    onChange((prev) => prev.map((p) => (p.id === projectId ? { ...p, testimonials: (p.testimonials ?? []).filter((_, j) => j !== index) } : p)));

  const moveTo = (from: string, index: number, to: string) =>
    onChange((prev) => {
      const item = prev.find((p) => p.id === from)?.testimonials?.[index];
      if (!item || from === to) return prev;
      return prev.map((p) => {
        if (p.id === from) return { ...p, testimonials: (p.testimonials ?? []).filter((_, j) => j !== index) };
        if (p.id === to) return { ...p, testimonials: [...(p.testimonials ?? []), item] };
        return p;
      });
    });

  // New reviews go to the project picked next to the Add button.
  const [addTo, setAddTo] = useState(projects[0]?.id ?? "");
  const target = projects.some((p) => p.id === addTo) ? addTo : projects[0]?.id ?? "";
  const [focus, setFocus] = useState("");
  const add = () => {
    if (!target) return;
    const index = projects.find((p) => p.id === target)?.testimonials?.length ?? 0;
    onChange((prev) => prev.map((p) => (p.id === target ? { ...p, testimonials: [...(p.testimonials ?? []), blankTestimonial()] } : p)));
    setFocus(`${target}-${index}`);
  };
  useEffect(() => {
    if (!focus) return;
    document.querySelector(`[data-review="${CSS.escape(focus)}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    setFocus("");
  }, [focus]);

  return (
    <Card
      title="All testimonials"
      description="All client reviews are added and edited here. Pick the project a review belongs to: it shows on that project’s page and in the Home page reviews. Only reviews switched on are shown."
      actions={
        <div className="flex shrink-0 items-center gap-2">
          <select
            aria-label="Project for the new review"
            value={target}
            onChange={(e) => setAddTo(e.target.value)}
            className="max-w-[12rem] rounded-full border border-field bg-elevated px-3 py-1.5 text-sm"
          >
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <button type="button" onClick={add} disabled={!projects.length} className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-sm hover:border-fg">
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
      }
    >
      {rows.length === 0 && <p className="text-sm text-muted">No testimonials yet.</p>}
      {rows.map(({ t, projectId, index }) => (
        <TestimonialFields
          key={`${projectId}-${index}`}
          id={`${projectId}-${index}`}
          t={t}
          onChange={(patch) => edit(projectId, index, patch)}
          onRemove={() => remove(projectId, index)}
          header={<Select label="Project" value={projectId} options={options} onChange={(to) => moveTo(projectId, index, to)} />}
        />
      ))}
    </Card>
  );
}
