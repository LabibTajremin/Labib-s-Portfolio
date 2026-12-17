"use client";

import { useEffect, useRef, useState } from "react";
import type { SocialLink } from "@/types";
import { SocialIcon } from "@/components/site/socials";
import { cn } from "@/lib/utils";

const SIZE = 40; // icon button, px
const GAP = 8; // gap between icons, px
const STEP = SIZE + GAP;

function IconLink({ link, hidden, onFocus }: { link: SocialLink; hidden?: boolean; onFocus?: () => void }) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={link.name}
      title={link.name}
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
      onFocus={onFocus}
      className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-muted transition duration-300 hover:-translate-y-0.5 hover:border-fg hover:bg-fg hover:text-bg"
    >
      <SocialIcon id={link.id} className="h-4 w-4" />
    </a>
  );
}

/**
 * Small round social links (hero, footer). Shows `visible` icons at a time and
 * moves the row one icon to the left every `interval` seconds, looping without
 * end. Pauses while hovered or focused, when off screen, and for reduced motion
 * (then every icon is shown, wrapped).
 */
export function SocialCarousel({
  links,
  interval = 3,
  visible = 4,
  className
}: {
  links: SocialLink[];
  interval?: number;
  visible?: number;
  className?: string;
}) {
  const n = links.length;
  const loops = n > visible;
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = loops && !reduced && !paused && inView;
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setAnimate(true);
      setIndex((i) => i + 1);
    }, interval * 1000);
    return () => window.clearInterval(t);
  }, [running, interval]);

  // After sliding onto the cloned head, jump back to the real head without animation.
  const onEnd = () => {
    if (index >= n) {
      setAnimate(false);
      setIndex(0);
    }
  };
  useEffect(() => {
    if (animate) return;
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
    return () => cancelAnimationFrame(r);
  }, [animate]);

  if (!loops || reduced) {
    return (
      <ul className={cn("flex flex-wrap items-center gap-2", className)}>
        {links.map((l) => (
          <li key={l.id}>
            <IconLink link={l} />
          </li>
        ))}
      </ul>
    );
  }

  // Keyboard: bring a focused icon into the window.
  const reveal = (i: number) => {
    if (i < index || i >= index + visible) {
      setAnimate(true);
      setIndex(Math.min(i, n - visible));
    }
  };
  const track = [...links.map((l) => ({ l, clone: false })), ...links.slice(0, visible).map((l) => ({ l, clone: true }))];

  return (
    <div
      ref={rootRef}
      className={cn("-my-1 overflow-hidden py-1", className)}
      style={{ width: visible * SIZE + (visible - 1) * GAP }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
      }}
    >
      <ul
        className={cn("flex items-center gap-2", animate && "transition-transform duration-500 ease-out")}
        style={{ transform: `translateX(-${index * STEP}px)` }}
        onTransitionEnd={(e) => e.target === e.currentTarget && onEnd()}
      >
        {track.map(({ l, clone }, i) => (
          <li key={`${l.id}-${clone ? "c" : "r"}`} className="shrink-0">
            <IconLink link={l} hidden={clone} onFocus={clone ? undefined : () => reveal(i)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
