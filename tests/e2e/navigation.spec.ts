import { expect, test } from "@playwright/test";

test.describe("main navigation", () => {
  test("navigates between the home, about, and contact pages", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByTestId("main-nav")).toBeVisible();
    await expect(page.getByTestId("app-heading")).toBeVisible();

    await page.getByTestId("nav-about").click();
    await expect(page).toHaveURL(/\/rolam$/);
    await expect(page.getByTestId("about-heading")).toBeVisible();
    await expect(page.getByTestId("about-heading")).toHaveText("Rólam");
    await expect(page.getByTestId("nav-about")).toHaveAttribute(
      "aria-current",
      "page",
    );

    await page.getByTestId("nav-contact").click();
    await expect(page).toHaveURL(/\/kapcsolat$/);
    await expect(page.getByTestId("contact-heading")).toBeVisible();
    await expect(page.getByTestId("contact-heading")).toHaveText("Kapcsolat");
    await expect(page.getByTestId("nav-contact")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByTestId("main-footer")).toBeVisible();

    await page.getByTestId("nav-home").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId("app-heading")).toBeVisible();
    await expect(page.getByTestId("nav-home")).toHaveAttribute(
      "aria-current",
      "page",
    );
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

test.describe("mobile navigation", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("toggles the mobile menu open and closed", async ({ page }) => {
    await page.goto("/");

    const toggle = page.getByTestId("nav-toggle");
    const mobileMenu = page.getByTestId("nav-mobile-menu");

    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(mobileMenu).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(mobileMenu).toBeVisible();

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(mobileMenu).toBeHidden();
  });

  test("navigates from the mobile menu and closes it", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("nav-toggle").click();
    await expect(page.getByTestId("nav-mobile-menu")).toBeVisible();

    await page.getByTestId("mobile-nav-about").click();

    await expect(page).toHaveURL(/\/rolam$/);
    await expect(page.getByTestId("about-heading")).toHaveText("Rólam");
    await expect(page.getByTestId("nav-mobile-menu")).toBeHidden();
    await expect(page.getByTestId("mobile-nav-about")).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
