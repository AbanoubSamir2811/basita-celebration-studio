import { describe, expect, it } from "vitest";
import {
  addDays,
  canMoveTo,
  customerReplyStatus,
  financialNumbers,
  normalizeWhatsapp,
  parseTracking,
} from "@/lib/orders";

describe("order status rules", () => {
  it("lets the studio quote a new order but never confirm it", () => {
    expect(canMoveTo("new", "quoted")).toBe(true);
    expect(canMoveTo("quoted", "confirmed")).toBe(false);
    expect(canMoveTo("completed", "making")).toBe(false);
  });

  it("confirms an order only when the customer accepts a quote", () => {
    expect(customerReplyStatus("quoted", "accept")).toBe("confirmed");
    expect(customerReplyStatus("review", "accept")).toBeNull();
  });

  it("moves a quoted order to negotiating when the customer asks for a change", () => {
    expect(customerReplyStatus("quoted", "change")).toBe("negotiating");
    expect(customerReplyStatus("making", "change")).toBeNull();
    expect(customerReplyStatus("completed", "message")).toBeNull();
  });
});

describe("order finances", () => {
  it("nets received cash against costs and counts what confirmed orders still owe", () => {
    const finance = { received: 300, materials: 120, other: 30 };
    expect(financialNumbers({ status: "confirmed", price: 800, finance })).toEqual({
      received: 300,
      cost: 150,
      net: 150,
      remaining: 500,
    });
    expect(financialNumbers({ status: "quoted", price: 800, finance }).remaining).toBe(0);
  });
});

describe("tracking links", () => {
  it("reads the order and its private token from a link", () => {
    const token = "abcdefghijklmnopqrstuvwx";
    expect(parseTracking(`https://example.com/track#BB-A1B2C3.${token}`)).toEqual({ id: "BB-A1B2C3", token });
    expect(parseTracking("https://example.com/track")).toBeNull();
  });
});

describe("helpers", () => {
  it("adds days across a month end", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });
  it("turns an Egyptian mobile into a WhatsApp number", () => {
    expect(normalizeWhatsapp("0101 234 5678")).toBe("+201012345678");
    expect(normalizeWhatsapp("123")).toBeNull();
  });
});
