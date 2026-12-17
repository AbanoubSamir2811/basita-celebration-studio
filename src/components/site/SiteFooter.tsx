import { Link } from "@tanstack/react-router";
import { BRAND, BRAND_TAGLINE, INSTAGRAM_URL } from "@/lib/cake-data";
import { useLang } from "@/lib/i18n";
import { Sparkle } from "./Party";

const footerLink = "font-bold text-cream/80 underline-offset-4 transition-colors hover:text-sun hover:underline";

export function SiteFooter() {
  const { t, pick, lang } = useLang();
  return (
    <footer className="relative mt-24 border-t-[3px] border-ink bg-ink text-cream">
      <Sparkle className="absolute -top-6 size-12 text-sun ltr:right-[12%] rtl:left-[12%]" />
      <div className="mx-auto flex w-[min(1180px,calc(100%-2rem))] flex-col gap-8 py-12 md:flex-row md:items-end md:justify-between">
        <div>
          <strong className={lang === "ar" ? "font-script block text-5xl text-sun" : "font-display block text-4xl text-sun"}>{pick(BRAND)}</strong>
          <span className="mt-1 block text-cream/70">{pick(BRAND_TAGLINE)}</span>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-3" aria-label={t("روابط الموقع", "Site links")}>
          <Link to="/" hash="gallery" className={footerLink}>
            {t("التورت", "Our cakes")}
          </Link>
          <Link to="/order" className={footerLink}>
            {t("تخيّل تورتتك", "Imagine your cake")}
          </Link>
          <Link to="/track" className={footerLink}>
            {t("متابعة طلبك", "Track order")}
          </Link>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={footerLink}>
            Instagram
          </a>
          <Link to="/admin" className={footerLink}>
            {t("الإدارة", "Studio")}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
