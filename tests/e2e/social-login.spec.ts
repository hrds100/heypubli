import { test, expect } from "@playwright/test";

/*
  Social login buttons are feature-flagged. With every NEXT_PUBLIC_LOGIN_* flag
  off (default in CI/production until configured), the login page must not show
  OAuth buttons — misconfigured OAuth is worse than no button at all.
*/

test.describe("social login — flags off", () => {
  test("does not show social buttons when no provider is enabled", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByRole("button", { name: /entrar com google/i })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /entrar com facebook/i })).toHaveCount(
      0,
    );
    await expect(page.getByRole("button", { name: /entrar com linkedin/i })).toHaveCount(
      0,
    );
    await expect(page.getByRole("button", { name: /entrar com microsoft/i })).toHaveCount(
      0,
    );
  });
});
