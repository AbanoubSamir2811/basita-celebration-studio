import { Download } from "lucide-react";
import { useState } from "react";
import { FLAVORS, OCCASIONS, type Pair } from "@/lib/cake-data";
import { useLang } from "@/lib/i18n";
import { downloadImage } from "@/lib/images";
import type { OrderMessage, PublicOrder } from "@/lib/orders";
import { Lightbox } from "./Lightbox";
import { linkPlain } from "./ui";

const lookup = (table: Record<string, Pair>, key: string): Pair | undefined => table[key];

/** The cake details every order shows, for both the customer and the studio. */
export function OrderSummary({ order, extra = [] }: { order: PublicOrder; extra?: [string, string][] }) {
  const { t, pick, num, date } = useLang();
  const rows: [string, string][] = [
    [t("الاسم", "Name"), order.alias],
    [t("المناسبة", "Occasion"), pick(lookup(OCCASIONS, order.occasion)) || order.occasion],
    [t("عدد الأفراد", "Servings"), num(order.servings)],
    [t("الطعم", "Flavor"), pick(lookup(FLAVORS, order.flavor)) || order.flavor],
    [t("ميعاد الاستلام", "Pickup date"), date(order.delivery)],
    ...extra,
    ...(order.idea ? ([[t("الوصف", "Description"), order.idea]] as [string, string][]) : []),
    ...(order.customerNote ? ([[t("ملاحظات العميل", "Customer notes"), order.customerNote]] as [string, string][]) : []),
  ];
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 rounded-2xl border border-line bg-background p-4">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-sm font-bold text-muted-foreground">{label}</dt>
          <dd className="whitespace-pre-wrap break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function OrderImages({ order }: { order: PublicOrder }) {
  const { t, num } = useLang();
  const [open, setOpen] = useState<{ src: string; caption: string } | null>(null);
  const entries: { src: string; caption: string; concept: boolean }[] = [
    ...(order.conceptUrl ? [{ src: order.conceptUrl, caption: t("التصوّر المبدئي", "Cake concept"), concept: true }] : []),
    ...order.referenceUrls.map((src, i) => ({
      src,
      caption: i === 0 ? t("المرجع الأساسي", "Main reference") : `${t("مرجع مساعد", "Supporting reference")} ${num(i + 1)}`,
      concept: false,
    })),
  ];
  if (entries.length === 0) return null;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {entries.map((entry) => (
          <figure key={entry.src} className={entry.concept ? "col-span-2 row-span-2" : ""}>
            <button type="button" onClick={() => setOpen(entry)} className="block w-full cursor-pointer overflow-hidden rounded-2xl border border-line transition-transform hover:-rotate-1 hover:scale-[1.02]">
              <img src={entry.src} alt={entry.caption} loading="lazy" className="aspect-square w-full object-cover" />
            </button>
            <figcaption className="mt-1 flex items-center justify-between gap-2 text-xs font-bold">
              {entry.caption}
              {entry.concept ? (
                <button type="button" className={linkPlain} onClick={() => void downloadImage(entry.src, `${order.id}.jpg`)}>
                  <Download className="me-1 inline size-3.5" />
                  {t("تحميل المعاينة", "Download preview")}
                </button>
              ) : null}
            </figcaption>
          </figure>
        ))}
      </div>
      <Lightbox src={open?.src ?? null} alt={open?.caption ?? ""} onClose={() => setOpen(null)} />
    </>
  );
}

export function Messages({ messages }: { messages: OrderMessage[] }) {
  const { t } = useLang();
  if (messages.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("لسه مفيش رسائل.", "No messages yet.")}</p>;
  }
  return (
    <div className="space-y-3">
      {messages.map((message, i) => (
        <div key={i} className={`flex ${message.from === "customer" ? "justify-start" : "justify-end"}`}>
          <div className={`max-w-[85%] rounded-2xl border border-line px-4 py-2 ${message.from === "customer" ? "tint-sun" : "tint-mint"}`}>
            <small className="block text-xs font-bold opacity-70">{message.from === "customer" ? t("العميل", "Customer") : t("الإدارة", "Studio")}</small>
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
