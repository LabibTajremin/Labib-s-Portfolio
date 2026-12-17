import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
  external?: boolean;
  /** Trailing arrow that slides on hover. */
  arrow?: boolean;
};

export function ButtonLink({ href, children, variant = "primary", className, external, arrow }: Props) {
  const classes = cn(
    "group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-5 py-3 text-sm font-medium transition duration-300 active:scale-[0.97]",
    variant === "primary"
      ? "bg-fg text-bg hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgb(var(--shadow)/0.6)]"
      : "border border-line-strong text-fg hover:-translate-y-0.5 hover:border-fg",
    className
  );
  const inner = (
    <>
      {variant === "primary" && (
        <span
          aria-hidden
          className="absolute inset-0 -z-0 translate-y-full rounded-full bg-accent transition-transform duration-300 ease-out group-hover/btn:translate-y-0"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
        {arrow && <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" aria-hidden />}
      </span>
    </>
  );
  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {inner}
    </Link>
  );
}

export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <li className="rounded-full border border-line px-2.5 py-1 text-[13px] leading-none text-muted transition-colors hover:border-accent hover:text-accent">
      {children}
    </li>
  );
}
