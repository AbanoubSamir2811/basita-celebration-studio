import { queryOptions } from "@tanstack/react-query";
import { PORTFOLIO, type GalleryPhoto } from "./cake-data";
import { listGalleryFn } from "./orders.functions";

/** Photos added by the studio first, then Beta's built-in portfolio. */
export const galleryQuery = queryOptions({
  queryKey: ["gallery"],
  queryFn: async (): Promise<GalleryPhoto[]> => {
    const { items } = await listGalleryFn();
    return [...items, ...PORTFOLIO];
  },
  staleTime: 5 * 60 * 1000,
});

const PENDING_REFERENCE_KEY = "bb-pending-reference";

/** Remembers a gallery photo so the order page can attach it as a reference. */
export function setPendingReference(url: string) {
  window.sessionStorage.setItem(PENDING_REFERENCE_KEY, url);
}

export function takePendingReference(): string | null {
  const url = window.sessionStorage.getItem(PENDING_REFERENCE_KEY);
  if (url) window.sessionStorage.removeItem(PENDING_REFERENCE_KEY);
  return url;
}
