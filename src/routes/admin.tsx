import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, LogOut, RefreshCw } from "lucide-react";
import { useCallback, useState, type FormEvent } from "react";
import { GalleryAdmin } from "@/components/admin/GalleryAdmin";
import { OrderDetail } from "@/components/admin/OrderDetail";
import { Kicker } from "@/components/site/Party";
import { ErrorNote, Field, Panel, StatusPill, btn, linkPlain } from "@/components/site/ui";
import { BRAND } from "@/lib/cake-data";
import { errorPair } from "@/lib/errors";
import { useLang } from "@/lib/i18n";
import { ACCEPTED_STATUSES, STATUS_IDS, STATUS_LABELS, financialNumbers, todayCairo, type AdminOrder, type OrderStatus } from "@/lib/orders";
import { adminGetFn, adminListFn } from "@/lib/orders.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "إدارة التورت | بيتا بسكويتة" },
      { name: "description", content: "لوحة إدارة طلبات بيتا بسكويتة: الطلبات، التسليمات، الحسابات والصور." },
      { property: "og:title", content: "إدارة التورت | بيتا بسكويتة" },
      { property: "og:description", content: "لوحة إدارة طلبات بيتا بسكويتة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type Tab = "orders" | "schedule" | "finance" | "gallery";
const TABS: { id: Tab; label: [string, string] }[] = [
  { id: "orders", label: ["الطلبات", "Orders"] },
  { id: "schedule", label: ["التسليمات", "Delivery schedule"] },
  { id: "finance", label: ["الحسابات", "Finances"] },
  { id: "gallery", label: ["الصور", "Gallery"] },
];
const STAT_TONES = ["bg-sun", "bg-lilac", "bg-mint", "bg-blush", "bg-sky", "bg-tangerine"];

function AdminPage() {
  const { t, pick } = useLang();
  const listOrders = useServerFn(adminListFn);
  const getOrder = useServerFn(adminGetFn);
  const [adminKey, setAdminKey] = useState("");
  const [keyInput, setKeyInput] = useState("");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [active, setActive] = useState<AdminOrder | null>(null);
  const [tab, setTab] = useState<Tab>("orders");
  const [error, setError] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => todayCairo().slice(0, 7));
  const [calendarDay, setCalendarDay] = useState(() => todayCairo());

  const logout = () => {
    setAdminKey("");
    setOrders([]);
    setActive(null);
    setError("");
  };

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setLoginError("");
    try {
      const result = await listOrders({ data: { key: keyInput } });
      if (!result.ok) {
        setLoginError(pick(errorPair(result.error)));
        return;
      }
      setOrders(result.orders);
      setAdminKey(keyInput);
      setKeyInput("");
    } catch {
      setLoginError(pick(errorPair("server")));
    } finally {
      setLoading(false);
    }
  };

  const openOrder = useCallback(
    async (id: string) => {
      setError("");
      try {
        const result = await getOrder({ data: { key: adminKey, id } });
        if (!result.ok) {
          setError(pick(errorPair(result.error)));
          return;
        }
        setActive(result.order);
        window.requestAnimationFrame(() => document.getElementById("order-detail")?.scrollIntoView({ block: "start", behavior: "smooth" }));
      } catch {
        setError(pick(errorPair("server")));
      }
    },
    [adminKey, getOrder, pick],
  );

  const refresh = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await listOrders({ data: { key: adminKey } });
      if (!result.ok) {
        if (result.error === "unauthorized") logout();
        setError(pick(errorPair(result.error)));
        return;
      }
      setOrders(result.orders);
      if (active) await openOrder(active.id);
    } catch {
      setError(pick(errorPair("server")));
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (next: Tab) => {
    setTab(next);
    setActive(null);
  };

  return (
    <div className="mx-auto w-[min(1180px,calc(100%-2rem))] py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Kicker>{pick(BRAND)}</Kicker>
          <h1 className="font-display mt-4 text-[clamp(3rem,8vw,5.5rem)]">{t("إدارة التورت.", "Order studio")}</h1>
        </div>
        {adminKey ? (
          <button type="button" className={btn("cream", "sm")} onClick={logout}>
            <LogOut className="size-4" />
            {t("خروج", "Sign out")}
          </button>
        ) : null}
      </div>

      {!adminKey ? (
        <Panel className="mx-auto mt-10 max-w-md bg-sun">
          <h2 className="font-display text-4xl">{t("دخول الإدارة", "Owner sign in")}</h2>
          <form onSubmit={(e) => void login(e)} className="mt-4 space-y-4">
            <Field label={t("مفتاح الدخول", "Access key")}>
              <input className="field" type="password" autoComplete="current-password" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} required />
            </Field>
            <ErrorNote>{loginError}</ErrorNote>
            <button type="submit" className={btn("ink")} disabled={loading}>
              {loading ? <Loader2 className="size-4 animate-spin" /> : null}
              {t("دخول", "Sign in")}
            </button>
          </form>
        </Panel>
      ) : (
        <div className="mt-8 space-y-7">
          <div className="flex flex-wrap items-center gap-2.5" role="tablist" aria-label={t("أقسام الإدارة", "Studio sections")}>
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={btn(tab === item.id ? "berry" : "cream", "sm")}
                onClick={() => switchTab(item.id)}
              >
                {pick(item.label)}
              </button>
            ))}
            <button type="button" className={`${linkPlain} ms-2 text-sm`} onClick={() => void refresh()} disabled={loading}>
              <RefreshCw className={`me-1 inline size-4 ${loading ? "animate-spin" : ""}`} />
              {t("تحديث", "Refresh")}
            </button>
          </div>
          <ErrorNote>{error}</ErrorNote>

          {tab === "orders" ? (
            <OrdersTab
              orders={orders}
              onOpen={(id) => void openOrder(id)}
              onPickDay={(day) => {
                setCalendarMonth(day.slice(0, 7));
                setCalendarDay(day);
                switchTab("schedule");
              }}
            />
          ) : null}
          {tab === "schedule" ? (
            <ScheduleTab
              orders={orders}
              month={calendarMonth}
              day={calendarDay}
              onMonth={(month, day) => {
                setCalendarMonth(month);
                setCalendarDay(day);
              }}
              onDay={setCalendarDay}
              onOpen={(id) => void openOrder(id)}
            />
          ) : null}
          {tab === "finance" ? <FinanceTab orders={orders} onOpen={(id) => void openOrder(id)} /> : null}
          {tab === "gallery" ? <GalleryAdmin adminKey={adminKey} /> : null}

          {active && tab !== "gallery" ? (
            <div id="order-detail" className="scroll-mt-24">
              <OrderDetail
                key={`${active.id}-${active.version}`}
                order={active}
                adminKey={adminKey}
                onClose={() => setActive(null)}
                onSaved={(saved) => {
                  setActive(saved);
                  setOrders((current) => current.map((o) => (o.id === saved.id ? { ...saved, conceptUrl: null, referenceUrls: [] } : o)));
                }}
                onDeleted={(id) => {
                  setActive(null);
                  setOrders((current) => current.filter((o) => o.id !== id));
                }}
              />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

function OrderRow({ order, onOpen }: { order: AdminOrder; onOpen: (id: string) => void }) {
  const { t, num, date } = useLang();
  return (
    <button
      type="button"
      onClick={() => onOpen(order.id)}
      className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border-2 border-ink bg-background px-4 py-3 text-start transition-transform hover:-translate-y-0.5 hover:bg-sun"
    >
      <span className="min-w-0">
        <strong className="block truncate">
          {order.alias} · {num(order.servings)} {t("فرد", "servings")}
        </strong>
        <small className="block text-muted-foreground">
          <span dir="ltr">{order.id}</span> · {date(order.delivery)}
        </small>
      </span>
      <StatusPill status={order.status} />
    </button>
  );
}

function StatTiles({ tiles }: { tiles: [string, string][] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {tiles.map(([value, label], i) => (
        <div key={label} className={`sticker-sm rounded-2xl p-4 ${STAT_TONES[i % STAT_TONES.length]}`} style={{ rotate: `${i % 2 === 0 ? -1 : 1}deg` }}>
          <strong className="font-display block text-4xl font-normal">{value}</strong>
          <span className="text-sm font-bold">{label}</span>
        </div>
      ))}
    </div>
  );
}

function OrdersTab({ orders, onOpen, onPickDay }: { orders: AdminOrder[]; onOpen: (id: string) => void; onPickDay: (day: string) => void }) {
  const { t, pick, num, date } = useLang();
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [day, setDay] = useState("");
  const count = (...states: OrderStatus[]) => num(orders.filter((o) => states.includes(o.status)).length);
  const filtered = orders.filter((o) => (!status || o.status === status) && (!day || o.delivery === day));
  const upcoming = new Map<string, number>();
  for (const o of orders) {
    if (o.status !== "cancelled" && o.status !== "completed") upcoming.set(o.delivery, (upcoming.get(o.delivery) ?? 0) + 1);
  }
  const dates = [...upcoming.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(0, 14);

  return (
    <div className="space-y-7">
      <StatTiles
        tiles={[
          [count("new"), t("جديد", "New")],
          [count("review", "quoted", "negotiating"), t("مراجعة وتسعير", "Review & quotes")],
          [count("confirmed"), t("مؤكد", "Confirmed")],
          [count("making"), t("جاري التنفيذ", "In progress")],
          [count("ready"), t("جاهز للتسليم", "Ready")],
          [count("completed"), t("تم التسليم", "Delivered")],
        ]}
      />
      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel>
          <h2 className="font-display text-4xl">{t("الطلبات", "Orders")}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label={t("الحالة", "Status")}>
              <select className="field" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | "")}>
                <option value="">{t("كل الحالات", "All statuses")}</option>
                {STATUS_IDS.map((id) => (
                  <option key={id} value={id}>
                    {pick(STATUS_LABELS[id])}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t("تاريخ الاستلام", "Pickup date")}>
              <input className="field" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
            </Field>
          </div>
          <div className="mt-5 space-y-2.5">
            {filtered.length > 0 ? (
              filtered.map((order) => <OrderRow key={order.id} order={order} onOpen={onOpen} />)
            ) : (
              <p className="text-muted-foreground">{t("لسه مفيش طلبات هنا.", "No requests yet.")}</p>
            )}
          </div>
        </Panel>
        <Panel className="bg-mint">
          <h2 className="font-display text-4xl">{t("مواعيد التسليم", "Upcoming dates")}</h2>
          <div className="mt-4 space-y-2">
            {dates.length > 0 ? (
              dates.map(([d, n]) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onPickDay(d)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-2xl border-2 border-ink bg-card px-4 py-2.5 transition-transform hover:-translate-y-0.5"
                >
                  <span>{date(d)}</span>
                  <strong>
                    {num(n)} {t("طلب", "orders")}
                  </strong>
                </button>
              ))
            ) : (
              <p>{t("مفيش مواعيد لسه.", "No upcoming dates.")}</p>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function ScheduleTab({
  orders,
  month,
  day,
  onMonth,
  onDay,
  onOpen,
}: {
  orders: AdminOrder[];
  month: string;
  day: string;
  onMonth: (month: string, day: string) => void;
  onDay: (day: string) => void;
  onOpen: (id: string) => void;
}) {
  const { t, num, date, lang } = useLang();
  const today = todayCairo();
  const start = new Date(`${month}-01T00:00:00Z`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  const offset = (start.getUTCDay() + 1) % 7; // weeks start on Saturday
  const weekdays = lang === "ar" ? ["سبت", "أحد", "اثن", "ثلا", "أرب", "خمي", "جمع"] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
  const monthLabel = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(start);
  const live = orders.filter((o) => o.status !== "cancelled");
  const shift = (delta: number) => {
    const d = new Date(start);
    d.setUTCMonth(d.getUTCMonth() + delta);
    const next = d.toISOString().slice(0, 7);
    onMonth(next, `${next}-01`);
  };
  const dayOrders = live.filter((o) => o.delivery === day);

  return (
    <Panel>
      <h2 className="font-display text-4xl">{t("جدول التسليمات", "Delivery schedule")}</h2>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className={btn("cream", "sm")} onClick={() => shift(-1)}>
          {t("الشهر السابق", "Previous month")}
        </button>
        <strong className="font-display min-w-36 text-center text-2xl font-normal">{monthLabel}</strong>
        <button type="button" className={btn("cream", "sm")} onClick={() => shift(1)}>
          {t("الشهر التالي", "Next month")}
        </button>
        <button type="button" className={linkPlain} onClick={() => onMonth(today.slice(0, 7), today)}>
          {t("الشهر الحالي", "This month")}
        </button>
      </div>
      <div className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-2">
        {weekdays.map((name) => (
          <span key={name} className="text-center text-xs font-bold text-muted-foreground sm:text-sm">
            {name}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`empty-${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const value = `${month}-${String(i + 1).padStart(2, "0")}`;
          const items = live.filter((o) => o.delivery === value);
          const confirmed = items.filter((o) => ACCEPTED_STATUSES.includes(o.status)).length;
          const selected = value === day;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              aria-label={`${date(value)}, ${num(items.length)} ${t("طلبات", "orders")}`}
              onClick={() => onDay(value)}
              className={`flex min-h-16 cursor-pointer flex-col items-center justify-start gap-0.5 rounded-xl border-2 border-ink p-1.5 transition-transform hover:-translate-y-0.5 ${
                selected ? "bg-ink text-cream" : items.length > 0 ? "bg-sun" : "bg-background"
              } ${value === today && !selected ? "ring-4 ring-primary" : ""}`}
            >
              <strong>{num(i + 1)}</strong>
              {items.length > 0 ? (
                <small className="text-[10px] leading-tight sm:text-xs">
                  {num(items.length)} {t("طلب", "order")}
                  {confirmed > 0 ? ` · ${num(confirmed)} ✓` : ""}
                </small>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="mt-6 space-y-2.5">
        <h3 className="font-display text-3xl">{date(day)}</h3>
        {dayOrders.length > 0 ? (
          dayOrders.map((order) => <OrderRow key={order.id} order={order} onOpen={onOpen} />)
        ) : (
          <p className="text-muted-foreground">{t("مفيش طلبات في اليوم ده.", "No requests for this date.")}</p>
        )}
      </div>
    </Panel>
  );
}

function FinanceTab({ orders, onOpen }: { orders: AdminOrder[]; onOpen: (id: string) => void }) {
  const { t, money, date } = useLang();
  const [month, setMonth] = useState("");
  const items = orders.filter((o) => !month || o.delivery.startsWith(month));
  const total = { received: 0, cost: 0, net: 0, remaining: 0 };
  for (const o of items) {
    const f = financialNumbers(o);
    total.received += f.received;
    total.cost += f.cost;
    total.net += f.net;
    total.remaining += f.remaining;
  }

  return (
    <Panel>
      <h2 className="font-display text-4xl">{t("حسابات الشغل", "Simple finances")}</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {t(
          "الفلوس اللي اتحصلت فعلًا ومصاريف الطلبات المسجلة، مش حسابات محاسبية معقدة.",
          "Actual receipts and recorded order expenses, not a formal accounting statement.",
        )}
      </p>
      <Field label={t("شهر التسليم (اختياري)", "Delivery month (optional)")} className="mt-4 max-w-xs">
        <input className="field" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
      </Field>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(
          [
            [money(total.received), t("المحصل فعلاً", "Received")],
            [money(total.cost), t("مصروفات مسجلة", "Recorded expenses")],
            [money(total.net), t("صافي المحصل بعد المصروفات", "Net cash after expenses")],
            [money(total.remaining), t("المتبقي من طلبات مؤكدة", "Outstanding confirmed orders")],
          ] as [string, string][]
        ).map(([value, label], i) => (
          <div key={label} className={`sticker-sm rounded-2xl p-4 ${STAT_TONES[i % STAT_TONES.length]}`}>
            <strong className="font-display block text-3xl font-normal">{value}</strong>
            <span className="text-sm font-bold">{label}</span>
          </div>
        ))}
      </div>
      <div className="mt-6 space-y-2.5">
        {items.length > 0 ? (
          items.map((order) => {
            const f = financialNumbers(order);
            return (
              <button
                key={order.id}
                type="button"
                onClick={() => onOpen(order.id)}
                className="flex w-full cursor-pointer flex-wrap items-center gap-x-5 gap-y-1 rounded-2xl border-2 border-ink bg-background px-4 py-3 text-start transition-transform hover:-translate-y-0.5 hover:bg-sun"
              >
                <span className="min-w-40 grow">
                  <strong className="block">
                    {order.alias} · <span dir="ltr">{order.id}</span>
                  </strong>
                  <small className="text-muted-foreground">{date(order.delivery)}</small>
                </span>
                <StatusPill status={order.status} />
                <span className="text-sm">
                  {t("محصل: ", "Received: ")}
                  {money(f.received)}
                </span>
                <span className="text-sm">
                  {t("مصروفات: ", "Costs: ")}
                  {money(f.cost)}
                </span>
                <span className="text-sm font-bold">
                  {t("صافي: ", "Net: ")}
                  {money(f.net)}
                </span>
              </button>
            );
          })
        ) : (
          <p className="text-muted-foreground">{t("مفيش بيانات مالية للفترة دي.", "No orders for this period.")}</p>
        )}
      </div>
    </Panel>
  );
}
