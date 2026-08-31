import { describe, it, expect, vi, beforeEach } from "vitest";
import { resolvePostLoginPath, safeNext } from "./auth-redirect";

const mockSingle = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({ single: mockSingle }),
      }),
    }),
  }),
}));

describe("safeNext", () => {
  it("accepts same-origin relative paths", () => {
    expect(safeNext("/dashboard")).toBe("/dashboard");
  });

  it("rejects protocol-relative and empty values", () => {
    expect(safeNext("//evil.com")).toBeNull();
    expect(safeNext(null)).toBeNull();
    expect(safeNext("")).toBeNull();
  });
});

describe("resolvePostLoginPath", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("honours an explicit next path", async () => {
    const supabase = {
      from: () => ({
        select: () => ({
          eq: () => ({ single: mockSingle }),
        }),
      }),
    };

    await expect(resolvePostLoginPath(supabase as never, "u1", "/vendas")).resolves.toBe(
      "/vendas",
    );
    expect(mockSingle).not.toHaveBeenCalled();
  });

  it("sends admins to /admin", async () => {
    mockSingle.mockResolvedValue({
      data: { is_admin: true, onboarding_complete: true },
    });
    const supabase = {
      from: () => ({
        select: () => ({
          eq: () => ({ single: mockSingle }),
        }),
      }),
    };

    await expect(resolvePostLoginPath(supabase as never, "u1", null)).resolves.toBe(
      "/admin",
    );
  });

  it("sends new influencers to onboarding", async () => {
    mockSingle.mockResolvedValue({
      data: { is_admin: false, onboarding_complete: false },
    });
    const supabase = {
      from: () => ({
        select: () => ({
          eq: () => ({ single: mockSingle }),
        }),
      }),
    };

    await expect(resolvePostLoginPath(supabase as never, "u1", null)).resolves.toBe(
      "/onboarding",
    );
  });
});
