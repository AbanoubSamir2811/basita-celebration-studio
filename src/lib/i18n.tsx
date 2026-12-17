import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Pair } from "./cake-data";

export type Lang = "ar" | "en";

type LangContextValue = {
  lang: Lang;
  toggle: () => void;
  /** Picks the Arabic or English text. */
  t: (ar: string, en: string) => string;
  pick: (pair: Pair | undefined) => string;
  num: (n: number) => string;
  date: (d: string) => string;
  money: (n: number) => string;
};

const LangContext = createContext<LangContextValue | null>(null);
const STORAGE_KEY = "bb-lang";

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ar");

  useEffect(() => {
    if (window.localStorage.getItem(STORAGE_KEY) === "en") setLang("en");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const toggle = useCallback(() => {
    setLang((current) => {
      const next = current === "ar" ? "en" : "ar";
      window.localStorage.setItem(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo<LangContextValue>(() => {
    const locale = lang === "ar" ? "ar-EG" : "en-US";
    const num = (n: number) => new Intl.NumberFormat(locale).format(n);
    return {
      lang,
      toggle,
      t: (ar, en) => (lang === "ar" ? ar : en),
      pick: (pair) => (pair ? pair[lang === "ar" ? 0 : 1] : ""),
      num,
      money: (n) => `${num(n)} ${lang === "ar" ? "ج.م" : "EGP"}`,
      date: (d) => {
        try {
          return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          }).format(new Date(`${d}T00:00:00Z`));
        } catch {
          return d;
        }
      },
    };
  }, [lang, toggle]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const value = useContext(LangContext);
  if (!value) throw new Error("useLang must be used inside LangProvider");
  return value;
}
