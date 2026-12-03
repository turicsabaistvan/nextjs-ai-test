import { expect, test } from "@playwright/test";

test.describe("main navigation", () => {
  test("navigates between the home, about, and contact pages", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByTestId("app-heading")).toBeVisible();

    await page.getByTestId("nav-about").click();
    await expect(page).toHaveURL(/\/rolam$/);
    await expect(page.getByTestId("about-heading")).toBeVisible();
    await expect(page.getByTestId("about-heading")).toHaveText("Rólam");

    await page.getByTestId("nav-contact").click();
    await expect(page).toHaveURL(/\/kapcsolat$/);
    await expect(page.getByTestId("contact-heading")).toBeVisible();
    await expect(page.getByTestId("contact-heading")).toHaveText("Kapcsolat");
    await expect(page.getByTestId("main-footer")).toBeVisible();

    await page.getByTestId("nav-home").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId("app-heading")).toBeVisible();
  });

  test("highlights the active navigation item", async ({ page }) => {
    await page.goto("/rolam");

    await expect(page.getByTestId("nav-about")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByTestId("nav-home")).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
