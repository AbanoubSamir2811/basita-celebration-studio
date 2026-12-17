import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpLeft, Instagram, Maximize2, PenLine, Send, Sparkles } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { fireConfetti } from "@/components/site/Confetti";
import { Lightbox } from "@/components/site/Lightbox";
import { Balloon, Bunting, ConfettiRain, FrostingDrip, Kicker, Marquee, Sparkle } from "@/components/site/Party";
import { Reveal } from "@/components/site/Reveal";
import { btn, linkPlain } from "@/components/site/ui";
import { INSTAGRAM_URL, OCCASIONS, OCCASION_IDS, PORTFOLIO, STUDIO_DEMO, type GalleryPhoto } from "@/lib/cake-data";
import { galleryQuery, setPendingReference } from "@/lib/gallery-query";
import { useLang } from "@/lib/i18n";

const TITLE = "بيتا بسكويتة | فكرتك، تورتتك";
const DESCRIPTION = "تورت مخصوصة لعيد الميلاد والخطوبة والفرح والتخرّج. اوصف فكرتك وشوف شكل تورتتك قبل التنفيذ.";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(galleryQuery),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const shell = "mx-auto w-[min(1180px,calc(100%-2rem))]";
const CARD_TONES = ["bg-blush", "bg-mint", "bg-sun", "bg-lilac", "bg-sky", "bg-tangerine"];
const CARD_TILTS = [-2.5, 1.8, -1.2, 2.4, -1.8, 1.2];
const PAGE_SIZE = 6;

function HomePage() {
  return (
    <>
      <Hero />
      <OccasionRibbon />
      <Studio />
      <Gallery />
      <Closing />
    </>
  );
}

function Hero() {
  const { t, lang } = useLang();

  useEffect(() => {
    const timer = window.setTimeout(() => fireConfetti({ x: 0.5, y: 0.3, count: 140, spread: 16 }), 500);
    return () => window.clearTimeout(timer);
  }, []);

  const photos = [PORTFOLIO[0], PORTFOLIO[3], PORTFOLIO[2]];

  return (
    <section className="relative isolate bg-primary text-primary-foreground">
      <ConfettiRain className="-z-10 opacity-80" />
      <Bunting className="absolute inset-x-0 top-0 z-10 h-20 sm:h-28" />
      <Balloon color="var(--sun)" className="top-28 hidden sm:block ltr:left-[3%] rtl:right-[3%]" size={84} />
      <Balloon color="var(--mint)" className="top-52 hidden lg:block ltr:left-[9%] rtl:right-[9%]" size={62} delay={1.4} />
      <Balloon color="var(--lilac)" className="bottom-24 hidden md:block ltr:right-[46%] rtl:left-[46%]" size={70} delay={2.6} />

      <div className={`${shell} grid items-center gap-12 pb-16 pt-32 sm:pt-40 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24`}>
        <div className="relative">
          <h1 className="anim-rise-in text-[clamp(4.2rem,13vw,10.5rem)] leading-[0.95]">
            <span className="font-display block">{t("فكرتك،", "Your idea,")}</span>
            <em
              className={`${lang === "ar" ? "font-script" : "font-display"} relative mt-2 inline-block not-italic text-sun`}
              style={{ animationDelay: "0.15s" }}
            >
              {t("تورتتك.", "your cake.")}
              <svg viewBox="0 0 300 24" aria-hidden className="absolute -bottom-3 start-0 h-4 w-full text-cream" preserveAspectRatio="none">
                <path d="M4 14 C40 2 70 22 110 12 S190 2 230 13 S280 18 296 8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </em>
          </h1>
          <p className="anim-rise-in mt-9 max-w-md text-xl font-medium sm:text-2xl" style={{ animationDelay: "0.25s" }}>
            {t("شوف شكل تورتتك قبل التنفيذ.", "Tell us what you have in mind and see what your cake could look like.")}
          </p>
          <div className="anim-rise-in mt-8 flex flex-wrap items-center gap-5" style={{ animationDelay: "0.4s" }}>
            <Link
              to="/order"
              className={btn("sun", "lg")}
              onMouseEnter={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                fireConfetti({ x: (box.left + box.width / 2) / window.innerWidth, y: box.top / window.innerHeight, count: 36, spread: 8 });
              }}
            >
              <Sparkles className="size-5" />
              {t("تخيّل تورتتك", "Imagine my cake")}
            </Link>
            <Link to="/" hash="gallery" className="font-bold underline decoration-2 underline-offset-4 hover:text-sun">
              {t("شوف التصميمات", "Browse designs")}
            </Link>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[520px]" aria-hidden>
          <div className="anim-spin-slow absolute inset-[6%] rounded-full border-[3px] border-dashed border-cream/50" />
          {photos.map((photo, i) => {
            if (!photo) return null;
            const layout = [
              "inset-x-[18%] top-[4%] w-[64%] z-20",
              "start-0 bottom-[2%] w-[46%] z-30",
              "end-0 bottom-[8%] w-[44%] z-10",
            ][i];
            const tilt = [3, -7, 8][i] ?? 0;
            return (
              <div
                key={photo.id}
                className={`anim-bob absolute ${layout}`}
                style={{ "--tilt": `${tilt}deg`, animationDelay: `${i * 0.9}s` } as CSSProperties}
              >
                <div className="anim-pop-in sticker-lg overflow-hidden rounded-[1.6rem] bg-card p-2" style={{ animationDelay: `${0.35 + i * 0.18}s` }}>
                  <img
                    src={photo.url}
                    alt=""
                    className="aspect-square w-full rounded-[1.1rem] object-cover"
                    {...(i === 0 ? { fetchPriority: "high" as const } : {})}
                  />
                </div>
              </div>
            );
          })}
          <Sparkle className="absolute start-[6%] top-[10%] size-12 text-sun" />
          <Sparkle className="absolute end-[4%] top-[38%] size-9 text-mint" style={{ animationDelay: "0.8s" }} />
          <Sparkle className="absolute bottom-0 start-[44%] size-10 text-cream" style={{ animationDelay: "1.5s" }} />
        </div>
      </div>
    </section>
  );
}

function OccasionRibbon() {
  const { pick } = useLang();
  return (
    <div className="relative z-10 -mt-1">
      <Marquee items={OCCASION_IDS.slice(0, 9).map((id) => pick(OCCASIONS[id]))} className="-rotate-1 scale-x-105" />
    </div>
  );
}

function Studio() {
  const { t } = useLang();
  const steps = [
    { icon: PenLine, text: t("ابدأ بصورة أو وصف", "Start with a photo or a few words") },
    { icon: Sparkles, text: t("شوف تصميم تورتتك", "See your own cake design") },
    { icon: Send, text: t("ابعت طلبك لبيتا", "Send your request to Beta") },
  ];
  return (
    <section className={`${shell} py-20 sm:py-28`} aria-labelledby="studio-title">
      <Reveal>
        <div className="sticker-lg confetti-dots relative grid items-center gap-10 overflow-hidden rounded-[2.2rem] bg-mint p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
          <div>
            <Kicker>{t("على ذوقك، لمناسبتك", "Made for your occasion")}</Kicker>
            <h2 id="studio-title" className="font-display mt-5 text-[clamp(3rem,7vw,5.5rem)]">
              {t("تخيّل تورتتك.", "Imagine your cake.")}
            </h2>
            <p className="mt-4 max-w-md text-lg">
              {t(
                "ابدأ بصورة أو وصف، وشوف تصميم تورتتك قبل التنفيذ.",
                "Start with a photo or a few words. See your own cake design before it is made.",
              )}
            </p>
            <ol className="mt-6 space-y-2.5">
              {steps.map((step, i) => (
                <li key={i} className="flex items-center gap-3 font-bold">
                  <span className="sticker-sm grid size-9 shrink-0 place-items-center rounded-full bg-card">
                    <step.icon className="size-4" />
                  </span>
                  {step.text}
                </li>
              ))}
            </ol>
            <Link to="/order" className={btn("berry", "lg", "mt-8")}>
              {t("ابدأ التصميم", "Start designing")}
            </Link>
          </div>

          <div className="relative mx-auto w-full max-w-[460px] pb-10 pt-4">
            <figure className="sticker-lg rotate-2 overflow-hidden rounded-[1.8rem] bg-card p-2.5 transition-transform duration-500 hover:rotate-0">
              <img
                src={STUDIO_DEMO.result}
                alt={t("تصور لتورتة باللون الأزرق ومراكب شراعية", "Concept of a blue cake with sailboats")}
                loading="lazy"
                width={560}
                height={560}
                className="aspect-square w-full rounded-[1.2rem] object-cover"
              />
              <figcaption className="flex items-center justify-center gap-2 py-2 text-sm font-bold">
                <Sparkles className="size-4 text-primary" />
                {t("تصوّر بالذكاء الاصطناعي", "AI cake concept")}
              </figcaption>
            </figure>
            <figure className="anim-wiggle sticker absolute -bottom-1 end-[-4%] w-[42%] overflow-hidden rounded-2xl bg-card p-1.5">
              <img
                src={STUDIO_DEMO.reference}
                alt={t("رسمة مركب شراعي", "Drawing of a sailboat")}
                loading="lazy"
                width={480}
                height={360}
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
              <figcaption className="py-1 text-center text-xs font-bold">{t("الصورة المرجعية", "Your inspiration")}</figcaption>
            </figure>
            <Sparkle className="absolute -top-3 start-[-3%] size-12 text-sun" />
            <Sparkle className="absolute end-[6%] top-[12%] size-8 text-primary" style={{ animationDelay: "1s" }} />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Gallery() {
  const { t } = useLang();
  const navigate = useNavigate();
  const { data: photos } = useSuspenseQuery(galleryQuery);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [active, setActive] = useState<GalleryPhoto | null>(null);
  const alt = (photo: GalleryPhoto) => photo.title || t("تورتة من شغل بيتا", "A cake made by Beta");

  return (
    <section id="gallery" className={`${shell} scroll-mt-24 pb-10`} aria-labelledby="gallery-title">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Kicker className="bg-blush">{t("من شغل بيتا", "Handmade by Beta")}</Kicker>
          <h2 id="gallery-title" className="font-display mt-5 text-[clamp(3rem,7vw,5.5rem)]">
            {t("أفكار لمناسبتك.", "A little inspiration.")}
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">
            {t("اختار تورتة تعجبك وشوف تفاصيلها أو اعمل تصميمك عليها.", "Pick a cake to see it up close and make it your own.")}
          </p>
        </div>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={btn("cream", "sm")}>
          <Instagram className="size-4" />
          {t("شوفنا على إنستجرام", "More on Instagram")}
        </a>
      </Reveal>

      <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-7 lg:grid-cols-3">
        {photos.slice(0, visible).map((photo, i) => (
          <Reveal key={photo.id} delay={(i % 3) * 90}>
            <button
              type="button"
              onClick={() => setActive(photo)}
              className={`sticker group relative block w-full cursor-pointer overflow-hidden rounded-[1.6rem] p-2 transition-transform duration-300 hover:-translate-y-2 hover:rotate-0 sm:p-3 ${CARD_TONES[i % CARD_TONES.length]}`}
              style={{ rotate: `${CARD_TILTS[i % CARD_TILTS.length] ?? 0}deg` }}
              aria-label={`${t("كبّر الصورة", "Enlarge photo")} ${i + 1}`}
            >
              <img
                src={photo.url}
                alt={alt(photo)}
                loading="lazy"
                className="aspect-square w-full rounded-[1.1rem] border-2 border-ink object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <span className="sticker-sm absolute bottom-4 start-4 grid size-9 place-items-center rounded-full bg-card transition-transform group-hover:scale-110 group-hover:bg-sun sm:bottom-6 sm:start-6">
                <Maximize2 className="size-4" />
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      {visible < photos.length ? (
        <div className="mt-10 text-center">
          <button type="button" className={btn("cream")} onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            {t("شوف تورت أكتر", "Show more cakes")}
          </button>
        </div>
      ) : null}

      <Lightbox src={active?.url ?? null} alt={active ? alt(active) : ""} onClose={() => setActive(null)}>
        <button
          type="button"
          className={btn("berry")}
          onClick={() => {
            if (active) setPendingReference(active.url);
            void navigate({ to: "/order" });
          }}
        >
          <Sparkles className="size-4" />
          {t("اعمل تصميمك عليها", "Design from this cake")}
        </button>
      </Lightbox>
    </section>
  );
}

function Closing() {
  const { t } = useLang();
  return (
    <section className={`${shell} pt-16`}>
      <Reveal>
        <div className="sticker-lg relative flex flex-col items-start gap-6 overflow-hidden rounded-[2.2rem] bg-tangerine px-6 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-12 sm:py-16">
          <Balloon color="var(--berry)" className="-top-6 opacity-90 ltr:right-[30%] rtl:left-[30%]" size={64} />
          <Balloon color="var(--sun)" className="-bottom-24 ltr:right-[42%] rtl:left-[42%]" size={78} delay={1.8} />
          <h2 className="font-display relative text-[clamp(2.8rem,7vw,5rem)]">{t("عندك فكرة تانية؟", "Have something else in mind?")}</h2>
          <Link
            to="/order"
            className={btn("ink", "lg", "relative shrink-0")}
            onClick={() => fireConfetti({ x: 0.5, y: 0.6, count: 90 })}
          >
            {t("نتخيلها سوا", "Let's imagine it")}
            <ArrowUpLeft className="size-5 ltr:rotate-90" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
