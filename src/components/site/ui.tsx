import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { STATUS_LABELS, type OrderStatus } from "@/lib/orders";

const base =
  "pop inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-bold leading-none disabled:cursor-not-allowed disabled:opacity-55";

const sizes = {
  sm: "px-4 py-2.5 text-sm",
  md: "px-6 py-3.5 text-base",
  lg: "px-9 py-[1.15rem] text-lg",
} as const;

const tones = {
  berry: "bg-party anim-sheen text-primary-foreground shadow-[0_14px_34px_-16px_var(--berry)]",
  sun: "bg-card text-foreground border border-line shadow-[0_14px_34px_-18px_var(--ink)]",
  cream: "bg-card/80 text-foreground border border-line backdrop-blur-sm",
  ink: "bg-foreground text-background",
  mint: "tint-mint text-foreground border border-line",
} as const;

/** Class names for the site's pill buttons and button-like links. */
export function btn(tone: keyof typeof tones = "berry", size: keyof typeof sizes = "md", className?: string) {
  return cn(base, sizes[size], tones[tone], className);
}

export const linkPlain =
  "cursor-pointer font-bold underline decoration-primary/50 decoration-2 underline-offset-4 transition-colors hover:text-primary disabled:opacity-50";

const STATUS_TONES: Record<OrderStatus, string> = {
  new: "tint-sun",
  review: "tint-sky",
  quoted: "tint-lilac",
  negotiating: "tint-tangerine",
  confirmed: "tint-mint",
  making: "tint-blush",
  ready: "tint-mint",
  completed: "bg-foreground text-background",
  cancelled: "bg-muted text-muted-foreground",
};

export function StatusPill({ status, className }: { status: OrderStatus; className?: string }) {
  const { pick } = useLang();
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full border border-line px-3 py-0.5 text-sm font-bold", STATUS_TONES[status], className)}>
      {pick(STATUS_LABELS[status])}
    </span>
  );
}

export function Field({ label, hint, children, className }: { label: ReactNode; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-bold">{label}</span>
      {hint ? <span className="mb-1.5 block text-xs text-muted-foreground">{hint}</span> : null}
      {children}
    </label>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("sticker rounded-[2rem] bg-card/85 p-5 backdrop-blur-md sm:p-8", className)}>{children}</section>;
}

export function ErrorNote({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-2xl border border-destructive/50 bg-destructive/10 px-4 py-2.5 text-sm font-bold text-destructive">
      {children}
    </p>
  );
}
