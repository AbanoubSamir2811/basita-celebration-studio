import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { STATUS_LABELS, type OrderStatus } from "@/lib/orders";

const base =
  "sticker pop inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-bold leading-none disabled:cursor-not-allowed disabled:opacity-55";

const sizes = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-4 text-lg",
} as const;

const tones = {
  berry: "bg-primary text-primary-foreground",
  sun: "bg-sun text-ink",
  cream: "bg-card text-ink",
  ink: "bg-ink text-cream",
  mint: "bg-mint text-ink",
} as const;

/** Class names for the site's chunky press-in buttons and button-like links. */
export function btn(tone: keyof typeof tones = "berry", size: keyof typeof sizes = "md", className?: string) {
  return cn(base, sizes[size], tones[tone], className);
}

export const linkPlain =
  "cursor-pointer font-bold underline decoration-2 underline-offset-4 transition-colors hover:text-primary disabled:opacity-50";

const STATUS_TONES: Record<OrderStatus, string> = {
  new: "bg-sun",
  review: "bg-sky",
  quoted: "bg-lilac",
  negotiating: "bg-tangerine",
  confirmed: "bg-mint",
  making: "bg-blush",
  ready: "bg-mint",
  completed: "bg-ink text-cream",
  cancelled: "bg-muted text-muted-foreground",
};

export function StatusPill({ status, className }: { status: OrderStatus; className?: string }) {
  const { pick } = useLang();
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full border-2 border-ink px-3 py-0.5 text-sm font-bold", STATUS_TONES[status], className)}>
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
  return <section className={cn("sticker rounded-3xl bg-card p-5 sm:p-7", className)}>{children}</section>;
}

export function ErrorNote({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-xl border-2 border-destructive bg-card px-3 py-2 text-sm font-bold text-destructive">
      {children}
    </p>
  );
}
