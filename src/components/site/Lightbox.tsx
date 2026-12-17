import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useLang } from "@/lib/i18n";

/** Shows one photo large, with optional actions under it. */
export function Lightbox({
  src,
  alt,
  onClose,
  children,
}: {
  src: string | null;
  alt: string;
  onClose: () => void;
  children?: ReactNode;
}) {
  const { t } = useLang();
  return (
    <Dialog open={src !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sticker-lg max-h-[92vh] max-w-[min(92vw,640px)] gap-4 overflow-y-auto rounded-3xl bg-card p-4 sm:rounded-3xl">
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        <DialogDescription className="sr-only">{t("صورة مكبّرة", "Enlarged photo")}</DialogDescription>
        {src ? <img src={src} alt={alt} className="max-h-[68vh] w-full rounded-2xl border-2 border-ink object-contain" /> : null}
        {children ? <div className="flex flex-wrap items-center justify-center gap-3">{children}</div> : null}
      </DialogContent>
    </Dialog>
  );
}
