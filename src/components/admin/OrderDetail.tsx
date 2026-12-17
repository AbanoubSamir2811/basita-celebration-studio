import { useServerFn } from "@tanstack/react-start";
import { Loader2, MessageCircle, Phone, Trash2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Messages, OrderImages, OrderSummary } from "@/components/site/OrderView";
import { ErrorNote, Field, Panel, StatusPill, btn, linkPlain } from "@/components/site/ui";
import { errorPair } from "@/lib/errors";
import { useLang } from "@/lib/i18n";
import { PRICE_EDITABLE, STATUS_LABELS, STATUS_ROUTES, type AdminOrder, type OrderStatus } from "@/lib/orders";
import { adminDeleteFn, adminUpdateFn } from "@/lib/orders.functions";

const toInt = (value: string): number => {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/** WhatsApp message for the customer, always written in Arabic like the studio's own messages. */
function whatsappLink(order: AdminOrder, fmtDate: (d: string) => string): string | null {
  if (!order.whatsapp || !/^\+[1-9]\d{7,14}$/.test(order.whatsapp)) return null;
  const lines = [`أهلًا ${order.alias}، معاك بيتا بسكويتة.`, `طلب رقم ${order.id}: ${STATUS_LABELS[order.status][0]}.`];
  if (order.price !== null) lines.push(`السعر: ${order.price} جنيه.`);
  if (order.deposit !== null) lines.push(`العربون المطلوب: ${order.deposit} جنيه.`);
  lines.push(`ميعاد الاستلام: ${fmtDate(order.delivery)}.`);
  lines.push(
    order.status === "quoted"
      ? "راجع عرض السعر ووافق عليه من لينك المتابعة اللي معاك."
      : "تقدر تتابع التفاصيل من لينك المتابعة الخاص بيك.",
  );
  return `https://wa.me/${order.whatsapp.slice(1)}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function OrderDetail({
  order,
  adminKey,
  onClose,
  onSaved,
  onDeleted,
}: {
  order: AdminOrder;
  adminKey: string;
  onClose: () => void;
  onSaved: (order: AdminOrder) => void;
  onDeleted: (id: string) => void;
}) {
  const { t, pick, money, date } = useLang();
  const update = useServerFn(adminUpdateFn);
  const remove = useServerFn(adminDeleteFn);
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [price, setPrice] = useState(order.price === null ? "" : String(order.price));
  const [deposit, setDeposit] = useState(order.deposit === null ? "" : String(order.deposit));
  const [delivery, setDelivery] = useState(order.delivery);
  const [received, setReceived] = useState(String(order.finance.received));
  const [materials, setMaterials] = useState(String(order.finance.materials));
  const [other, setOther] = useState(String(order.finance.other));
  const [privateNote, setPrivateNote] = useState(order.privateNote);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const priceOpen = PRICE_EDITABLE.includes(order.status);
  const options = [...new Set<OrderStatus>([order.status, ...STATUS_ROUTES[order.status]])];
  const net = toInt(received) - toInt(materials) - toInt(other);
  const remaining = Math.max(0, toInt(price) - toInt(received));
  const whatsapp = whatsappLink(order, date);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const result = await update({
        data: {
          key: adminKey,
          id: order.id,
          version: order.version,
          status,
          price: price === "" ? null : toInt(price) || null,
          deposit: deposit === "" ? null : toInt(deposit),
          delivery,
          privateNote: privateNote.trim(),
          message: message.trim(),
          finance: { received: toInt(received), materials: toInt(materials), other: toInt(other) },
        },
      });
      if (!result.ok) {
        setError(pick(errorPair(result.error)));
        return;
      }
      onSaved(result.order);
    } catch {
      setError(pick(errorPair("invalid")));
    } finally {
      setSaving(false);
    }
  };

  const destroy = async () => {
    if (!window.confirm(t("تمسح الطلب ده نهائيًا؟", "Delete this request permanently?"))) return;
    setSaving(true);
    try {
      const result = await remove({ data: { key: adminKey, id: order.id } });
      if (!result.ok) {
        setError(pick(errorPair(result.error)));
        return;
      }
      onDeleted(order.id);
    } catch {
      setError(pick(errorPair("server")));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel className="anim-rise-in space-y-6 bg-blush">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-4xl">
          {order.alias} · <span dir="ltr">{order.id}</span>
        </h2>
        <StatusPill status={order.status} />
        <button type="button" className={`${linkPlain} ms-auto`} onClick={onClose}>
          <X className="me-1 inline size-4" />
          {t("إغلاق", "Close")}
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <a href={`tel:${order.phone}`} className={btn("cream", "sm")}>
          <Phone className="size-4" />
          {t("اتصل بالعميل", "Call customer")} <span dir="ltr">{order.phone}</span>
        </a>
        {whatsapp ? (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={btn("mint", "sm")}>
            <MessageCircle className="size-4" />
            {t("افتح رسالة واتساب", "Open WhatsApp message")}
          </a>
        ) : null}
      </div>

      <OrderSummary order={order} />
      <OrderImages order={order} />

      <div>
        <h3 className="font-display mb-3 text-3xl">{t("المحادثة", "Discussion")}</h3>
        <Messages messages={order.messages} />
      </div>

      <form onSubmit={(e) => void save(e)} className="space-y-5 rounded-3xl border-2 border-ink bg-card p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={t("الحالة", "Status")}>
            <select className="field" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
              {options.map((id) => (
                <option key={id} value={id}>
                  {pick(STATUS_LABELS[id])}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("السعر (جنيه)", "Price (EGP)")}>
            <input className="field" type="number" min={1} max={99999} step={1} value={price} readOnly={!priceOpen} onChange={(e) => setPrice(e.target.value)} />
          </Field>
          <Field label={t("العربون (اختياري)", "Deposit (optional)")}>
            <input className="field" type="number" min={0} max={99999} step={1} value={deposit} readOnly={!priceOpen} onChange={(e) => setDeposit(e.target.value)} />
          </Field>
          <Field label={t("موعد التسليم", "Pickup date")}>
            <input className="field" type="date" required value={delivery} onChange={(e) => setDelivery(e.target.value)} />
          </Field>
        </div>

        <fieldset className="rounded-2xl border-2 border-dashed border-ink/40 p-4">
          <legend className="px-2 font-bold">{t("حسابات الطلب (خاصة ببيتا)", "Order finances (private)")}</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={t("المحصل فعلاً (جنيه)", "Actually received (EGP)")}>
              <input className="field" type="number" min={0} max={999999} step={1} value={received} onChange={(e) => setReceived(e.target.value)} />
            </Field>
            <Field label={t("تكلفة الخامات (جنيه)", "Ingredients cost (EGP)")}>
              <input className="field" type="number" min={0} max={999999} step={1} value={materials} onChange={(e) => setMaterials(e.target.value)} />
            </Field>
            <Field label={t("مصروفات أخرى (جنيه)", "Other expenses (EGP)")}>
              <input className="field" type="number" min={0} max={999999} step={1} value={other} onChange={(e) => setOther(e.target.value)} />
            </Field>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {t("صافي النقد: ", "Net cash: ")}
            {money(net)} · {t("متبقي السعر: ", "Remaining price: ")}
            {money(remaining)}
          </p>
        </fieldset>

        <Field label={t("ملاحظات داخلية (للإدارة فقط)", "Private notes (owner only)")}>
          <textarea className="field" rows={2} maxLength={500} value={privateNote} onChange={(e) => setPrivateNote(e.target.value)} />
        </Field>
        <Field label={t("الرد على العميل", "Reply to customer")}>
          <textarea className="field" rows={2} maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t("السعر أو تعديل التصميم المطلوب…", "Quote or proposed design change…")} />
        </Field>
        <ErrorNote>{error}</ErrorNote>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="submit" className={btn("berry")} disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : null}
            {t("احفظ التحديث", "Save update")}
          </button>
          <button type="button" className={`${linkPlain} text-destructive`} disabled={saving} onClick={() => void destroy()}>
            <Trash2 className="me-1 inline size-4" />
            {t("امسح الطلب", "Delete request")}
          </button>
        </div>
      </form>
    </Panel>
  );
}
