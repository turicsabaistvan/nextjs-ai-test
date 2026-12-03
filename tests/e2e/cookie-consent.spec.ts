import { expect, test } from "@playwright/test";

const BANNER_TEST_ID = "cookie-consent";

test.describe("cookie consent banner", () => {
  test("is visible on first visit and disappears after accepting all cookies", async ({
    page,
  }) => {
    await page.goto("/");

    const banner = page.getByTestId(BANNER_TEST_ID);
    await expect(banner).toBeVisible();
    await expect(banner).toContainText("Elengedhetetlen sütik");
    await expect(banner).toContainText("Statisztikai / opcionális sütik");
    await expect(
      banner.getByRole("link", { name: "Adatkezelési tájékoztató" }),
    ).toHaveAttribute("href", "/adatvedelem");

    await page.getByTestId("cookie-accept-all").click();

    await expect(banner).toHaveCount(0);
    await expect
      .poll(() =>
        page.evaluate(() =>
          window.localStorage.getItem("cookie_consent_status"),
        ),
      )
      .toBe("accepted");
    await expect
      .poll(() => page.evaluate(() => document.cookie))
      .toContain("cookie_consent=accepted");

    await page.reload();

    await expect(page.getByTestId(BANNER_TEST_ID)).toHaveCount(0);
  });

  test("stores essential-only consent and stays hidden after reload", async ({
    page,
  }) => {
    await page.goto("/");

    const banner = page.getByTestId(BANNER_TEST_ID);
    await expect(banner).toBeVisible();

    await page.getByTestId("cookie-essential-only").click();

    await expect(banner).toHaveCount(0);
    await expect
      .poll(() =>
        page.evaluate(() =>
          window.localStorage.getItem("cookie_consent_status"),
        ),
      )
      .toBe("essential");
    await expect
      .poll(() => page.evaluate(() => document.cookie))
      .toContain("cookie_consent=essential");

    await page.reload();

    await expect(page.getByTestId(BANNER_TEST_ID)).toHaveCount(0);
  });

  test("is shown again once the stored consent is cleared", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("cookie-accept-all").click();
    await expect(page.getByTestId(BANNER_TEST_ID)).toHaveCount(0);

    await page.evaluate(() => {
      window.localStorage.removeItem("cookie_consent_status");
      document.cookie = "cookie_consent=; Path=/; Max-Age=0";
    });

    await page.reload();

    await expect(page.getByTestId(BANNER_TEST_ID)).toBeVisible();
  });
});
