import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Download, ImagePlus, Loader2, Plus, Sparkles, Wand2, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { fireConfetti } from "@/components/site/Confetti";
import { CakeArt, Kicker, Sparkle } from "@/components/site/Party";
import { ErrorNote, Field, Panel, btn, linkPlain } from "@/components/site/ui";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { FLAVORS, FLAVOR_IDS, IDEA_EXAMPLES, OCCASIONS, OCCASION_IDS, type FlavorId, type OccasionId } from "@/lib/cake-data";
import { errorPair } from "@/lib/errors";
import { galleryQuery, takePendingReference } from "@/lib/gallery-query";
import { useLang } from "@/lib/i18n";
import { downloadImage, fileToDataUrl, urlToDataUrl } from "@/lib/images";
import { addDays, todayCairo } from "@/lib/orders";
import { createOrderFn, generateConceptFn, uploadReferenceFn } from "@/lib/orders.functions";

const TITLE = "تخيّل تورتتك | بيتا بسكويتة";
const DESCRIPTION = "اوصف التورتة اللي في بالك أو ضيف صورة، وشوف تصوّر مبدئي لتورتتك قبل ما تبعت الطلب لبيتا.";

export const Route = createFileRoute("/order")({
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
  component: OrderPage,
});

type StoredImage = { path: string; url: string };
type Receipt = { id: string; token: string; conceptUrl: string | null };
const DRAFT_KEY = "bb-draft";
const MAX_REFERENCES = 4;

function OrderPage() {
  const { t, pick, num, date: fmtDate, lang } = useLang();
  const uploadReference = useServerFn(uploadReferenceFn);
  const generateConcept = useServerFn(generateConceptFn);
  const createOrder = useServerFn(createOrderFn);
  const { data: gallery = [] } = useQuery(galleryQuery);

  const [idea, setIdea] = useState("");
  const [occasion, setOccasion] = useState<OccasionId | "">("");
  const [servings, setServings] = useState("");
  const [flavor, setFlavor] = useState<FlavorId | "">("");
  const [references, setReferences] = useState<StoredImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState("");
  const [history, setHistory] = useState<StoredImage[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [revision, setRevision] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [draftReady, setDraftReady] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const referencesRef = useRef<StoredImage[]>([]);
  referencesRef.current = references;

  const concept = history[activeIndex] ?? null;
  const servingsNumber = /^\d+$/.test(servings) ? Number(servings) : null;
  const validServings = servingsNumber !== null && servingsNumber >= 1 && servingsNumber <= 30 ? servingsNumber : null;
  const locked = busy || uploading;

  const addReferenceFromDataUrl = async (dataUrl: string | null) => {
    if (!dataUrl) {
      setImageError(pick(errorPair("invalid_image")));
      return;
    }
    const result = await uploadReference({ data: { dataUrl } });
    if (!result.ok) {
      setImageError(pick(errorPair(result.error)));
      return;
    }
    setReferences((current) => (current.length >= MAX_REFERENCES ? current : [...current, { path: result.path, url: result.url }]));
  };

  const addGalleryReference = async (url: string) => {
    if (referencesRef.current.length >= MAX_REFERENCES) {
      setImageError(t("ممكن تضيف لحد ٤ صور. شيل صورة الأول.", "Up to four images. Remove one first."));
      return;
    }
    setImageError("");
    setUploading(true);
    try {
      await addReferenceFromDataUrl(await urlToDataUrl(url));
    } finally {
      setUploading(false);
    }
  };

  // Restore the saved draft and any cake picked from the gallery.
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(window.localStorage.getItem(DRAFT_KEY) ?? "null");
      if (saved && typeof saved === "object") {
        const draft = saved as Record<string, unknown>;
        if (typeof draft["idea"] === "string") setIdea(draft["idea"]);
        if (typeof draft["servings"] === "string") setServings(draft["servings"]);
        const o = draft["occasion"];
        if (typeof o === "string" && (OCCASION_IDS as string[]).includes(o)) setOccasion(o as OccasionId);
        const f = draft["flavor"];
        if (typeof f === "string" && (FLAVOR_IDS as string[]).includes(f)) setFlavor(f as FlavorId);
      }
    } catch {
      // A broken draft is simply ignored.
    }
    setDraftReady(true);
    const pending = takePendingReference();
    if (pending) void addGalleryReference(pending);
    // Runs once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!draftReady) return;
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ idea, occasion, servings, flavor }));
  }, [draftReady, idea, occasion, servings, flavor]);

  const onFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setImageError("");
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (referencesRef.current.length >= MAX_REFERENCES) {
          setImageError(t("ممكن تضيف لحد ٤ صور. شيل صورة الأول.", "Up to four images. Remove one first."));
          break;
        }
        await addReferenceFromDataUrl(await fileToDataUrl(file));
      }
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const generate = async (withRevision: boolean) => {
    setFormError("");
    if (withRevision ? !revision.trim() || !concept : !idea.trim() && references.length === 0) {
      setFormError(withRevision ? t("اكتب التعديل اللي عايزه.", "Write the change you want.") : pick(errorPair("empty_idea")));
      return;
    }
    setBusy(true);
    try {
      const result = await generateConcept({
        data: {
          idea,
          occasion,
          servings: validServings,
          flavor,
          referencePaths: references.map((r) => r.path),
          basePath: withRevision && concept ? concept.path : null,
          revision: withRevision ? revision : "",
        },
      });
      if (!result.ok) {
        setFormError(pick(errorPair(result.error)));
        return;
      }
      setHistory((current) => {
        setActiveIndex(current.length);
        return [...current, { path: result.path, url: result.url }];
      });
      if (withRevision) setRevision("");
      fireConfetti({ x: lang === "ar" ? 0.28 : 0.72, y: 0.4, count: 80, spread: 11 });
    } catch {
      setFormError(pick(errorPair("ai_failed")));
    } finally {
      setBusy(false);
    }
  };

  const openCheckout = () => {
    if (!occasion || !flavor || validServings === null) {
      setFormError(t("اختار المناسبة وعدد الأفراد (١–٣٠) والطعم الأول.", "Choose the occasion, servings (1–30) and flavor first."));
      return;
    }
    setFormError("");
    setCheckoutOpen(true);
  };

  const reset = () => {
    setIdea("");
    setOccasion("");
    setServings("");
    setFlavor("");
    setReferences([]);
    setHistory([]);
    setActiveIndex(0);
    setRevision("");
    setFormError("");
    setImageError("");
    setReceipt(null);
  };

  if (receipt) return <Success receipt={receipt} onNew={reset} />;

  const selectClass = "field appearance-none";

  return (
    <div className="mx-auto w-[min(1180px,calc(100%-2rem))] py-10 sm:py-14">
      <div className="relative">
        <Link to="/" className={linkPlain}>
          {t("الرئيسية", "Back to home")}
        </Link>
        <h1 className="font-display mt-4 text-[clamp(2.6rem,6.5vw,5rem)]">{t("تورتتك على ذوقك.", "Your cake, your way.")}</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          {t("ابدأ بفكرة أو صورة أو الطعم اللي بتحبه.", "Start with an idea, a photo, or your favorite flavor.")}
        </p>
        <Sparkle className="absolute top-2 size-10 text-sun ltr:right-4 rtl:left-4" />
      </div>

      <div className="mt-9 grid items-start gap-7 lg:grid-cols-[1.05fr_0.95fr]">
        <Panel>
          <fieldset disabled={locked} className="space-y-7">
            <div>
              <h2 className="font-display text-3xl">{t("فكرتك", "Your idea")}</h2>
              <Field
                className="mt-3"
                label={t("اوصف التورتة اللي في بالك (اختياري)", "Describe your cake (optional)")}
                hint={t("الشكل والألوان والكتابة والأدوار، وإزاي نستخدم الصور.", "Shape, colors, lettering, tiers and how to use your photos.")}
              >
                <textarea
                  className="field min-h-36 resize-y"
                  maxLength={2500}
                  rows={6}
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  placeholder={t(
                    "مثلاً: تورتة شوكولاتة دورين بالأزرق والأبيض، عليها مجسم للشخص في الصورة، واكتب عليها كل سنة وإنت طيب يا آدم.",
                    "e.g. A two-tier chocolate cake, blue and white, with a figure from the photo and the name written on top.",
                  )}
                />
              </Field>

              <details className="group mt-3">
                <summary className="cursor-pointer font-bold text-primary">{t("مش عارف تكتب إيه؟ شوف أمثلة", "Need inspiration? See examples")}</summary>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {IDEA_EXAMPLES.map((example, i) => (
                    <div key={i} className="rounded-2xl border border-line tint-blush p-3 text-sm">
                      <strong className="block">{pick(example.title)}</strong>
                      <p className="mt-1 text-foreground/80">{pick(example.copy)}</p>
                      {idea.trim() === "" ? (
                        <button type="button" className={`${linkPlain} mt-2 text-xs`} onClick={() => setIdea(pick(example.copy))}>
                          {t("استخدم المثال", "Use example")}
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              </details>

              <details className="mt-4 rounded-2xl border border-line bg-background p-4" {...(references.length > 0 ? { open: true } : {})}>
                <summary className="cursor-pointer font-bold">
                  {t("ضيف صور للفكرة (اختياري)", "Add reference images (optional)")}
                  {references.length > 0 ? <span className="ms-2 rounded-full tint-sun px-2 text-sm">{num(references.length)}</span> : null}
                </summary>
                <p className="mt-2 text-sm text-muted-foreground">
                  {t("لحد ٤ صور. أول صورة هي المرجع الأساسي.", "Up to 4 photos. The first is the main reference.")}
                </p>
                <div className="mt-3 grid grid-cols-4 gap-2.5">
                  {references.map((ref, i) => (
                    <figure key={ref.path} className="anim-pop-in relative">
                      <img src={ref.url} alt={`${t("صورة مرجعية", "Reference")} ${i + 1}`} className="aspect-square w-full rounded-xl border border-line object-cover" />
                      {i === 0 ? (
                        <figcaption className="absolute bottom-1 start-1 rounded-full tint-sun px-1.5 text-[10px] font-bold">{t("الأساسي", "Main")}</figcaption>
                      ) : null}
                      <button
                        type="button"
                        aria-label={`${t("شيل الصورة", "Remove image")} ${i + 1}`}
                        onClick={() => setReferences((current) => current.filter((r) => r.path !== ref.path))}
                        className="absolute -end-2 -top-2 grid size-7 cursor-pointer place-items-center rounded-full border border-line bg-card hover:bg-primary hover:text-primary-foreground"
                      >
                        <X className="size-3.5" />
                      </button>
                    </figure>
                  ))}
                  {references.length < MAX_REFERENCES ? (
                    <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border border-dashed border-line bg-card text-center text-xs font-bold transition-colors hover:bg-foreground/10">
                      <span className="flex flex-col items-center gap-1">
                        {uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
                        {t("ضيف صور", "Add photos")} ({num(references.length)}/{num(MAX_REFERENCES)})
                      </span>
                      <input
                        ref={fileInput}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        className="sr-only"
                        onChange={(e) => void onFiles(e.target.files)}
                      />
                    </label>
                  ) : null}
                </div>
                {imageError ? <p className="mt-2 text-sm font-bold text-destructive">{imageError}</p> : null}

                <details className="mt-4">
                  <summary className="cursor-pointer text-sm font-bold text-primary">{t("اختار من شغل بيتا", "Choose from Beta's cakes")}</summary>
                  <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {gallery.map((photo, i) => (
                      <button
                        key={photo.id}
                        type="button"
                        aria-label={`${t("اختار التصميم رقم", "Choose design")} ${i + 1}`}
                        onClick={() => void addGalleryReference(photo.url)}
                        className="cursor-pointer overflow-hidden rounded-xl border border-line transition-transform hover:-translate-y-1 hover:rotate-2"
                      >
                        <img src={photo.url} alt="" loading="lazy" className="aspect-square w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </details>
                <p className="mt-3 text-xs text-muted-foreground">
                  {t(
                    "JPG أو PNG أو WebP • لحد ٥ ميجا. ارفع بس صور مسموح بمشاركتها مع خدمة الذكاء الاصطناعي.",
                    "JPG, PNG, WebP • Up to 5 MB. Upload only photos you can share with the AI service.",
                  )}
                </p>
              </details>
            </div>

            <div className="border-t-2 border-dashed border-line pt-6">
              <h2 className="font-display text-3xl">{t("التفاصيل", "The details")}</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <Field label={t("المناسبة", "Occasion")}>
                  <select className={selectClass} value={occasion} onChange={(e) => setOccasion(e.target.value as OccasionId | "")} required>
                    <option value="">{t("اختار المناسبة", "Choose occasion")}</option>
                    {OCCASION_IDS.map((id) => (
                      <option key={id} value={id}>
                        {pick(OCCASIONS[id])}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={t("تكفي كام فرد؟", "Serves how many?")}>
                  <input
                    className="field"
                    type="number"
                    min={1}
                    max={30}
                    step={1}
                    inputMode="numeric"
                    placeholder={t("١–٣٠", "1–30")}
                    value={servings}
                    onChange={(e) => setServings(e.target.value)}
                    required
                  />
                </Field>
                <Field label={t("الطعم", "Flavor")}>
                  <select className={selectClass} value={flavor} onChange={(e) => setFlavor(e.target.value as FlavorId | "")} required>
                    <option value="">{t("اختار الطعم", "Choose flavor")}</option>
                    {FLAVOR_IDS.map((id) => (
                      <option key={id} value={id}>
                        {pick(FLAVORS[id])}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </div>
          </fieldset>

          <div className="mt-6 space-y-3 border-t-2 border-dashed border-line pt-6">
            <ErrorNote>{formError}</ErrorNote>
            <button type="button" className={btn("berry", "lg", "w-full")} disabled={locked} onClick={() => void generate(false)}>
              {busy ? <Loader2 className="size-5 animate-spin" /> : <Wand2 className="size-5" />}
              {history.length > 0 ? t("أنشئ صورة جديدة من الوصف", "Generate a new image") : t("أنشئ صورة من الوصف", "Generate from description")}
            </button>
          </div>
        </Panel>

        <Panel className="tint-sun lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-3xl">{t("شوف فكرتك", "See your idea")}</h2>
            <span className="rounded-full border border-line bg-card px-3 py-0.5 text-xs font-bold">{t("تصور مبدئي", "Concept preview")}</span>
          </div>

          <div className="relative mt-4 aspect-square overflow-hidden rounded-[1.4rem] border border-line bg-card" aria-live="polite">
            {concept ? (
              <img key={concept.path} src={concept.url} alt={t("تصوّر مبدئي للتورتة", "Cake concept")} className="anim-pop-in h-full w-full object-cover" />
            ) : (
              <div className="confetti-dots grid h-full place-items-center tint-blush">
                <CakeArt className="w-1/2" lit={!busy} />
              </div>
            )}
            {busy ? <Baking /> : null}
          </div>

          {concept ? (
            <div className="mt-4 space-y-4">
              {history.length > 1 ? (
                <div className="flex flex-wrap gap-2" role="group" aria-label={t("نسخ التصميم", "Design versions")}>
                  {history.map((item, i) => (
                    <button
                      key={item.path}
                      type="button"
                      aria-pressed={i === activeIndex}
                      aria-label={`${t("النسخة", "Version")} ${i + 1}`}
                      onClick={() => setActiveIndex(i)}
                      className={`size-14 cursor-pointer overflow-hidden rounded-xl border border-line transition-transform hover:-translate-y-1 ${i === activeIndex ? "ring-4 ring-primary" : "opacity-70"}`}
                    >
                      <img src={item.url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              ) : null}
              <button type="button" className={btn("cream", "sm")} onClick={() => void downloadImage(concept.url, "beta-cake.jpg")}>
                <Download className="size-4" />
                {t("حمّل الصورة", "Download image")}
              </button>
              <Field label={t("عايز تعدّل إيه في الصورة؟", "What would you like to change?")}>
                <textarea
                  className="field"
                  rows={2}
                  maxLength={500}
                  value={revision}
                  disabled={locked}
                  onChange={(e) => setRevision(e.target.value)}
                  placeholder={t("مثلاً: صغّر المجسم وخلّي الورد وردي.", "e.g. Make the figure smaller and change the flowers to pink.")}
                />
              </Field>
              <button type="button" className={btn("berry", "md", "w-full")} disabled={locked} onClick={() => void generate(true)}>
                <Sparkles className="size-4" />
                {t("عدّل على الصورة دي", "Apply change to this image")}
              </button>
            </div>
          ) : null}

          <button type="button" className={btn("ink", "lg", "mt-5 w-full")} disabled={locked} onClick={openCheckout}>
            {t("ابعت الطلب", "Send request")}
          </button>
          <p className="mt-3 text-center text-xs text-foreground/70">
            {t("بيتا هتراجع طلبك وتأكد معاك التصميم والسعر والميعاد.", "Beta will review your request and confirm the design, availability and price with you.")}
          </p>
        </Panel>
      </div>

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="sticker-lg max-h-[92vh] max-w-[min(94vw,560px)] overflow-y-auto rounded-3xl bg-card p-5 sm:rounded-3xl sm:p-7">
          <DialogTitle className="font-display text-3xl">{t("إرسال طلبك", "Send your request")}</DialogTitle>
          <DialogDescription className="sr-only">{t("بيانات الاستلام والتواصل", "Pickup and contact details")}</DialogDescription>
          {validServings !== null && occasion && flavor ? (
            <Checkout
              summary={[
                [t("المناسبة", "Occasion"), pick(OCCASIONS[occasion])],
                [t("عدد الأفراد", "Servings"), num(validServings)],
                [t("الطعم", "Flavor"), pick(FLAVORS[flavor])],
                ...(idea.trim() ? ([[t("الوصف", "Description"), idea.trim()]] as [string, string][]) : []),
                [t("صور مرجعية", "Reference images"), num(references.length)],
                [t("التصوّر المبدئي", "Cake concept"), concept ? t("مرفق", "Attached") : t("من غير صورة", "No image")],
              ]}
              quickDates={[1, 3, 7].map((n) => addDays(todayCairo(), n))}
              fmtDate={fmtDate}
              onSubmit={async (contact) => {
                const result = await createOrder({
                  data: {
                    idea,
                    occasion,
                    servings: validServings,
                    flavor,
                    conceptPath: concept?.path ?? null,
                    referencePaths: references.map((r) => r.path),
                    lang,
                    ...contact,
                  },
                });
                if (!result.ok) return pick(errorPair(result.error));
                window.localStorage.removeItem(DRAFT_KEY);
                setCheckoutOpen(false);
                setReceipt({ id: result.id, token: result.token, conceptUrl: concept?.url ?? null });
                return null;
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const BAKING_LINES: [string, string][] = [
  ["بنخبز فكرتك…", "Baking your idea…"],
  ["بنفرد الكريمة…", "Spreading the frosting…"],
  ["بنحط اللمسات الأخيرة…", "Adding the finishing touches…"],
  ["بنولّع الشمع…", "Lighting the candles…"],
];

function Baking() {
  const { lang } = useLang();
  const [line, setLine] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setLine((n) => (n + 1) % BAKING_LINES.length), 2600);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="anim-shimmer absolute inset-0 grid place-items-center" role="status">
      <div className="text-center">
        <CakeArt className="anim-wiggle mx-auto w-32" />
        <p className="font-display mt-3 text-2xl">{BAKING_LINES[line]?.[lang === "ar" ? 0 : 1]}</p>
      </div>
      <Sparkle className="absolute start-[12%] top-[14%] size-9 text-primary" />
      <Sparkle className="absolute bottom-[16%] end-[14%] size-11 text-card" style={{ animationDelay: "0.7s" }} />
      <Sparkle className="absolute end-[20%] top-[22%] size-7 text-tangerine" style={{ animationDelay: "1.3s" }} />
    </div>
  );
}

type Contact = { date: string; alias: string; phone: string; whatsapp: string; note: string };

function Checkout({
  summary,
  quickDates,
  fmtDate,
  onSubmit,
}: {
  summary: [string, string][];
  quickDates: string[];
  fmtDate: (d: string) => string;
  onSubmit: (contact: Contact) => Promise<string | null>;
}) {
  const { t } = useLang();
  const [date, setDate] = useState("");
  const [alias, setAlias] = useState("");
  const [phone, setPhone] = useState("");
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const [whatsapp, setWhatsapp] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const today = todayCairo();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!date || date < today) return setError(t("اختار ميعاد استلام من النهارده أو بعده.", "Choose a pickup date from today onwards."));
    if (!/^[\d+\s()-]{7,25}$/.test(phone.trim())) return setError(t("اكتب رقم موبايل صحيح.", "Enter a valid phone number."));
    setError("");
    setSubmitting(true);
    try {
      const message = await onSubmit({ date, alias: alias.trim(), phone: phone.trim(), whatsapp: sameWhatsapp ? "" : whatsapp.trim(), note: note.trim() });
      if (message) setError(message);
    } catch {
      setError(t("حصلت مشكلة. جرّب تاني.", "Something went wrong. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-4">
      <Field label={t("ميعاد الاستلام", "Pickup date")}>
        <input className="field" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required disabled={submitting} />
      </Field>
      <div className="flex flex-wrap gap-2">
        {quickDates.map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={date === d}
            onClick={() => setDate(d)}
            className={`cursor-pointer rounded-full border border-line px-3 py-1 text-sm font-bold transition-colors ${date === d ? "bg-foreground text-background" : "bg-card hover:bg-foreground/10"}`}
          >
            {fmtDate(d)}
          </button>
        ))}
      </div>
      <Field label={t("اسمك", "Your name")}>
        <input className="field" maxLength={60} autoComplete="name" placeholder={t("الاسم", "Name")} value={alias} onChange={(e) => setAlias(e.target.value)} required disabled={submitting} />
      </Field>
      <Field label={t("رقم الموبايل", "Phone number")}>
        <input className="field" type="tel" inputMode="tel" maxLength={25} autoComplete="tel" placeholder="01xxxxxxxxx" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} required disabled={submitting} />
      </Field>
      <label className="flex cursor-pointer items-center gap-2 font-bold">
        <input type="checkbox" className="size-5 accent-[var(--berry)]" checked={sameWhatsapp} onChange={(e) => setSameWhatsapp(e.target.checked)} disabled={submitting} />
        {t("نفس الرقم عليه واتساب", "WhatsApp is the same number")}
      </label>
      {!sameWhatsapp ? (
        <Field label={t("رقم الواتساب", "WhatsApp number")}>
          <input className="field" type="tel" inputMode="tel" maxLength={25} placeholder="+20…" dir="ltr" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} required disabled={submitting} />
        </Field>
      ) : null}
      <Field label={t("ملاحظات لبيتا (اختياري)", "Notes for Beta (optional)")}>
        <textarea className="field" maxLength={500} rows={2} value={note} onChange={(e) => setNote(e.target.value)} disabled={submitting} placeholder={t("أي حاجة تحب بيتا تراجعها معاك…", "Anything else to discuss before confirmation?")} />
      </Field>
      <p className="text-xs text-muted-foreground">
        {t("بيانات التواصل بتوصل لبيتا لمتابعة طلبك فقط، مش لموديل الصور.", "Your contact details are shared with Beta for this request only, not with the image model.")}
      </p>
      <details className="rounded-2xl border border-line tint-blush p-3">
        <summary className="cursor-pointer font-bold">{t("راجع تفاصيل تورتتك", "Review your cake details")}</summary>
        <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
          {summary.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="font-bold">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </details>
      <p className="text-xs text-muted-foreground">
        {t("بيتا هتراجع طلبك وتأكد معاك التصميم والسعر والميعاد.", "Beta will review your request and confirm the design, availability and price with you.")}
      </p>
      <ErrorNote>{error}</ErrorNote>
      <button type="submit" className={btn("berry", "lg", "w-full")} disabled={submitting}>
        {submitting ? <Loader2 className="size-5 animate-spin" /> : null}
        {t("ابعت للمراجعة", "Send for review")}
      </button>
    </form>
  );
}

function Success({ receipt, onNew }: { receipt: Receipt; onNew: () => void }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const hash = `${receipt.id}.${receipt.token}`;

  useEffect(() => {
    fireConfetti({ x: 0.5, y: 0.3, count: 220, spread: 18 });
    const timer = window.setTimeout(() => fireConfetti({ x: 0.5, y: 0.45, count: 120, spread: 13 }), 700);
    return () => window.clearTimeout(timer);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/track#${hash}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto w-[min(680px,calc(100%-2rem))] py-16 text-center">
      <Panel className="confetti-dots relative tint-mint px-6 py-12">
        <span className="anim-pop-in sticker mx-auto grid size-20 place-items-center rounded-full tint-sun">
          <Check className="size-10" strokeWidth={3} />
        </span>
        <h1 className="font-display mt-6 text-5xl">{t("الطلب اتسجّل.", "Request sent")}</h1>
        <p className="mt-3">
          <Kicker className="rotate-0 bg-card text-lg">
            {t("رقم الطلب", "Request number")} <span dir="ltr">{receipt.id}</span>
          </Kicker>
        </p>
        <p className="mx-auto mt-5 max-w-md">
          {t(
            "احتفظ بلينك المتابعة الخاص بيك عشان تشوف السعر والتعديلات وحالة التسليم.",
            "Keep this private link to see the quote, discuss changes and follow delivery.",
          )}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/track" hash={hash} className={btn("berry")}>
            {t("تابع طلبك", "Track my request")}
          </Link>
          <button type="button" className={btn("cream")} onClick={() => void copy()}>
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? t("اللينك اتنسخ", "Link copied") : t("انسخ لينك المتابعة", "Copy private link")}
          </button>
          {receipt.conceptUrl ? (
            <button type="button" className={btn("cream")} onClick={() => void downloadImage(receipt.conceptUrl ?? "", `${receipt.id}.jpg`)}>
              <Download className="size-4" />
              {t("حمّل صورة تورتتك", "Download your cake image")}
            </button>
          ) : null}
        </div>
        <button type="button" className={`${linkPlain} mt-7`} onClick={onNew}>
          <Plus className="me-1 inline size-4" />
          {t("ابدأ طلب جديد", "Start a new request")}
        </button>
      </Panel>
    </div>
  );
}
