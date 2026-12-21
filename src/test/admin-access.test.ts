import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));

import { checkAdmin } from "@/lib/orders.server";

type Caller = Parameters<typeof checkAdmin>[0];
const caller = (data: boolean | null, error: { message: string } | null = null) =>
  ({ rpc: vi.fn().mockResolvedValue({ data, error }) }) as unknown as Caller;

describe("studio access", () => {
  it("opens the studio only for a signed-in account with the admin role", async () => {
    const admin = caller(true);
    expect(await checkAdmin(admin, "user-1")).toBeNull();
    expect(admin.rpc).toHaveBeenCalledWith("has_role", { _user_id: "user-1", _role: "admin" });
  });

  it("refuses a signed-in account without the admin role", async () => {
    expect(await checkAdmin(caller(false), "user-2")).toEqual({ ok: false, error: "unauthorized" });
  });

  it("refuses when the role cannot be checked", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await checkAdmin(caller(null, { message: "down" }), "user-3")).toEqual({ ok: false, error: "server" });
    log.mockRestore();
  });
});
