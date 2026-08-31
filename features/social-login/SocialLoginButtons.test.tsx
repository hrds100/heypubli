import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { SocialLoginButtons } from "./SocialLoginButtons";

const mockSignInWithOAuth = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      signInWithOAuth: mockSignInWithOAuth,
    },
  }),
}));

describe("SocialLoginButtons", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.NEXT_PUBLIC_LOGIN_GOOGLE;
    delete process.env.NEXT_PUBLIC_LOGIN_FACEBOOK;
    delete process.env.NEXT_PUBLIC_LOGIN_LINKEDIN;
    delete process.env.NEXT_PUBLIC_LOGIN_MICROSOFT;
    mockSignInWithOAuth.mockResolvedValue({ error: null });
  });

  it("renders nothing when no provider flags are enabled", () => {
    const { container } = render(<SocialLoginButtons />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows enabled provider buttons and starts OAuth on click", async () => {
    process.env.NEXT_PUBLIC_LOGIN_GOOGLE = "true";
    process.env.NEXT_PUBLIC_LOGIN_LINKEDIN = "true";
    const user = userEvent.setup();

    render(<SocialLoginButtons next="/vendas" />);

    const googleButton = screen.getByRole("button", { name: /entrar com google/i });
    expect(
      screen.getByRole("button", { name: /entrar com linkedin/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /entrar com facebook/i }),
    ).not.toBeInTheDocument();

    await user.click(googleButton);

    expect(mockSignInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: {
        redirectTo: expect.stringContaining("/auth/callback?next=%2Fvendas"),
      },
    });
  });

  it("requests the email scope for Microsoft (Supabase Azure)", async () => {
    process.env.NEXT_PUBLIC_LOGIN_MICROSOFT = "true";
    const user = userEvent.setup();

    render(<SocialLoginButtons />);
    await user.click(screen.getByRole("button", { name: /entrar com microsoft/i }));

    expect(mockSignInWithOAuth).toHaveBeenCalledWith({
      provider: "azure",
      options: {
        redirectTo: expect.stringContaining("/auth/callback?next=%2Fdashboard"),
        scopes: "email",
      },
    });
  });

  it("shows a PT-BR error when OAuth fails before redirect", async () => {
    process.env.NEXT_PUBLIC_LOGIN_FACEBOOK = "true";
    mockSignInWithOAuth.mockResolvedValue({
      error: { message: "Provider is not enabled" },
    });
    const user = userEvent.setup();

    render(<SocialLoginButtons />);
    await user.click(screen.getByRole("button", { name: /entrar com facebook/i }));

    expect(await screen.findByText(/não está configurado/i)).toBeInTheDocument();
  });
});
