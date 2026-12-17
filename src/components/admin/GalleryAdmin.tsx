import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Trash2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { ErrorNote, Field, Panel, btn } from "@/components/site/ui";
import { GALLERY_CATEGORIES, GALLERY_CATEGORY_LABELS } from "@/lib/cake-data";
import { errorPair } from "@/lib/errors";
import { useLang } from "@/lib/i18n";
import { fileToDataUrl } from "@/lib/images";
import { adminGalleryAddFn, adminGalleryRemoveFn, listGalleryFn } from "@/lib/orders.functions";

type Category = (typeof GALLERY_CATEGORIES)[number];

export function GalleryAdmin({ adminKey }: { adminKey: string }) {
  const { t, pick } = useLang();
  const queryClient = useQueryClient();
  const list = useServerFn(listGalleryFn);
  const add = useServerFn(adminGalleryAddFn);
  const remove = useServerFn(adminGalleryRemoveFn);
  const { data } = useQuery({ queryKey: ["gallery", "studio"], queryFn: () => list() });
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("عيد ميلاد");
  const [permission, setPermission] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["gallery"] });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const file = fileInput.current?.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const dataUrl = await fileToDataUrl(file);
      if (!dataUrl) {
        setError(pick(errorPair("invalid_image")));
        return;
      }
      const result = await add({ data: { key: adminKey, title: title.trim(), category, dataUrl } });
      if (!result.ok) {
        setError(pick(errorPair(result.error)));
        return;
      }
      setTitle("");
      setPermission(false);
      if (fileInput.current) fileInput.current.value = "";
      await refresh();
    } catch {
      setError(pick(errorPair("server")));
    } finally {
      setBusy(false);
    }
  };

  const destroy = async (id: string) => {
    if (!window.confirm(t("تشيل الصورة دي من المعرض؟", "Remove this photo from the gallery?"))) return;
    setBusy(true);
    try {
      const result = await remove({ data: { key: adminKey, id } });
      if (!result.ok) setError(pick(errorPair(result.error)));
      await refresh();
    } catch {
      setError(pick(errorPair("server")));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel className="space-y-6">
      <h2 className="font-display text-4xl">{t("إدارة الصور", "Gallery management")}</h2>
      <form onSubmit={(e) => void submit(e)} className="grid gap-4 sm:grid-cols-2">
        <Field label={t("الاسم (اختياري)", "Name (optional)")}>
          <input className="field" maxLength={70} value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label={t("التصنيف", "Category")}>
          <select className="field" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {GALLERY_CATEGORIES.map((id) => (
              <option key={id} value={id}>
                {pick(GALLERY_CATEGORY_LABELS[id])}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("الصورة", "Photo")} className="sm:col-span-2">
          <input ref={fileInput} className="field" type="file" accept="image/jpeg,image/png,image/webp" required />
        </Field>
        <label className="flex cursor-pointer items-center gap-2 font-bold sm:col-span-2">
          <input type="checkbox" className="size-5 accent-[var(--berry)]" checked={permission} onChange={(e) => setPermission(e.target.checked)} required />
          {t("عندي إذن نشر الصورة دي", "I have permission to publish this image")}
        </label>
        <div className="sm:col-span-2">
          <button type="submit" className={btn("berry")} disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : null}
            {t("ضيف للمعرض", "Publish photo")}
          </button>
        </div>
      </form>
      <ErrorNote>{error}</ErrorNote>
      {data && data.items.length === 0 ? (
        <p className="text-muted-foreground">{t("لسه مفيش صور مضافة. المعرض بيعرض صور بيتا الأساسية.", "No photos added yet. The gallery shows Beta's starter photos.")}</p>
      ) : null}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {data?.items.map((item) => (
          <figure key={item.id} className="sticker-sm overflow-hidden rounded-2xl bg-card">
            <img src={item.url} alt={item.title} loading="lazy" className="aspect-square w-full object-cover" />
            <figcaption className="flex items-center justify-between gap-2 p-2 text-sm">
              <span className="min-w-0 truncate font-bold">{item.title || pick(GALLERY_CATEGORY_LABELS[item.category])}</span>
              <button type="button" aria-label={t("شيل الصورة", "Remove photo")} className="shrink-0 cursor-pointer rounded-full border-2 border-ink p-1.5 hover:bg-destructive hover:text-destructive-foreground" disabled={busy} onClick={() => void destroy(item.id)}>
                <Trash2 className="size-4" />
              </button>
            </figcaption>
          </figure>
        ))}
      </div>
    </Panel>
  );
}
