import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

const FLAG_COLORS = ["var(--sun)", "var(--mint)", "var(--cream)", "var(--lilac)", "var(--tangerine)", "var(--sky)"];

/** A string of party flags that sways gently. */
export function Bunting({ className, flags = 16 }: { className?: string; flags?: number }) {
  const width = 1200;
  const step = width / flags;
  const sag = (x: number) => 14 + Math.sin((x / width) * Math.PI) * 46;
  return (
    <svg
      viewBox={`0 0 ${width} 130`}
      preserveAspectRatio="none"
      aria-hidden
      className={cn("anim-swing pointer-events-none w-full", className)}
    >
      <path
        d={`M0 14 Q ${width / 2} ${14 + 92} ${width} 14`}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
      />
      {Array.from({ length: flags }, (_, i) => {
        const x = i * step + step * 0.18;
        const w = step * 0.64;
        const y1 = sag(x);
        const y2 = sag(x + w);
        return (
          <path
            key={i}
            d={`M${x} ${y1} L${x + w} ${y2} L${x + w / 2} ${(y1 + y2) / 2 + 52} Z`}
            fill={FLAG_COLORS[i % FLAG_COLORS.length]}
            stroke="var(--ink)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

export function Balloon({
  color,
  className,
  delay = 0,
  size = 90,
}: {
  color: string;
  className?: string;
  delay?: number;
  size?: number;
}) {
  return (
    <div
      aria-hidden
      className={cn("anim-balloon pointer-events-none absolute", className)}
      style={{ animationDelay: `${delay}s`, width: size }}
    >
      <svg viewBox="0 0 90 190" className="w-full overflow-visible">
        <path d="M45 112 C 30 135, 62 150, 44 188" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="45" cy="56" rx="40" ry="50" fill={color} stroke="var(--ink)" strokeWidth="3" />
        <path d="M38 105 L52 105 L45 116 Z" fill={color} stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
        <path d="M22 38 C 26 24, 36 18, 44 17" fill="none" stroke="var(--cream)" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
      </svg>
    </div>
  );
}

export function Sparkle({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("anim-twinkle", className)} style={style}>
      <path
        d="M20 2 C22 13 27 18 38 20 C27 22 22 27 20 38 C18 27 13 22 2 20 C13 18 18 13 20 2 Z"
        fill="currentColor"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Icing dripping down from the section above. */
export function FrostingDrip({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden className={cn("block h-12 w-full sm:h-20", className)}>
      <path
        d="M0 0 H1200 V22 C1170 22 1168 62 1140 62 C1112 62 1112 26 1084 26 C1050 26 1052 84 1016 84 C980 84 984 30 950 30 C922 30 922 54 896 54 C868 54 870 24 840 24 C806 24 808 74 772 74 C738 74 740 28 708 28 C680 28 680 48 654 48 C626 48 628 22 598 22 C562 22 566 86 528 86 C492 86 496 30 462 30 C434 30 434 58 406 58 C378 58 380 26 350 26 C318 26 320 70 286 70 C252 70 254 24 222 24 C194 24 194 50 166 50 C138 50 140 28 110 28 C78 28 80 78 46 78 C18 78 22 22 0 22 Z"
        fill={color}
      />
    </svg>
  );
}

/** A birthday cake with flickering candles. */
export function CakeArt({ className, lit = true }: { className?: string; lit?: boolean }) {
  return (
    <svg viewBox="0 0 200 190" aria-hidden className={className}>
      {[62, 100, 138].map((x, i) => (
        <g key={x}>
          <rect x={x - 5} y="44" width="10" height="34" rx="3" fill={FLAG_COLORS[(i + 1) % 6]} stroke="var(--ink)" strokeWidth="3" />
          {lit && (
            <path
              className="anim-flicker"
              style={{ animationDelay: `${i * 0.23}s`, transformBox: "fill-box" }}
              d={`M${x} 16 C${x + 9} 28 ${x + 7} 40 ${x} 40 C${x - 7} 40 ${x - 9} 28 ${x} 16 Z`}
              fill="var(--tangerine)"
              stroke="var(--ink)"
              strokeWidth="2.5"
            />
          )}
        </g>
      ))}
      <rect x="40" y="76" width="120" height="46" rx="12" fill="var(--blush)" stroke="var(--ink)" strokeWidth="3.5" />
      <path
        d="M40 92 C52 110 64 110 76 96 C88 112 100 112 112 96 C124 110 136 110 148 96 C152 102 157 104 160 100 V88 C160 80 154 76 148 76 H52 C46 76 40 80 40 88 Z"
        fill="var(--berry)"
        stroke="var(--ink)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <rect x="20" y="120" width="160" height="50" rx="14" fill="var(--sun)" stroke="var(--ink)" strokeWidth="3.5" />
      <path
        d="M20 138 C34 158 48 158 62 142 C76 160 90 160 104 142 C118 158 132 158 146 142 C158 156 170 156 180 146 V134 C180 126 174 120 166 120 H34 C26 120 20 126 20 134 Z"
        fill="var(--cream)"
        stroke="var(--ink)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <rect x="6" y="168" width="188" height="14" rx="7" fill="var(--mint)" stroke="var(--ink)" strokeWidth="3.5" />
    </svg>
  );
}

/** Small cake mark used for the logo. */
export function CakeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4 C18 6.5 17.5 9 16 9 C14.5 9 14 6.5 16 4 Z" fill="currentColor" />
      <path d="M16 9 V13" />
      <rect x="8" y="13" width="16" height="6" rx="2" />
      <rect x="4.5" y="19" width="23" height="7" rx="2" />
      <path d="M4.5 22.5 C7 25 9.5 25 12 22.5 C14.5 25 17.5 25 20 22.5 C22.5 25 25 25 27.5 22.5" />
    </svg>
  );
}

/** Looping ribbon of words. Decorative, so it is hidden from screen readers. */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const loop = [...items, ...items, ...items, ...items];
  return (
    <div aria-hidden dir="ltr" className={cn("overflow-hidden border-y-[3px] border-ink bg-sun py-3", className)}>
      <div className="anim-marquee flex w-max items-center gap-8 whitespace-nowrap">
        {loop.map((item, i) => (
          <span key={i} className="font-display flex items-center gap-8 text-2xl text-ink sm:text-3xl">
            {item}
            <span className="text-berry">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const RAIN = [
  [4, 0, 9, "berry"], [11, 3, 12, "sun"], [19, 1, 8, "mint"], [27, 5, 11, "cream"], [35, 2, 10, "lilac"],
  [44, 6, 13, "sun"], [52, 0.5, 9, "tangerine"], [60, 4, 12, "mint"], [68, 2.5, 8, "cream"], [76, 7, 11, "sun"],
  [84, 1.5, 10, "lilac"], [92, 5.5, 13, "mint"], [97, 3.5, 9, "tangerine"],
] as const;

/** Slow confetti drifting down behind a section. */
export function ConfettiRain({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {RAIN.map(([left, delay, duration, color], i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${left}%`,
            background: `var(--${color})`,
            animationDelay: `${delay}s`,
            animationDuration: `${duration}s`,
            borderRadius: i % 3 === 0 ? "999px" : "2px",
            width: i % 3 === 0 ? 10 : 9,
            height: i % 3 === 0 ? 10 : 16,
          }}
        />
      ))}
    </div>
  );
}

export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("sticker-sm inline-flex -rotate-2 items-center gap-2 rounded-full bg-sun px-4 py-1 text-sm font-bold text-ink", className)}>
      <span className="text-berry">✦</span>
      {children}
    </span>
  );
}
