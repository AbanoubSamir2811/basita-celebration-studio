import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { FLAVOR_IDS, GALLERY_CATEGORIES, OCCASION_IDS } from "./cake-data";
import { STATUS_IDS } from "./orders";
import * as server from "./orders.server";

const imagePath = z.string().regex(server.IMAGE_PATH);
const dataUrl = z.string().min(30).max(7_500_000);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const occasion = z.enum(OCCASION_IDS);
const flavor = z.enum(FLAVOR_IDS);
const orderId = z.string().regex(/^BB-[A-Z0-9]{6}$/);
const token = z.string().regex(/^[A-Za-z0-9_-]{20,64}$/);
const money = z.number().int().min(0).max(999_999);

export const uploadReferenceFn = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ dataUrl }).parse(d))
  .handler(async ({ data }) => server.uploadReference(data.dataUrl));

export const generateConceptFn = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        idea: z.string().trim().max(2500),
        occasion: occasion.or(z.literal("")),
        servings: z.number().int().min(1).max(30).nullable(),
        flavor: flavor.or(z.literal("")),
        referencePaths: z.array(imagePath).max(4),
        basePath: imagePath.nullable(),
        revision: z.string().trim().max(500),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    if (!data.idea && data.referencePaths.length === 0 && !(data.basePath && data.revision)) {
      return { ok: false as const, error: "empty_idea" };
    }
    return server.generateConcept(data);
  });

export const createOrderFn = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        idea: z.string().trim().max(2500),
        occasion,
        servings: z.number().int().min(1).max(30),
        flavor,
        date: day,
        alias: z.string().trim().min(1).max(60),
        phone: z.string().trim().min(7).max(25).regex(/^[\d+\s()-]+$/),
        whatsapp: z.string().trim().max(25),
        note: z.string().trim().max(500),
        conceptPath: imagePath.nullable(),
        referencePaths: z.array(imagePath).max(4),
        lang: z.enum(["ar", "en"]),
      })
      .parse(d),
  )
  .handler(async ({ data }) => server.createOrder(data));

export const trackOrderFn = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: orderId, token }).parse(d))
  .handler(async ({ data }) => server.trackOrder(data.id, data.token));

export const replyOrderFn = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        id: orderId,
        token,
        version: z.number().int(),
        action: z.enum(["message", "change", "accept"]),
        message: z.string().trim().max(500),
      })
      .parse(d),
  )
  .handler(async ({ data }) => server.replyOrder(data.id, data.token, data.version, data.action, data.message));

export const listGalleryFn = createServerFn({ method: "GET" }).handler(async () => server.listGallery());

export const adminListFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => (await server.checkAdmin(context.supabase, context.userId)) ?? server.adminList());

export const adminGetFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: orderId }).parse(d))
  .handler(async ({ data, context }) => (await server.checkAdmin(context.supabase, context.userId)) ?? server.adminGet(data.id));

export const adminUpdateFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        id: orderId,
        version: z.number().int(),
        status: z.enum(STATUS_IDS),
        price: z.number().int().min(1).max(99_999).nullable(),
        deposit: z.number().int().min(0).max(99_999).nullable(),
        delivery: day,
        privateNote: z.string().trim().max(500),
        message: z.string().trim().max(500),
        finance: z.object({ received: money, materials: money, other: money }),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => (await server.checkAdmin(context.supabase, context.userId)) ?? server.adminUpdate(data));

export const adminDeleteFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: orderId }).parse(d))
  .handler(async ({ data, context }) => (await server.checkAdmin(context.supabase, context.userId)) ?? server.adminDelete(data.id));

export const adminGalleryAddFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ title: z.string().trim().max(70), category: z.enum(GALLERY_CATEGORIES), dataUrl }).parse(d),
  )
  .handler(async ({ data, context }) => (await server.checkAdmin(context.supabase, context.userId)) ?? server.adminGalleryAdd(data.title, data.category, data.dataUrl));

export const adminGalleryRemoveFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => (await server.checkAdmin(context.supabase, context.userId)) ?? server.adminGalleryRemove(data.id));
