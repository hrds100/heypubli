import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./route";

const mockExchangeCodeForSession = vi.fn();
const mockResolvePostLoginPath = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      exchangeCodeForSession: mockExchangeCodeForSession,
    },
  }),
}));

vi.mock("@/lib/auth-redirect", () => ({
  safeNext: (raw: string | null) =>
    raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : null,
  resolvePostLoginPath: (...args: unknown[]) => mockResolvePostLoginPath(...args),
}));

describe("GET /auth/callback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockResolvePostLoginPath.mockResolvedValue("/dashboard");
  });

  it("redirects OAuth cancellations to /login with a PT-BR message", async () => {
    const res = await GET(
      new Request("http://localhost:3000/auth/callback?error=access_denied"),
    );
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toMatch(/\/login\?erro=/);
    expect(decodeURIComponent(res.headers.get("location")!)).toContain("cancelado");
  });

  it("exchanges a code for a session and redirects to the resolved destination", async () => {
    mockExchangeCodeForSession.mockResolvedValue({
      data: { user: { id: "u1" } },
      error: null,
    });
    mockResolvePostLoginPath.mockResolvedValue("/vendas");

    const res = await GET(
      new Request("http://localhost:3000/auth/callback?code=abc&next=/vendas"),
    );

    expect(mockExchangeCodeForSession).toHaveBeenCalledWith("abc");
    expect(mockResolvePostLoginPath).toHaveBeenCalled();
    expect(res.headers.get("location")).toBe("http://localhost:3000/vendas");
  });

  it("redirects to login when code exchange fails", async () => {
    mockExchangeCodeForSession.mockResolvedValue({
      data: { user: null },
      error: { message: "invalid" },
    });

    const res = await GET(new Request("http://localhost:3000/auth/callback?code=bad"));
    expect(res.headers.get("location")).toMatch(/\/login\?erro=/);
  });
});
