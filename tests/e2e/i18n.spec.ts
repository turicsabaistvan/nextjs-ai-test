import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const LOCALE_STORAGE_KEY = "app_locale";

async function storedLocale(page: Page): Promise<string | null> {
  return page.evaluate(
    (key) => window.localStorage.getItem(key),
    LOCALE_STORAGE_KEY,
  );
}

test.describe("bilingual support", () => {
  test("switches the UI to English and preserves it after reload", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByTestId("lang-switcher")).toBeVisible();
    await expect(page.getByTestId("nav-home")).toHaveText("Főoldal");
    await expect(page.getByTestId("hero-eyebrow")).toHaveText(
      "Üdvözlöm, a nevem",
    );
    await expect(page.locator("html")).toHaveAttribute("lang", "hu");

    await page.getByTestId("lang-en").click();

    await expect(page.getByTestId("nav-home")).toHaveText("Home");
    await expect(page.getByTestId("nav-about")).toHaveText("About");
    await expect(page.getByTestId("nav-contact")).toHaveText("Contact");
    await expect(page.getByTestId("hero-eyebrow")).toHaveText(
      "Hello, my name is",
    );
    await expect(page.getByTestId("cookie-consent")).toContainText(
      "Cookie usage",
    );
    await expect(page.getByTestId("lang-en")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect.poll(() => storedLocale(page)).toBe("en");
    await expect.poll(() => page.evaluate(() => document.cookie)).toContain(
      "locale=en",
    );

    await page.reload();

    await expect(page.getByTestId("nav-home")).toHaveText("Home");
    await expect(page.getByTestId("hero-eyebrow")).toHaveText(
      "Hello, my name is",
    );
    await expect(page.getByTestId("lang-en")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("switches back to Hungarian and preserves it after reload", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByTestId("lang-en").click();
    await expect(page.getByTestId("nav-home")).toHaveText("Home");

    await page.getByTestId("lang-hu").click();

    await expect(page.getByTestId("nav-home")).toHaveText("Főoldal");
    await expect(page.getByTestId("nav-about")).toHaveText("Rólam");
    await expect(page.getByTestId("nav-contact")).toHaveText("Kapcsolat");
    await expect(page.getByTestId("hero-eyebrow")).toHaveText(
      "Üdvözlöm, a nevem",
    );
    await expect(page.getByTestId("lang-hu")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator("html")).toHaveAttribute("lang", "hu");
    await expect.poll(() => storedLocale(page)).toBe("hu");
    await expect.poll(() => page.evaluate(() => document.cookie)).toContain(
      "locale=hu",
    );

    await page.reload();

    await expect(page.getByTestId("nav-home")).toHaveText("Főoldal");
    await expect(page.getByTestId("hero-eyebrow")).toHaveText(
      "Üdvözlöm, a nevem",
    );
    await expect(page.locator("html")).toHaveAttribute("lang", "hu");
  });

  test("translates every page from the active dictionary", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByTestId("lang-en").click();
    await expect(page.getByTestId("nav-home")).toHaveText("Home");

    await page.getByTestId("nav-about").click();
    await expect(page.getByTestId("about-heading")).toHaveText("About me");

    await page.getByTestId("nav-contact").click();
    await expect(page.getByTestId("contact-heading")).toHaveText("Contact");
    await expect(page.getByTestId("contact-form")).toBeVisible();

    await page.getByTestId("footer-impresszum").click();
    await expect(page.getByTestId("impresszum-heading")).toHaveText(
      "Impresszum",
    );
    await expect(page.getByTestId("impresszum-name")).toContainText(
      "Túri Csaba",
    );

    await page.getByTestId("footer-privacy").click();
    await expect(page.getByTestId("privacy-heading")).toHaveText(
      "Privacy Policy",
    );
  });
});
