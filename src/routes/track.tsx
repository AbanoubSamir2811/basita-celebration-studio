import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Cake, Check, Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { fireConfetti } from "@/components/site/Confetti";
import { Messages, OrderImages, OrderSummary } from "@/components/site/OrderView";
import { Balloon, Sparkle } from "@/components/site/Party";
import { ErrorNote, Field, Panel, StatusPill, btn, linkPlain } from "@/components/site/ui";
import { errorPair } from "@/lib/errors";
import { useLang } from "@/lib/i18n";
import { CLOSED_STATUSES, parseTracking, type CustomerAction, type OrderStatus, type PublicOrder } from "@/lib/orders";
import { replyOrderFn, trackOrderFn } from "@/lib/orders.functions";

const TITLE = "تابع تورتتك | بيتا بسكويتة";
const DESCRIPTION = "افتح لينك المتابعة الخاص بطلبك عشان تشوف السعر والتعديلات وحالة التسليم.";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TrackPage,
});

const STEPS: { label: [string, string]; statuses: OrderStatus[] }[] = [
  { label: ["مراجعة", "Review"], statuses: ["new", "review"] },
  { label: ["عرض سعر", "Quote"], statuses: ["quoted", "negotiating"] },
  { label: ["مؤكد", "Confirmed"], statuses: ["confirmed"] },
  { label: ["بيتجهّز", "Baking"], statuses: ["making"] },
  { label: ["جاهز", "Ready"], statuses: ["ready"] },
  { label: ["تم التسليم", "Delivered"], statuses: ["completed"] },
];

function TrackPage() {
  const { t, pick, num } = useLang();
  const trackOrder = useServerFn(trackOrderFn);
  const replyOrder = useServerFn(replyOrderFn);
  const [input, setInput] = useState("");
  const [tracking, setTracking] = useState<{ id: string; token: string } | null>(null);
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(
    async (target: { id: string; token: string }) => {
      setLoading(true);
      setError("");
      try {
        const result = await trackOrder({ data: target });
        if (!result.ok) {
          setOrder(null);
          setError(pick(errorPair(result.error)));
          return;
        }
        setOrder(result.order);
      } catch {
        setError(pick(errorPair("server")));
      } finally {
        setLoading(false);
      }
    },
    [trackOrder, pick],
  );

  // The private token lives in the link's hash so it is never sent with page requests.
  useEffect(() => {
    const read = () => {
      const parsed = parseTracking(window.location.hash);
      if (!parsed) return;
      setTracking(parsed);
      setInput(window.location.href);
      void load(parsed);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
    // Runs once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = parseTracking(input);
    if (!parsed) {
      setError(t("اللينك مش صحيح.", "Invalid tracking link."));
      return;
    }
    window.history.replaceState(null, "", `/track#${parsed.id}.${parsed.token}`);
    setTracking(parsed);
    void load(parsed);
  };

  const reply = async (action: CustomerAction, text: string) => {
    if (!tracking || !order) return;
    setSending(true);
    setError("");
    try {
      const result = await replyOrder({ data: { ...tracking, version: order.version, action, message: text } });
      if (!result.ok) {
        setError(pick(errorPair(result.error)));
        return;
      }
      setOrder(result.order);
      setMessage("");
      if (action === "accept") fireConfetti({ count: 200, spread: 17 });
    } catch {
      setError(pick(errorPair("server")));
    } finally {
      setSending(false);
    }
  };

  const stepIndex = order ? STEPS.findIndex((step) => step.statuses.includes(order.status)) : -1;
  const open = order ? !CLOSED_STATUSES.includes(order.status) : false;
  const canChange = order ? ["quoted", "review", "negotiating"].includes(order.status) : false;

  return (
    <div className="relative mx-auto w-[min(820px,calc(100%-2rem))] py-12 sm:py-16">
      <Balloon color="var(--lilac)" className="-top-2 hidden md:block ltr:-right-24 rtl:-left-24" size={70} />
      <Balloon color="var(--sun)" className="top-40 hidden md:block ltr:-left-28 rtl:-right-28" size={84} delay={1.6} />
      <Panel className="relative">
        <Sparkle className="absolute -top-5 size-11 text-sun ltr:right-8 rtl:left-8" />
        <h1 className="font-display text-[clamp(3rem,8vw,5.5rem)]">{t("تابع تورتتك.", "Follow your cake")}</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          {t("افتح لينك المتابعة اللي استلمته بعد الطلب.", "Open the private link you received when you sent your request.")}
        </p>
        <form onSubmit={submit} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label={t("لينك المتابعة", "Private tracking link")} className="grow">
            <input className="field" type="text" inputMode="url" dir="ltr" placeholder="https://…" autoComplete="off" value={input} onChange={(e) => setInput(e.target.value)} required />
          </Field>
          <button type="submit" className={btn("berry", "md", "shrink-0")} disabled={loading}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            {t("افتح الطلب", "Open request")}
          </button>
        </form>
        <div className="mt-4">
          <ErrorNote>{error}</ErrorNote>
        </div>

        {order ? (
          <div className="anim-rise-in mt-8 space-y-6 border-t-2 border-dashed border-ink/30 pt-7">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-4xl" dir="ltr">
                {order.id}
              </h2>
              <StatusPill status={order.status} />
              <button type="button" className={`${linkPlain} ms-auto text-sm`} onClick={() => tracking && void load(tracking)} disabled={loading}>
                <RefreshCw className={`me-1 inline size-4 ${loading ? "animate-spin" : ""}`} />
                {t("تحديث", "Refresh")}
              </button>
            </div>

            {order.status !== "cancelled" ? (
              <ol className="grid grid-cols-6 gap-1" aria-label={t("مراحل الطلب", "Request progress")}>
                {STEPS.map((step, i) => {
                  const done = i < stepIndex;
                  const current = i === stepIndex;
                  return (
                    <li key={i} className="relative flex flex-col items-center gap-1.5 text-center" aria-current={current ? "step" : undefined}>
                      {i > 0 ? <span className={`absolute end-1/2 top-4 h-1 w-full -translate-y-1/2 ${i <= stepIndex ? "bg-primary" : "bg-muted"}`} /> : null}
                      <span
                        className={`relative grid size-9 place-items-center rounded-full border-2 border-ink ${done ? "bg-primary text-primary-foreground" : current ? "anim-wiggle bg-sun" : "bg-card"}`}
                      >
                        {done ? <Check className="size-4" strokeWidth={3} /> : current ? <Cake className="size-4" /> : <span className="text-xs font-bold">{num(i + 1)}</span>}
                      </span>
                      <span className={`text-[11px] leading-tight sm:text-sm ${current ? "font-bold" : "text-muted-foreground"}`}>{pick(step.label)}</span>
                    </li>
                  );
                })}
              </ol>
            ) : null}

            <OrderSummary order={order} />
            <OrderImages order={order} />

            {order.price !== null ? (
              <div className="sticker rounded-3xl bg-sun p-5">
                <span className="text-sm font-bold">{t("السعر", "Quote")}</span>
                <strong className="font-display block text-5xl font-normal">
                  {num(order.price)} {t("جنيه", "EGP")}
                </strong>
                {order.deposit !== null ? (
                  <p className="mt-1 font-bold">
                    {t("العربون: ", "Deposit: ")}
                    {num(order.deposit)} {t("جنيه", "EGP")}
                  </p>
                ) : null}
                {order.status === "quoted" ? (
                  <button
                    type="button"
                    className={btn("berry", "md", "mt-4")}
                    disabled={sending}
                    onClick={() => {
                      if (window.confirm(t("تأكد موافقتك على السعر؟", "Accept this quote?"))) void reply("accept", "");
                    }}
                  >
                    <Check className="size-4" />
                    {t("موافق على العرض", "Accept quote")}
                  </button>
                ) : null}
              </div>
            ) : null}

            <div>
              <h3 className="font-display mb-3 text-3xl">{t("المحادثة", "Discussion")}</h3>
              <Messages messages={order.messages} />
            </div>

            {open ? (
              <div className="space-y-3">
                <textarea
                  className="field"
                  rows={3}
                  maxLength={500}
                  value={message}
                  disabled={sending}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-label={t("رسالتك", "Your message")}
                  placeholder={t("اكتب ملاحظة أو تعديل…", "Write a note or change…")}
                />
                <div className="flex flex-wrap gap-3">
                  <button type="button" className={btn("cream")} disabled={sending || !message.trim()} onClick={() => void reply("message", message.trim())}>
                    {t("ابعت رسالة", "Send message")}
                  </button>
                  {canChange ? (
                    <button type="button" className={btn("berry")} disabled={sending || !message.trim()} onClick={() => void reply("change", message.trim())}>
                      {t("اطلب تعديل", "Request a change")}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
