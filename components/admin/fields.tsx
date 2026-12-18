"use client";
/* eslint-disable @next/next/no-img-element */

import { createContext, useContext, useId, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { compressImage } from "@/components/admin/image-utils";
import { cn } from "@/lib/utils";

export const input =
  "mt-1.5 w-full rounded-lg border border-field bg-elevated px-3 py-2 text-[15px] text-fg placeholder:text-muted focus:border-accent focus:outline-none";

/** Shared admin context: uploads + where to load not-yet-deployed images from. */
export type AdminCtx = {
  upload: (file: File, folder: string, maxDim?: number, opts?: { logo?: boolean }) => Promise<{ src: string; width: number; height: number }>;
  imageSrc: (src: string) => string;
  repoRawBase: string;
};
export const AdminContext = createContext<AdminCtx | null>(null);
export const useAdmin = () => useContext(AdminContext)!;

export function Card({ title, description, children, actions }: { title: string; description?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-bg p-5 md:p-6">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {actions}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function Text({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text"
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  type?: string;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input type={type} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={input} />
      {hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}

export function Area({
  label,
  value,
  onChange,
  rows = 3,
  hint,
  placeholder
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  rows?: number;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <textarea rows={rows} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(input, "leading-relaxed")} />
      {hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}

/** A list of strings edited as one item per line. */
export function Lines({ label, value, onChange, rows = 4, hint }: { label: string; value: string[] | undefined; onChange: (v: string[]) => void; rows?: number; hint?: string }) {
  const [text, setText] = useState((value ?? []).join("\n"));
  return (
    <Area
      label={label}
      rows={rows}
      value={text}
      hint={hint ?? "One per line."}
      onChange={(t) => {
        setText(t);
        onChange(t.split("\n").map((s) => s.trim()).filter(Boolean));
      }}
    />
  );
}

/** Comma-separated tags. */
export function Tags({ label, value, onChange, hint }: { label: string; value: string[] | undefined; onChange: (v: string[]) => void; hint?: string }) {
  const [text, setText] = useState((value ?? []).join(", "));
  return (
    <Text
      label={label}
      value={text}
      hint={hint ?? "Separate with commas."}
      onChange={(t) => {
        setText(t);
        onChange(t.split(",").map((s) => s.trim()).filter(Boolean));
      }}
    />
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-accent" : "bg-field")}
      >
        <span className={cn("absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-elevated shadow-[0_1px_3px_rgb(var(--shadow)/0.3)] transition-transform", checked && "translate-x-5")} />
      </button>
      <label htmlFor={id} className="cursor-pointer text-sm font-medium">
        {label}
        {hint && <span className="block text-xs font-normal text-muted">{hint}</span>}
      </label>
    </div>
  );
}

export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className={input}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function AdminImg({ src, alt = "", className }: { src: string; alt?: string; className?: string }) {
  const { imageSrc, repoRawBase } = useAdmin();
  const [fallback, setFallback] = useState(false);
  const resolved = fallback && src.startsWith("/") ? `${repoRawBase}/public${src}` : imageSrc(src);
  if (/\.(mp4|webm)$/i.test(src)) {
    return <video src={resolved} aria-label={alt} className={className} muted loop autoPlay playsInline onError={() => !fallback && setFallback(true)} />;
  }
  return <img src={resolved} alt={alt} className={className} onError={() => !fallback && setFallback(true)} />;
}

/** Single image (profile photo, social avatar). */
export function ImageField({
  label,
  value,
  onChange,
  folder = "uploads",
  maxDim = 600,
  round,
  contain,
  logo,
  hint
}: {
  label: string;
  value: string;
  onChange: (src: string) => void;
  folder?: string;
  maxDim?: number;
  round?: boolean;
  /** Show the whole image (logos) instead of cropping it. */
  contain?: boolean;
  /** Cut the background out of the uploaded image and crop to the mark. */
  logo?: boolean;
  hint?: string;
}) {
  const { upload } = useAdmin();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div className="text-sm font-medium">
      {label}
      <div className="mt-1.5 flex items-center gap-3">
        <div className={cn("grid h-16 w-16 shrink-0 place-items-center overflow-hidden border border-line bg-surface", round ? "rounded-full" : "rounded-xl")}>
          {value ? <AdminImg src={value} className={cn("h-full w-full", contain ? "object-contain p-1.5" : "object-cover")} /> : <ImagePlus className="h-5 w-5 text-muted" />}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => ref.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm hover:border-fg" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            {value ? "Replace" : "Upload"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:border-danger hover:text-danger">
              <Trash2 className="h-4 w-4" /> Remove
            </button>
          )}
        </div>
        <input
          ref={ref}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            setBusy(true);
            setErr("");
            try {
              const r = await upload(f, folder, maxDim, { logo });
              onChange(r.src);
            } catch (x) {
              setErr((x as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        />
      </div>
      {hint && <p className="mt-1 text-xs font-normal text-muted">{hint}</p>}
      {err && <p className="mt-1 text-xs text-danger">{err}</p>}
    </div>
  );
}

export { compressImage };
