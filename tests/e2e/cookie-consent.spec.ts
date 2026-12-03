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

  test("appears on interior pages for first-time visitors", async ({ page }) => {
    await page.goto("/rolam");

    await expect(page.getByTestId(BANNER_TEST_ID)).toBeVisible();
    await expect(page.getByTestId("cookie-accept-all")).toBeVisible();
    await expect(page.getByTestId("cookie-essential-only")).toBeVisible();
  });

  test("is hidden when only the consent cookie is present", async ({
    context,
    page,
  }) => {
    await context.addCookies([
      {
        name: "cookie_consent",
        value: "accepted",
        url: "http://127.0.0.1:3000/",
      },
    ]);

    await page.goto("/");

    await expect(page.getByTestId(BANNER_TEST_ID)).toHaveCount(0);
    await expect
      .poll(() =>
        page.evaluate(() =>
          window.localStorage.getItem("cookie_consent_status"),
        ),
      )
      .toBeNull();
  });

  test("ignores an invalid stored value and shows the banner", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("cookie_consent_status", "not-a-choice");
    });

    await page.goto("/");

    await expect(page.getByTestId(BANNER_TEST_ID)).toBeVisible();
  });

  test("can be re-opened from the footer cookie settings control", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("cookie-accept-all").click();
    await expect(page.getByTestId(BANNER_TEST_ID)).toHaveCount(0);

    await page.getByTestId("cookie-settings").click();

    await expect(page.getByTestId(BANNER_TEST_ID)).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() =>
          window.localStorage.getItem("cookie_consent_status"),
        ),
      )
      .toBeNull();
    await expect
      .poll(() => page.evaluate(() => document.cookie))
      .not.toContain("cookie_consent=accepted");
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

test.describe("cookie consent banner without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("is rendered in the static HTML", async ({ page }) => {
    await page.goto("/");

    const banner = page.getByTestId(BANNER_TEST_ID);
    await expect(banner).toBeVisible();
    await expect(page.getByTestId("cookie-accept-all")).toBeVisible();
    await expect(page.getByTestId("cookie-essential-only")).toBeVisible();
  });
});

test.describe("cookie consent banner on mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("is fully visible and sits above the page chrome", async ({ page }) => {
    await page.goto("/");

    const banner = page.getByTestId(BANNER_TEST_ID);
    await expect(banner).toBeVisible();
    await expect(page.getByTestId("cookie-accept-all")).toBeVisible();
    await expect(page.getByTestId("cookie-essential-only")).toBeVisible();

    const box = await banner.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(390 + 1);
    expect(box!.y + box!.height).toBeLessThanOrEqual(844 + 1);

    // The banner must be the topmost element at its own centre; a sticky
    // header or another overlay covering it would fail this check.
    const bannerIsTopmost = await page.evaluate(() => {
      const element = document.querySelector('[data-testid="cookie-consent"]');

      if (!element) {
        return false;
      }

      const rect = element.getBoundingClientRect();
      const topmost = document.elementFromPoint(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      );

      return Boolean(topmost?.closest('[data-testid="cookie-consent"]'));
    });

    expect(bannerIsTopmost).toBe(true);
  });
});
