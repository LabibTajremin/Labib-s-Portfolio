"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Screenshot } from "@/types";
import { cn } from "@/lib/utils";

type Props = {
  images: Screenshot[];
  /** Accessible name for the carousel, e.g. the project title. */
  label: string;
  /** Milliseconds between slides. */
  interval?: number;
  priority?: boolean;
  className?: string;
};

/** Slide height and horizontal step, both in % of the gallery width (bigger on phones). */
const SIZES = { wide: { h: 44, step: 36 }, narrow: { h: 56, step: 40 } };

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return narrow;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * Coverflow gallery: three images in view, the middle one raised. It plays on
 * its own while on screen, pauses on hover/focus, and opens any image in a
 * lightbox on click. Dots underneath, no numbers.
 */
export function Gallery({ images, label, interval = 3200, priority, className }: Props) {
  const n = images.length;
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [zoomed, setZoomed] = useState<number | null>(null);
  const reduced = usePrefersReducedMotion();
  const { h: SLIDE_H, step: STEP } = SIZES[useNarrow() ? "narrow" : "wide"];
  const rootRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);

  const go = useCallback((i: number) => setActive(((i % n) + n) % n), [n]);
  const next = useCallback(() => go(active + 1), [go, active]);
  const prev = useCallback(() => go(active - 1), [go, active]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (n < 2 || !inView || paused || reduced || zoomed !== null) return;
    const t = window.setTimeout(next, interval);
    return () => window.clearTimeout(t);
  }, [n, inView, paused, reduced, zoomed, next, interval, active]);

  if (n === 0) return null;

  // Signed distance from the active slide, wrapped so the gallery loops.
  const offsetOf = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  return (
    <div
      ref={rootRef}
      className={cn("select-none", className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${label} screenshots`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
      }}
    >
      <div
        className="relative aspect-[16/13] w-full touch-pan-y overflow-hidden rounded-3xl bg-surface md:aspect-[16/9.5]"
        onPointerDown={(e) => (dragStart.current = e.clientX)}
        onPointerUp={(e) => {
          if (dragStart.current === null) return;
          const dx = e.clientX - dragStart.current;
          dragStart.current = null;
          if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
        }}
      >
        {images.map((img, i) => {
          const d = n === 1 ? 0 : offsetOf(i);
          const visible = Math.abs(d) <= 1;
          const isCenter = d === 0;
          // Every slide is the same height; width follows the image's own shape.
          const ratio = (img.width || 16) / (img.height || 10);
          const width = Math.min(SLIDE_H > 50 ? 80 : 66, SLIDE_H * ratio);
          return (
            <button
              key={img.src + i}
              type="button"
              onClick={() => (isCenter ? setZoomed(i) : go(i))}
              aria-label={isCenter ? `Zoom in: ${img.alt}` : `Show image: ${img.alt}`}
              aria-hidden={!visible}
              tabIndex={visible ? 0 : -1}
              className={cn(
                "absolute top-1/2 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isCenter ? "cursor-zoom-in" : "cursor-pointer"
              )}
              style={{
                width: `${width}%`,
                left: `calc(50% + ${Math.max(-2, Math.min(2, d)) * STEP}%)`,
                transform: `translate(-50%, calc(-50% + ${isCenter ? -12 : 10}px)) scale(${isCenter ? 1 : 0.8})`,
                opacity: visible ? (isCenter ? 1 : 0.6) : 0,
                zIndex: isCenter ? 30 : visible ? 20 : 10,
                filter: isCenter ? "none" : "saturate(0.6)"
              }}
            >
              <span
                className={cn(
                  "relative block overflow-hidden border border-line bg-bg transition-shadow duration-700",
                  img.device === "phone" ? "rounded-[1.4rem]" : "rounded-xl",
                  isCenter ? "shadow-[0_30px_60px_-20px_rgb(20_20_19/0.45)]" : "shadow-sm"
                )}
                style={{ aspectRatio: `${img.width || 16} / ${img.height || 10}` }}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes={img.device === "phone" ? "(min-width: 1024px) 260px, 30vw" : "(min-width: 1024px) 720px, 70vw"}
                  priority={priority && i === 0}
                  draggable={false}
                  className="object-cover object-top"
                />
              </span>
            </button>
          );
        })}
      </div>

      {n > 1 && (
        <div className="mt-5 flex items-center justify-center gap-2" role="tablist" aria-label="Choose image">
          {images.map((img, i) => (
            <button
              key={img.src + "dot" + i}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Show ${img.alt}`}
              onClick={() => go(i)}
              className="group grid h-6 place-items-center px-0.5"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-all duration-500",
                  i === active ? "w-7 bg-accent" : "w-2 bg-line group-hover:bg-muted"
                )}
              />
            </button>
          ))}
        </div>
      )}

      <Lightbox images={images} index={zoomed} onClose={() => setZoomed(null)} onIndex={setZoomed} />
    </div>
  );
}

function Lightbox({
  images,
  index,
  onClose,
  onIndex
}: {
  images: Screenshot[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => setMounted(true), []);

  const n = images.length;
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && index !== null) onIndex((index + 1) % n);
      if (e.key === "ArrowLeft" && index !== null) onIndex((index - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, [open, index, n, onClose, onIndex]);

  if (!mounted) return null;
  const img = index !== null ? images[index] : null;

  return createPortal(
    <AnimatePresence>
      {img && (
        <motion.div
          key="lightbox"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={img.alt}
        >
          <motion.div
            key={img.src}
            className="relative max-h-full w-full max-w-6xl"
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={img.src}
              alt={img.alt}
              width={img.width || 1600}
              height={img.height || 1000}
              sizes="(min-width: 1200px) 1150px, 100vw"
              priority
              className="mx-auto h-auto max-h-[82vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
            <p className="mt-4 text-center text-sm text-white/75">{img.alt}</p>
          </motion.div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:rotate-90 hover:bg-white/20"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
          {n > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  onIndex(((index ?? 0) - 1 + n) % n);
                }}
                className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:-translate-x-0.5 hover:bg-white/20"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  onIndex(((index ?? 0) + 1) % n);
                }}
                className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:translate-x-0.5 hover:bg-white/20"
              >
                <ChevronRight className="h-5 w-5" aria-hidden />
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
