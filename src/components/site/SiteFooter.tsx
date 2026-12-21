import { Link } from "@tanstack/react-router";
import { BRAND, BRAND_TAGLINE, FACEBOOK_URL, INSTAGRAM_URL, WHATSAPP_URL } from "@/lib/cake-data";
import { useLang } from "@/lib/i18n";
import { Sparkle } from "./Party";

const footerLink = "font-bold text-background/75 underline-offset-4 transition-colors hover:text-background hover:underline";

export function SiteFooter() {
  const { t, pick, lang } = useLang();
  return (
    <footer className="relative mt-28 overflow-hidden rounded-t-[2.5rem] bg-foreground text-background">
      <div aria-hidden className="anim-aurora absolute -top-40 size-[30rem] rounded-full bg-berry/40 blur-[110px] ltr:-left-24 rtl:-right-24" />
      <div aria-hidden className="anim-aurora absolute -bottom-52 size-[28rem] rounded-full bg-lilac/40 blur-[110px] ltr:-right-24 rtl:-left-24" style={{ animationDelay: "-6s" }} />
      <Sparkle className="absolute top-10 size-10 text-blush ltr:right-[14%] rtl:left-[14%]" />
      <div className="relative mx-auto flex w-[min(1180px,calc(100%-2rem))] flex-col gap-10 pt-16 pb-28 md:flex-row md:items-end md:justify-between">
        <div>
          <strong className={`${lang === "ar" ? "font-script text-7xl" : "font-display text-5xl"} block text-blush`}>{pick(BRAND)}</strong>
          <span className="mt-2 block text-background/70">{pick(BRAND_TAGLINE)}</span>
        </div>
        <nav className="flex flex-wrap gap-x-7 gap-y-3" aria-label={t("روابط الموقع", "Site links")}>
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
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className={footerLink}>
            Facebook
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={footerLink}>
            {t("واتساب", "WhatsApp")}
          </a>
          <Link to="/admin" className={footerLink}>
            {t("الإدارة", "Studio")}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
