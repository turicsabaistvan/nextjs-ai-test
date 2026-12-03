import { expect, test } from "@playwright/test";

test.describe("footer", () => {
  test("is visible on the homepage with the copyright notice", async ({
    page,
  }) => {
    await page.goto("/");

    const footer = page.getByTestId("main-footer");
    await expect(footer).toBeVisible();
    await expect(page.getByTestId("footer-copyright")).toHaveText(
      "© 2026 Túri Csaba. Minden jog fenntartva.",
    );
    await expect(page.getByTestId("footer-home")).toHaveAttribute(
      "href",
      "/",
    );
    await expect(page.getByTestId("footer-about")).toHaveAttribute(
      "href",
      "/rolam",
    );
    await expect(page.getByTestId("footer-contact")).toHaveAttribute(
      "href",
      "/kapcsolat",
    );
  });

  test("navigates to the Impresszum page", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("footer-impresszum").click();

    await expect(page).toHaveURL(/\/impresszum$/);
    await expect(page.getByTestId("impresszum-heading")).toBeVisible();
    await expect(page.getByTestId("impresszum-heading")).toHaveText(
      "Impresszum",
    );
    await expect(page.getByTestId("impresszum-name")).toContainText(
      "Túri Csaba",
    );
    await expect(page.getByTestId("impresszum-email")).toContainText(
      "contact@turicsaba.hu",
    );
  });

  test("navigates to the privacy policy page", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("footer-privacy").click();

    await expect(page).toHaveURL(/\/adatvedelem$/);
    await expect(page.getByTestId("privacy-heading")).toBeVisible();
    await expect(page.getByTestId("privacy-heading")).toHaveText(
      "Adatkezelési tájékoztató",
    );
    await expect(page.getByTestId("main-footer")).toBeVisible();
  });
});
