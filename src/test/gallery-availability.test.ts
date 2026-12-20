import { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PORTFOLIO } from "@/lib/cake-data";

const mocks = vi.hoisted(() => ({ from: vi.fn(), signedUrls: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: mocks.from,
    storage: { from: () => ({ createSignedUrls: mocks.signedUrls }) },
  },
}));
vi.mock("@/lib/orders.functions", async () => {
  const { listGallery } = await import("@/lib/orders.server");
  return { listGalleryFn: listGallery };
});

import { galleryQuery } from "@/lib/gallery-query";

describe("gallery availability", () => {
  beforeEach(() => vi.resetAllMocks());

  it("keeps the home page loader available without external Cloud credentials", async () => {
    mocks.from.mockImplementation(() => {
      throw new Error("Missing server credentials");
    });
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const client = new QueryClient();
      expect(await client.ensureQueryData(galleryQuery)).toEqual(PORTFOLIO);
      expect(mocks.from).toHaveBeenCalledWith("gallery_items");
      expect(log).toHaveBeenCalledWith("Gallery unavailable; using the built-in portfolio.");
    } finally {
      log.mockRestore();
    }
  });

  it("still shows uploaded gallery photos before the built-in portfolio when connected", async () => {
    const row = {
      id: "photo-1",
      title: "Cake",
      category: "birthday",
      image_path: "gallery/photo.jpg",
    };
    const query = { select: vi.fn(), order: vi.fn(), limit: vi.fn() };
    query.select.mockReturnValue(query);
    query.order.mockReturnValue(query);
    query.limit.mockResolvedValue({ data: [row], error: null });
    mocks.from.mockReturnValue(query);
    mocks.signedUrls.mockResolvedValue({
      data: [{ path: row.image_path, signedUrl: "https://example.com/cake.jpg" }],
      error: null,
    });
    const client = new QueryClient();
    expect(await client.ensureQueryData(galleryQuery)).toEqual([
      { id: row.id, title: row.title, category: row.category, url: "https://example.com/cake.jpg" },
      ...PORTFOLIO,
    ]);
  });
});
