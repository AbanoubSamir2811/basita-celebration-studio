import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpLeft, Instagram, Maximize2, PenLine, Send, Sparkles } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { fireConfetti } from "@/components/site/Confetti";
import { Lightbox } from "@/components/site/Lightbox";
import { Balloon, Bunting, ConfettiRain, Kicker, Marquee, Sparkle } from "@/components/site/Party";
import { Reveal } from "@/components/site/Reveal";
import { btn } from "@/components/site/ui";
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
const PAGE_SIZE = 6;
const heading = "font-display text-[clamp(2.6rem,6.2vw,5rem)] leading-[1.15]";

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
    const timer = window.setTimeout(() => fireConfetti({ x: 0.5, y: 0.3, count: 150, spread: 16 }), 500);
    return () => window.clearTimeout(timer);
  }, []);

  const [main, second, third] = [PORTFOLIO[0], PORTFOLIO[3], PORTFOLIO[5]];

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="anim-aurora absolute -top-40 size-[44rem] rounded-full bg-blush blur-[120px] ltr:-right-40 rtl:-left-40" />
        <div className="anim-aurora absolute top-24 size-[38rem] rounded-full bg-lilac/80 blur-[130px] ltr:-left-48 rtl:-right-48" style={{ animationDelay: "-5s" }} />
        <div className="anim-aurora absolute -bottom-40 start-1/3 size-[32rem] rounded-full bg-tangerine/60 blur-[130px]" style={{ animationDelay: "-10s" }} />
      </div>
      <ConfettiRain className="-z-10 opacity-70" />
      <Bunting className="absolute inset-x-0 top-0 h-16 opacity-90 sm:h-24" />
      <Balloon color="var(--lilac)" className="top-32 hidden sm:block ltr:left-[2%] rtl:right-[2%]" size={78} />
      <Balloon color="var(--blush)" className="bottom-10 hidden lg:block ltr:left-[40%] rtl:right-[40%]" size={64} delay={1.6} />
      <Balloon color="var(--sun)" className="top-28 hidden xl:block ltr:right-[1.5%] rtl:left-[1.5%]" size={58} delay={2.8} />

      <div className={`${shell} grid items-center gap-14 pb-20 pt-28 sm:pt-36 lg:grid-cols-[1.1fr_0.9fr] lg:pb-28`}>
        <div>
          <span className="anim-rise-in inline-flex items-center gap-2 rounded-full border border-line bg-card/70 px-4 py-1.5 text-sm font-bold backdrop-blur-sm">
            <Sparkle className="size-4 text-berry" />
            {t("على ذوقك، لمناسبتك", "Made for your occasion")}
          </span>
          <h1 className="anim-rise-in mt-6 text-[clamp(3.6rem,10.5vw,8.5rem)] leading-[1.08]" style={{ animationDelay: "0.1s" }}>
            <span className="font-display block">{t("فكرتك،", "Your idea,")}</span>
            <em className={`${lang === "ar" ? "font-script text-[1.18em]" : "font-display"} text-glow anim-sheen block pb-4 not-italic`}>
              {t("تورتتك.", "your cake.")}
            </em>
          </h1>
          <p className="anim-rise-in mt-4 max-w-md text-xl text-muted-foreground sm:text-2xl" style={{ animationDelay: "0.25s" }}>
            {t("شوف شكل تورتتك قبل التنفيذ.", "Tell us what you have in mind and see what your cake could look like.")}
          </p>
          <div className="anim-rise-in mt-9 flex flex-wrap items-center gap-5" style={{ animationDelay: "0.4s" }}>
            <Link
              to="/order"
              className={btn("berry", "lg")}
              onMouseEnter={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                fireConfetti({ x: (box.left + box.width / 2) / window.innerWidth, y: box.top / window.innerHeight, count: 36, spread: 8 });
              }}
            >
              <Sparkles className="size-5" />
              {t("تخيّل تورتتك", "Imagine my cake")}
            </Link>
            <Link to="/" hash="gallery" className={btn("cream", "lg")}>
              {t("شوف التصميمات", "Browse designs")}
            </Link>
          </div>
        </div>

        <div className="relative mx-auto aspect-[5/6] w-full max-w-[500px]">
          <div aria-hidden className="anim-spin-slow absolute -inset-[5%] rounded-full border border-dashed border-foreground/20" />
          <div aria-hidden className="bg-party absolute inset-[10%] rounded-[45%] opacity-35 blur-3xl" />
          {main ? (
            <div className="anim-bob absolute inset-x-[10%] top-0" style={{ "--tilt": "2deg" } as CSSProperties}>
              <div className="anim-pop-in overflow-hidden rounded-[2.4rem] border-[6px] border-card shadow-[0_50px_90px_-40px_var(--berry-deep)]" style={{ animationDelay: "0.3s" }}>
                <img src={main.url} alt={t("تورتة من شغل بيتا", "A cake made by Beta")} fetchPriority="high" className="aspect-[4/5] w-full object-cover" />
              </div>
            </div>
          ) : null}
          {second ? (
            <div aria-hidden className="anim-bob absolute bottom-[2%] start-0 w-[40%]" style={{ "--tilt": "-7deg", animationDelay: "0.9s" } as CSSProperties}>
              <div className="anim-pop-in overflow-hidden rounded-[1.8rem] border-[5px] border-card shadow-[0_30px_60px_-30px_var(--ink)]" style={{ animationDelay: "0.5s" }}>
                <img src={second.url} alt="" className="aspect-square w-full object-cover" />
              </div>
            </div>
          ) : null}
          {third ? (
            <div aria-hidden className="anim-bob absolute bottom-[10%] end-0 w-[36%]" style={{ "--tilt": "8deg", animationDelay: "1.7s" } as CSSProperties}>
              <div className="anim-pop-in overflow-hidden rounded-[1.8rem] border-[5px] border-card shadow-[0_30px_60px_-30px_var(--ink)]" style={{ animationDelay: "0.7s" }}>
                <img src={third.url} alt="" className="aspect-square w-full object-cover" />
              </div>
            </div>
          ) : null}
          <div className="anim-pop-in absolute end-[2%] top-[9%] flex items-center gap-2 rounded-full border border-line bg-card/85 px-4 py-2 text-sm font-bold shadow-[0_18px_40px_-20px_var(--ink)] backdrop-blur-md" style={{ animationDelay: "1s" }}>
            <Sparkles className="size-4 text-berry" />
            {t("تصوّر بالذكاء الاصطناعي", "AI cake concept")}
          </div>
          <Sparkle className="absolute start-[2%] top-[14%] size-11 text-lilac" />
          <Sparkle className="absolute end-[10%] top-[48%] size-8 text-berry" style={{ animationDelay: "0.8s" }} />
          <Sparkle className="absolute bottom-[-2%] start-[46%] size-9 text-tangerine" style={{ animationDelay: "1.5s" }} />
        </div>
      </div>
    </section>
  );
}

function OccasionRibbon() {
  const { pick } = useLang();
  return <Marquee items={OCCASION_IDS.slice(0, 9).map((id) => pick(OCCASIONS[id]))} />;
}

function Studio() {
  const { t, num } = useLang();
  const steps = [
    { icon: PenLine, text: t("ابدأ بصورة أو وصف", "Start with a photo or a few words"), tone: "tint-blush" },
    { icon: Sparkles, text: t("شوف تصميم تورتتك", "See your own cake design"), tone: "tint-lilac" },
    { icon: Send, text: t("ابعت طلبك لبيتا", "Send your request to Beta"), tone: "tint-sun" },
  ];
  return (
    <section className={`${shell} py-24 sm:py-32`} aria-labelledby="studio-title">
      <Reveal>
        <div className="sticker-lg relative grid items-center gap-12 overflow-hidden rounded-[2.6rem] bg-card/80 p-6 backdrop-blur-md sm:p-10 lg:grid-cols-2 lg:p-16">
          <div aria-hidden className="anim-aurora absolute -bottom-40 size-[30rem] rounded-full bg-lilac/60 blur-[110px] ltr:-right-32 rtl:-left-32" />
          <div aria-hidden className="anim-aurora absolute -top-40 size-[26rem] rounded-full bg-blush/70 blur-[110px] ltr:-left-24 rtl:-right-24" style={{ animationDelay: "-7s" }} />
          <div className="relative">
            <Kicker>{t("على ذوقك، لمناسبتك", "Made for your occasion")}</Kicker>
            <h2 id="studio-title" className={`${heading} mt-5`}>
              {t("تخيّل تورتتك.", "Imagine your cake.")}
            </h2>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              {t(
                "ابدأ بصورة أو وصف، وشوف تصميم تورتتك قبل التنفيذ.",
                "Start with a photo or a few words. See your own cake design before it is made.",
              )}
            </p>
            <ol className="mt-8 space-y-3">
              {steps.map((step, i) => (
                <li key={i} className={`flex items-center gap-4 rounded-2xl border border-line p-3 font-bold transition-transform hover:-translate-y-1 ${step.tone}`}>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-card shadow-[0_8px_18px_-10px_var(--ink)]">
                    <step.icon className="size-5 text-berry" />
                  </span>
                  <span className="grow">{step.text}</span>
                  <span className="font-display text-3xl text-foreground/20">{num(i + 1)}</span>
                </li>
              ))}
            </ol>
            <Link to="/order" className={btn("berry", "lg", "mt-9")}>
              {t("ابدأ التصميم", "Start designing")}
            </Link>
          </div>

          <div className="relative mx-auto w-full max-w-[440px] pb-12 pt-4">
            <figure className="rotate-2 overflow-hidden rounded-[2.2rem] border-[6px] border-card bg-card shadow-[0_50px_90px_-45px_var(--berry-deep)] transition-transform duration-500 hover:rotate-0">
              <img
                src={STUDIO_DEMO.result}
                alt={t("تصور لتورتة باللون الأزرق ومراكب شراعية", "Concept of a blue cake with sailboats")}
                loading="lazy"
                width={560}
                height={560}
                className="aspect-square w-full rounded-[1.7rem] object-cover"
              />
              <figcaption className="flex items-center justify-center gap-2 py-3 text-sm font-bold">
                <Sparkles className="size-4 text-berry" />
                {t("تصوّر بالذكاء الاصطناعي", "AI cake concept")}
              </figcaption>
            </figure>
            <figure className="anim-wiggle absolute -bottom-1 end-[-5%] w-[42%] overflow-hidden rounded-3xl border-[5px] border-card bg-card shadow-[0_30px_60px_-30px_var(--ink)]">
              <img
                src={STUDIO_DEMO.reference}
                alt={t("رسمة مركب شراعي", "Drawing of a sailboat")}
                loading="lazy"
                width={480}
                height={360}
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <figcaption className="py-1.5 text-center text-xs font-bold">{t("الصورة المرجعية", "Your inspiration")}</figcaption>
            </figure>
            <Sparkle className="absolute -top-3 start-[-3%] size-12 text-berry" />
            <Sparkle className="absolute end-[4%] top-[10%] size-8 text-lilac" style={{ animationDelay: "1s" }} />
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
          <Kicker>{t("من شغل بيتا", "Handmade by Beta")}</Kicker>
          <h2 id="gallery-title" className={`${heading} mt-5`}>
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

      <div className="mt-12 grid grid-flow-dense grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
        {photos.slice(0, visible).map((photo, i) => {
          const big = i % 6 === 0;
          return (
            <Reveal key={photo.id} delay={(i % 3) * 80} className={big ? "col-span-2 row-span-2" : ""}>
              <button
                type="button"
                onClick={() => setActive(photo)}
                className="group relative block h-full w-full cursor-pointer overflow-hidden rounded-[2rem] border-[5px] border-card shadow-[0_30px_60px_-36px_var(--ink)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_44px_80px_-36px_var(--berry-deep)]"
                aria-label={`${t("كبّر الصورة", "Enlarge photo")} ${i + 1}`}
              >
                <img
                  src={photo.url}
                  alt={alt(photo)}
                  loading="lazy"
                  className="aspect-square h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <span aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/55 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="absolute bottom-4 start-4 grid size-11 place-items-center rounded-full bg-card/90 text-foreground shadow-[0_10px_24px_-12px_var(--ink)] backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                  <Maximize2 className="size-4" />
                </span>
              </button>
            </Reveal>
          );
        })}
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
    <section className={`${shell} pt-20`}>
      <Reveal>
        <div className="bg-party anim-sheen relative flex flex-col items-start gap-8 overflow-hidden rounded-[2.6rem] px-7 py-14 text-primary-foreground shadow-[0_50px_100px_-50px_var(--berry-deep)] sm:flex-row sm:items-center sm:justify-between sm:px-14 sm:py-20">
          <ConfettiRain className="opacity-60" />
          <Balloon color="var(--sun)" className="-bottom-28 ltr:right-[40%] rtl:left-[40%]" size={74} delay={1.8} />
          <Sparkle className="absolute top-8 size-10 text-card ltr:right-[34%] rtl:left-[34%]" />
          <h2 className={`${heading} relative`}>{t("عندك فكرة تانية؟", "Have something else in mind?")}</h2>
          <Link
            to="/order"
            className={btn("sun", "lg", "relative shrink-0")}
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
