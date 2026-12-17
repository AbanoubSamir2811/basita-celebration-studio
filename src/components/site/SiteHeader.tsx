import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { BRAND, BRAND_TAGLINE } from "@/lib/cake-data";
import { useLang } from "@/lib/i18n";
import { CakeMark } from "./Party";
import { btn } from "./ui";

const navLink =
  "rounded-full px-3 py-1.5 text-sm font-bold text-ink/75 transition-colors hover:bg-sun hover:text-ink data-[status=active]:bg-ink data-[status=active]:text-cream";

export function Brand({ onClick }: { onClick?: () => void }) {
  const { pick, lang } = useLang();
  return (
    <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label={pick(BRAND)} {...(onClick ? { onClick } : {})}>
      <span className="sticker-sm grid size-11 place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:-rotate-12">
        <CakeMark className="size-7" />
      </span>
      <span className="leading-tight">
        <strong className={lang === "ar" ? "font-script block text-2xl" : "font-display block text-xl"}>{pick(BRAND)}</strong>
        <small className="block text-xs text-muted-foreground">{pick(BRAND_TAGLINE)}</small>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const { t, toggle, lang } = useLang();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = (
    <>
      <Link to="/" className={navLink} activeOptions={{ exact: true, includeHash: false }} onClick={close}>
        {t("الرئيسية", "Home")}
      </Link>
      <Link to="/" hash="gallery" className={navLink} activeProps={{ "data-status": "idle" }} onClick={close}>
        {t("التورت", "Our cakes")}
      </Link>
      <Link to="/track" className={navLink} onClick={close}>
        {t("متابعة طلبك", "Track order")}
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-[72px] w-[min(1180px,calc(100%-2rem))] items-center justify-between gap-3">
        <Brand onClick={close} />
        <nav className="hidden items-center gap-1 md:flex" aria-label={t("التنقل", "Navigation")}>
          {links}
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            aria-label={lang === "ar" ? "Switch to English" : "التحويل للعربية"}
            className="cursor-pointer rounded-full border-2 border-ink px-3 py-1.5 text-sm font-bold transition-colors hover:bg-mint"
          >
            {lang === "ar" ? "EN" : "ع"}
          </button>
          <Link to="/order" className={btn("berry", "sm", "hidden sm:inline-flex")} onClick={close}>
            {t("تخيّل تورتتك", "Imagine your cake")}
          </Link>
          <button
            type="button"
            className="grid size-10 cursor-pointer place-items-center rounded-full border-2 border-ink md:hidden"
            aria-expanded={open}
            aria-label={t("القائمة", "Menu")}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open ? (
        <nav className="flex flex-col gap-1 border-t-2 border-ink bg-background px-4 py-3 md:hidden" aria-label={t("التنقل", "Navigation")}>
          {links}
          <Link to="/order" className={btn("berry", "sm", "mt-2 sm:hidden")} onClick={close}>
            {t("تخيّل تورتتك", "Imagine your cake")}
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
