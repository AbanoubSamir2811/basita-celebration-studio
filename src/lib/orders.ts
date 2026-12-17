import type { Pair } from "./cake-data";

export const STATUS_IDS = [
  "new",
  "review",
  "quoted",
  "negotiating",
  "confirmed",
  "making",
  "ready",
  "completed",
  "cancelled",
] as const;
export type OrderStatus = (typeof STATUS_IDS)[number];

export const STATUS_LABELS: Record<OrderStatus, Pair> = {
  new: ["جديد", "New"],
  review: ["قيد المراجعة", "In review"],
  quoted: ["عرض سعر", "Quoted"],
  negotiating: ["تعديل / تفاوض", "Negotiating"],
  confirmed: ["مؤكد", "Confirmed"],
  making: ["جاري التجهيز", "In progress"],
  ready: ["جاهز للاستلام", "Ready"],
  completed: ["تم التسليم", "Delivered"],
  cancelled: ["ملغي", "Cancelled"],
};

/** Statuses the studio may move an order to. Only the customer can confirm a quote. */
export const STATUS_ROUTES: Record<OrderStatus, OrderStatus[]> = {
  new: ["review", "quoted", "cancelled"],
  review: ["quoted", "cancelled"],
  quoted: ["quoted", "negotiating", "cancelled"],
  negotiating: ["quoted", "cancelled"],
  confirmed: ["making", "cancelled"],
  making: ["ready", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export const PRICE_EDITABLE: OrderStatus[] = ["new", "review", "quoted", "negotiating"];
export const ACCEPTED_STATUSES: OrderStatus[] = ["confirmed", "making", "ready", "completed"];
export const CLOSED_STATUSES: OrderStatus[] = ["completed", "cancelled"];

export function isStatus(value: string): value is OrderStatus {
  return (STATUS_IDS as readonly string[]).includes(value);
}

export function canMoveTo(from: OrderStatus, to: OrderStatus): boolean {
  return from === to || STATUS_ROUTES[from].includes(to);
}

export type CustomerAction = "message" | "change" | "accept";

/** What a customer reply does to the status, or null when it is not allowed. */
export function customerReplyStatus(status: OrderStatus, action: CustomerAction): OrderStatus | null {
  if (CLOSED_STATUSES.includes(status)) return null;
  if (action === "message") return status;
  if (action === "accept") return status === "quoted" ? "confirmed" : null;
  return ["quoted", "review", "negotiating"].includes(status) ? "negotiating" : null;
}

export type Finance = { received: number; materials: number; other: number };

export function financialNumbers(order: { status: OrderStatus; price: number | null; finance: Finance }) {
  const received = order.finance.received || 0;
  const cost = (order.finance.materials || 0) + (order.finance.other || 0);
  const accepted = ACCEPTED_STATUSES.includes(order.status);
  return {
    received,
    cost,
    net: received - cost,
    remaining: accepted && order.price !== null ? Math.max(0, order.price - received) : 0,
  };
}

const TRACK_PATTERN = /^(BB-[A-Z0-9]{6})\.([A-Za-z0-9_-]{20,64})$/;

/** Accepts a full tracking link or its "#id.token" part. */
export function parseTracking(input: string): { id: string; token: string } | null {
  const text = input.trim();
  const hash = text.includes("#") ? text.slice(text.indexOf("#") + 1) : text;
  const match = TRACK_PATTERN.exec(hash);
  if (!match || !match[1] || !match[2]) return null;
  return { id: match[1], token: match[2] };
}

export function trackingPath(id: string, token: string): string {
  return `/track#${id}.${token}`;
}

/** Today's date in Cairo as YYYY-MM-DD. */
export function todayCairo(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Egyptian mobile numbers become +20…; other international numbers are kept. */
export function normalizeWhatsapp(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, "");
  if (/^01\d{9}$/.test(digits)) return `+2${digits}`;
  if (/^\+[1-9]\d{7,14}$/.test(digits)) return digits;
  if (/^00[1-9]\d{7,14}$/.test(digits)) return `+${digits.slice(2)}`;
  return null;
}

export type OrderMessage = { from: "customer" | "owner"; text: string; at: string };

export type PublicOrder = {
  id: string;
  version: number;
  status: OrderStatus;
  alias: string;
  idea: string;
  occasion: string;
  servings: number;
  flavor: string;
  pickupDate: string;
  delivery: string;
  customerNote: string;
  price: number | null;
  deposit: number | null;
  messages: OrderMessage[];
  conceptUrl: string | null;
  referenceUrls: string[];
};

export type AdminOrder = PublicOrder & {
  phone: string;
  whatsapp: string | null;
  privateNote: string;
  finance: Finance;
  createdAt: string;
};
