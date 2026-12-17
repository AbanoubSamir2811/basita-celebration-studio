import { useEffect, useRef } from "react";

const EVENT = "bb:confetti";
type Burst = { x?: number; y?: number; count?: number; spread?: number };

/** Throws a burst of confetti. x and y are viewport fractions (0–1). */
export function fireConfetti(burst: Burst = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<Burst>(EVENT, { detail: burst }));
}

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  spin: number;
  angle: number;
  color: string;
  shape: 0 | 1 | 2;
  life: number;
};

/** One fixed canvas for the whole site; it only animates while pieces are in the air. */
export function ConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const styles = getComputedStyle(document.documentElement);
    const colors = ["--berry", "--sun", "--mint", "--tangerine", "--lilac", "--sky"].map((name) =>
      styles.getPropertyValue(name).trim(),
    );
    let pieces: Piece[] = [];
    let frame = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces = pieces.filter((p) => p.life > 0 && p.y < window.innerHeight + 40);
      for (const p of pieces) {
        p.vy += 0.22;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        p.life -= 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = Math.min(1, p.life / 30);
        ctx.fillStyle = p.color;
        if (p.shape === 0) ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        else if (p.shape === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.size / 2);
          ctx.lineTo(p.size / 2, p.size / 2);
          ctx.lineTo(-p.size / 2, p.size / 2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      frame = pieces.length > 0 ? requestAnimationFrame(tick) : 0;
      if (!frame) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    const onBurst = (event: Event) => {
      if (reduce.matches) return;
      const detail = (event as CustomEvent<Burst>).detail ?? {};
      const originX = (detail.x ?? 0.5) * window.innerWidth;
      const originY = (detail.y ?? 0.35) * window.innerHeight;
      const count = detail.count ?? 120;
      const spread = detail.spread ?? 14;
      for (let i = 0; i < count; i++) {
        const direction = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * spread;
        pieces.push({
          x: originX,
          y: originY,
          vx: Math.cos(direction) * speed,
          vy: Math.sin(direction) * speed - 6,
          size: 7 + Math.random() * 9,
          spin: (Math.random() - 0.5) * 0.4,
          angle: Math.random() * Math.PI,
          color: colors[i % colors.length] ?? "currentColor",
          shape: (i % 3) as 0 | 1 | 2,
          life: 130 + Math.random() * 70,
        });
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };

    window.addEventListener(EVENT, onBurst);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener(EVENT, onBurst);
      window.removeEventListener("resize", resize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[70] h-full w-full" />;
}
