import { expect, test } from "@playwright/test";

test.describe("scroll to top button", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // The consent banner sits above the fixed button; dismiss it so the
    // control is reachable during the test.
    const acceptAll = page.getByTestId("cookie-accept-all");

    if (await acceptAll.isVisible()) {
      await acceptAll.click();
    }
  });

  test("appears after scrolling and returns to the top", async ({ page }) => {
    const button = page.getByTestId("scroll-to-top");

    await expect(button).toBeHidden();

    await page.evaluate(() => window.scrollTo(0, 1200));
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute("aria-label", "Scroll to top");

    await button.click();

    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBe(0);
    await expect(button).toBeHidden();
  });
});
