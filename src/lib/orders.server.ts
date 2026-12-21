import { editImage, generateImage, GatewayError } from "@lovable.dev/ai-gateway";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import { FLAVORS, OCCASIONS, type FlavorId, type OccasionId } from "./cake-data";
import {
  PRICE_EDITABLE,
  canMoveTo,
  customerReplyStatus,
  isStatus,
  normalizeWhatsapp,
  todayCairo,
  type AdminOrder,
  type CustomerAction,
  type Finance,
  type OrderMessage,
  type OrderStatus,
  type PublicOrder,
} from "./orders";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];

export type Fail = { ok: false; error: string };
const fail = (error: string): Fail => ({ ok: false, error });

const BUCKET = "cakes";
const IMAGE_MODEL = "openai/gpt-image-2.5-sunburst";
const SIGN_SECONDS = 60 * 60 * 12;
export const IMAGE_PATH = /^(refs|concepts)\/[a-f0-9-]{36}\.(jpg|png|webp)$/;
const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/* ---------- small helpers ---------- */

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function randomString(length: number, alphabet: string): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

function decodeBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function parseDataUrl(dataUrl: string): { bytes: Uint8Array; type: string; ext: string } | null {
  const match = DATA_URL.exec(dataUrl);
  if (!match || !match[1] || !match[2]) return null;
  const bytes = decodeBase64(match[2]);
  if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) return null;
  const ext = match[1] === "image/png" ? "png" : match[1] === "image/webp" ? "webp" : "jpg";
  return { bytes, type: match[1], ext };
}

async function storeImage(folder: string, bytes: Uint8Array, type: string, ext: string): Promise<string | null> {
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabaseAdmin.storage.from(BUCKET).upload(path, bytes, { contentType: type });
  if (error) {
    console.error("storage upload failed", error.message);
    return null;
  }
  return path;
}

async function signPaths(paths: string[]): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const unique = [...new Set(paths)];
  if (unique.length === 0) return result;
  const { data, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUrls(unique, SIGN_SECONDS);
  if (error) {
    console.error("signing failed", error.message);
    return result;
  }
  for (const item of data) if (item.path && item.signedUrl) result.set(item.path, item.signedUrl);
  return result;
}

async function downloadImage(path: string): Promise<Blob | null> {
  const { data, error } = await supabaseAdmin.storage.from(BUCKET).download(path);
  if (error || !data) return null;
  return data;
}

/* ---------- admin access ---------- */

/** Checks the signed-in caller's admin role with their own client, never the admin client. */
export async function checkAdmin(caller: Pick<SupabaseClient<Database>, "rpc">, userId: string): Promise<Fail | null> {
  const { data, error } = await caller.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) {
    console.error("admin role check failed", error.message);
    return fail("server");
  }
  return data === true ? null : fail("unauthorized");
}

/* ---------- images ---------- */

export async function uploadReference(dataUrl: string) {
  const image = parseDataUrl(dataUrl);
  if (!image) return fail("invalid_image");
  const path = await storeImage("refs", image.bytes, image.type, image.ext);
  if (!path) return fail("storage");
  const urls = await signPaths([path]);
  return { ok: true as const, path, url: urls.get(path) ?? "" };
}

export type ConceptInput = {
  idea: string;
  occasion: OccasionId | "";
  servings: number | null;
  flavor: FlavorId | "";
  referencePaths: string[];
  basePath: string | null;
  revision: string;
};

function conceptPrompt(input: ConceptInput): string {
  const parts = [
    "Create one realistic studio photo of a custom celebration cake that a skilled home baker can actually make by hand.",
    "Show the whole cake on a simple cake board against a clean, softly lit neutral background. No people, no hands, no watermark, no logo.",
  ];
  if (input.idea) parts.push(`Customer's description (may be Egyptian Arabic), follow it closely: ${JSON.stringify(input.idea)}.`);
  if (input.occasion) parts.push(`Occasion: ${OCCASIONS[input.occasion][1]}.`);
  if (input.servings) parts.push(`It should look sized for about ${input.servings} servings. Honor any tier count requested in the description.`);
  if (input.flavor) parts.push(`Flavor: ${FLAVORS[input.flavor][1]} (affects only any visible sponge or cream colour).`);
  if (input.referencePaths.length > 0) {
    parts.push(
      "Reference images are attached. The first is the main reference: follow the description for how to use them (match the cake design, or turn the pictured person, character or object into a handmade fondant figure or decoration on the cake).",
    );
  }
  parts.push(
    "Write lettering on the cake only when the description asks for exact words, and reproduce those words exactly in their original script. Never invent names or captions.",
  );
  return parts.join(" ");
}

export async function generateConcept(input: ConceptInput) {
  try {
    let b64: string | undefined;
    if (input.basePath && input.revision) {
      const base = await downloadImage(input.basePath);
      if (!base) return fail("not_found");
      const response = await editImage({
        model: IMAGE_MODEL,
        image: base,
        prompt: `This is a concept photo of a custom cake. Apply only this requested change and keep everything else the same: ${JSON.stringify(input.revision)}. Keep it a realistic cake a baker can make by hand. No watermark.`,
        size: "1024x1024",
        quality: "medium",
        output_format: "jpeg",
        output_compression: 85,
      });
      b64 = response.data?.[0]?.b64_json;
    } else if (input.referencePaths.length > 0) {
      const blobs = (await Promise.all(input.referencePaths.map(downloadImage))).filter((b): b is Blob => b !== null);
      if (blobs.length === 0) return fail("not_found");
      const response = await editImage({
        model: IMAGE_MODEL,
        image: blobs,
        prompt: conceptPrompt(input),
        size: "1024x1024",
        quality: "medium",
        output_format: "jpeg",
        output_compression: 85,
      });
      b64 = response.data?.[0]?.b64_json;
    } else {
      const response = await generateImage({
        model: IMAGE_MODEL,
        prompt: conceptPrompt(input),
        size: "1024x1024",
        quality: "medium",
        output_format: "jpeg",
        output_compression: 85,
      });
      b64 = response.data?.[0]?.b64_json;
    }
    if (!b64) return fail("ai_refused");
    const path = await storeImage("concepts", decodeBase64(b64), "image/jpeg", "jpg");
    if (!path) return fail("storage");
    const urls = await signPaths([path]);
    return { ok: true as const, path, url: urls.get(path) ?? "" };
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("image generation failed", error.code, error.httpStatus, error.message, error.ids);
      if (error.code === "payment_required") return fail("ai_credits");
      if (error.code === "rate_limited") return fail("ai_busy");
      if (error.code === "request_rejected" || error.code === "permission_denied") return fail("ai_refused");
      return fail("ai_failed");
    }
    console.error("image generation failed", error);
    return fail("ai_failed");
  }
}

/* ---------- orders ---------- */

function readMessages(value: unknown): OrderMessage[] {
  if (!Array.isArray(value)) return [];
  const out: OrderMessage[] = [];
  for (const item of value) {
    if (item && typeof item === "object") {
      const m = item as Record<string, unknown>;
      const from = m["from"] === "owner" ? "owner" : "customer";
      if (typeof m["text"] === "string") out.push({ from, text: m["text"], at: typeof m["at"] === "string" ? m["at"] : "" });
    }
  }
  return out;
}

function readFinance(value: unknown): Finance {
  const f = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const n = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : 0);
  return { received: n(f["received"]), materials: n(f["materials"]), other: n(f["other"]) };
}

function readPaths(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((p): p is string => typeof p === "string") : [];
}

function toPublic(row: OrderRow, urls: Map<string, string>): PublicOrder {
  return {
    id: row.id,
    version: row.version,
    status: isStatus(row.status) ? row.status : "new",
    alias: row.alias,
    idea: row.idea,
    occasion: row.occasion,
    servings: row.servings,
    flavor: row.flavor,
    pickupDate: row.pickup_date,
    delivery: row.delivery,
    customerNote: row.customer_note,
    price: row.price,
    deposit: row.deposit,
    messages: readMessages(row.messages),
    conceptUrl: row.concept_path ? (urls.get(row.concept_path) ?? null) : null,
    referenceUrls: readPaths(row.reference_paths)
      .map((p) => urls.get(p))
      .filter((u): u is string => Boolean(u)),
  };
}

function toAdmin(row: OrderRow, urls: Map<string, string>): AdminOrder {
  return {
    ...toPublic(row, urls),
    phone: row.phone,
    whatsapp: row.whatsapp,
    privateNote: row.private_note,
    finance: readFinance(row.finance),
    createdAt: row.created_at,
  };
}

function rowPaths(row: OrderRow): string[] {
  return [...readPaths(row.reference_paths), ...(row.concept_path ? [row.concept_path] : [])];
}

export type CreateOrderInput = {
  idea: string;
  occasion: OccasionId;
  servings: number;
  flavor: FlavorId;
  date: string;
  alias: string;
  phone: string;
  whatsapp: string;
  note: string;
  conceptPath: string | null;
  referencePaths: string[];
  lang: "ar" | "en";
};

export async function createOrder(input: CreateOrderInput) {
  if (input.date < todayCairo()) return fail("past_date");
  const token = randomString(32, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789");
  const tokenHash = await sha256(token);
  const messages: OrderMessage[] = input.note ? [{ from: "customer", text: input.note, at: new Date().toISOString() }] : [];
  for (let attempt = 0; attempt < 4; attempt++) {
    const id = `BB-${randomString(6, "ABCDEFGHJKLMNPQRSTUVWXYZ23456789")}`;
    const { error } = await supabaseAdmin.from("orders").insert({
      id,
      token_hash: tokenHash,
      alias: input.alias,
      phone: input.phone,
      whatsapp: normalizeWhatsapp(input.whatsapp || input.phone),
      idea: input.idea,
      occasion: input.occasion,
      servings: input.servings,
      flavor: input.flavor,
      pickup_date: input.date,
      delivery: input.date,
      customer_note: input.note,
      concept_path: input.conceptPath,
      reference_paths: input.referencePaths,
      messages,
      lang: input.lang,
    });
    if (!error) return { ok: true as const, id, token };
    if (error.code !== "23505") {
      console.error("order insert failed", error.message);
      return fail("server");
    }
  }
  return fail("server");
}

async function findByToken(id: string, token: string): Promise<OrderRow | null> {
  const { data } = await supabaseAdmin.from("orders").select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  return (await sha256(token)) === data.token_hash ? data : null;
}

export async function trackOrder(id: string, token: string) {
  const row = await findByToken(id, token);
  if (!row) return fail("not_found");
  return { ok: true as const, order: toPublic(row, await signPaths(rowPaths(row))) };
}

export async function replyOrder(id: string, token: string, version: number, action: CustomerAction, message: string) {
  const row = await findByToken(id, token);
  if (!row) return fail("not_found");
  if (row.version !== version) return fail("conflict");
  const current: OrderStatus = isStatus(row.status) ? row.status : "new";
  const next = customerReplyStatus(current, action);
  if (!next) return fail("not_allowed");
  if (action !== "accept" && !message) return fail("invalid");
  const messages = readMessages(row.messages);
  if (message) messages.push({ from: "customer", text: message, at: new Date().toISOString() });
  const { data, error } = await supabaseAdmin
    .from("orders")
    .update({ status: next, messages, version: version + 1, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("version", version)
    .select("*")
    .maybeSingle();
  if (error) return fail("server");
  if (!data) return fail("conflict");
  return { ok: true as const, order: toPublic(data, await signPaths(rowPaths(data))) };
}

/* ---------- admin ---------- */

export async function adminList() {
  const { data, error } = await supabaseAdmin.from("orders").select("*").order("delivery", { ascending: true }).order("id").limit(1000);
  if (error) return fail("server");
  const empty = new Map<string, string>();
  return { ok: true as const, orders: data.map((row) => toAdmin(row, empty)) };
}

export async function adminGet(id: string) {
  const { data } = await supabaseAdmin.from("orders").select("*").eq("id", id).maybeSingle();
  if (!data) return fail("not_found");
  return { ok: true as const, order: toAdmin(data, await signPaths(rowPaths(data))) };
}

export type AdminUpdateInput = {
  id: string;
  version: number;
  status: OrderStatus;
  price: number | null;
  deposit: number | null;
  delivery: string;
  privateNote: string;
  message: string;
  finance: Finance;
};

export async function adminUpdate(input: AdminUpdateInput) {
  const { data: row } = await supabaseAdmin.from("orders").select("*").eq("id", input.id).maybeSingle();
  if (!row) return fail("not_found");
  if (row.version !== input.version) return fail("conflict");
  const current: OrderStatus = isStatus(row.status) ? row.status : "new";
  if (!canMoveTo(current, input.status)) return fail("not_allowed");
  const priceOpen = PRICE_EDITABLE.includes(current);
  const price = priceOpen ? input.price : row.price;
  const deposit = priceOpen ? input.deposit : row.deposit;
  if (input.status === "quoted" && price === null) return fail("price_required");
  if (price !== null && deposit !== null && deposit > price) return fail("deposit_too_high");
  const messages = readMessages(row.messages);
  if (input.message) messages.push({ from: "owner", text: input.message, at: new Date().toISOString() });
  const { data, error } = await supabaseAdmin
    .from("orders")
    .update({
      status: input.status,
      price,
      deposit,
      delivery: input.delivery,
      private_note: input.privateNote,
      finance: input.finance,
      messages,
      version: input.version + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.id)
    .eq("version", input.version)
    .select("*")
    .maybeSingle();
  if (error) return fail("server");
  if (!data) return fail("conflict");
  return { ok: true as const, order: toAdmin(data, await signPaths(rowPaths(data))) };
}

export async function adminDelete(id: string) {
  const { data: row } = await supabaseAdmin.from("orders").select("*").eq("id", id).maybeSingle();
  if (!row) return fail("not_found");
  const { error } = await supabaseAdmin.from("orders").delete().eq("id", id);
  if (error) return fail("server");
  const paths = rowPaths(row);
  if (paths.length > 0) await supabaseAdmin.storage.from(BUCKET).remove(paths);
  return { ok: true as const };
}

/* ---------- gallery ---------- */

export async function listGallery() {
  try {
    const { data, error } = await supabaseAdmin
      .from("gallery_items")
      .select("id,title,category,image_path")
      .order("created_at", { ascending: false })
      .order("id")
      .limit(200);
    if (error) return { items: [] };
    const urls = await signPaths(data.map((item) => item.image_path));
    return {
      items: data
        .map((item) => ({
          id: item.id,
          title: item.title,
          category: item.category,
          url: urls.get(item.image_path) ?? "",
        }))
        .filter((item) => item.url),
    };
  } catch {
    // The built-in portfolio remains available when an external deployment
    // has no Cloud credentials or signing/storage is temporarily unavailable.
    // Do not serialize infrastructure error details into public page HTML.
    console.error("Gallery unavailable; using the built-in portfolio.");
    return { items: [] };
  }
}

export async function adminGalleryAdd(title: string, category: string, dataUrl: string) {
  const image = parseDataUrl(dataUrl);
  if (!image) return fail("invalid_image");
  const path = await storeImage("gallery", image.bytes, image.type, image.ext);
  if (!path) return fail("storage");
  const { error } = await supabaseAdmin.from("gallery_items").insert({ title, category, image_path: path });
  if (error) return fail("server");
  return { ok: true as const };
}

export async function adminGalleryRemove(id: string) {
  const { data: row } = await supabaseAdmin.from("gallery_items").select("image_path").eq("id", id).maybeSingle();
  if (!row) return fail("not_found");
  const { error } = await supabaseAdmin.from("gallery_items").delete().eq("id", id);
  if (error) return fail("server");
  await supabaseAdmin.storage.from(BUCKET).remove([row.image_path]);
  return { ok: true as const };
}
