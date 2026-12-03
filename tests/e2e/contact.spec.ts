import { expect, test } from "@playwright/test";

test.describe("contact page", () => {
  test("shows the contact details", async ({ page }) => {
    await page.goto("/kapcsolat");

    await expect(page.getByTestId("contact-heading")).toBeVisible();
    await expect(page.getByTestId("contact-email")).toContainText(
      "contact@turicsaba.hu",
    );
    await expect(page.getByTestId("contact-phone")).toContainText(
      "+36 20 433 71 95",
    );
    await expect(page.getByTestId("contact-cv")).toContainText(
      "cv.turicsaba.hu",
    );
  });

  test("validates the form before submitting", async ({ page }) => {
    await page.goto("/kapcsolat");

    await page.getByTestId("contact-submit").click();

    await expect(page.getByText("A név megadása kötelező.")).toBeVisible();
    await expect(
      page.getByText("Az e-mail cím megadása kötelező."),
    ).toBeVisible();
    await expect(page.getByText("Az üzenet megadása kötelező.")).toBeVisible();
    await expect(page.getByTestId("contact-success")).toHaveCount(0);
  });

  test("submits the form and displays a success confirmation", async ({
    page,
  }) => {
    await page.goto("/kapcsolat");

    await page.getByTestId("contact-input-name").fill("Teszt Elek");
    await page
      .getByTestId("contact-input-email")
      .fill("teszt.elek@example.com");
    await page
      .getByTestId("contact-input-message")
      .fill("Szia Csaba! Érdekel a teszt automatizálási lehetőség.");

    await page.getByTestId("contact-submit").click();

    const success = page.getByTestId("contact-success");
    await expect(success).toBeVisible();
    await expect(success).toContainText("Köszönöm az üzenetet");
  });

  test("rejects an invalid e-mail address on the client", async ({ page }) => {
    await page.goto("/kapcsolat");

    await page.getByTestId("contact-input-name").fill("Teszt Elek");
    await page.getByTestId("contact-input-email").fill("invalid-email");
    await page.getByTestId("contact-input-message").fill("Szia!");

    await page.getByTestId("contact-submit").click();

    await expect(page.getByText("Érvényes e-mail címet adj meg.")).toBeVisible();
    await expect(page.getByTestId("contact-success")).toHaveCount(0);
  });
});
