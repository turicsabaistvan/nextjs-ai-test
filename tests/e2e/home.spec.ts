import { expect, test } from "@playwright/test";

test.describe("homepage", () => {
  test("renders the hero, navigation, and expertise sections", async ({
    page,
  }) => {
    await page.goto("/");

    const heading = page.getByTestId("app-heading");
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText("Túri Csaba");

    await expect(page.getByTestId("main-nav")).toBeVisible();
    await expect(page.getByTestId("main-footer")).toContainText(
      "© 2026 Túri Csaba",
    );

    await expect(page.getByTestId("expertise-test-automation")).toBeVisible();
    await expect(page.getByTestId("expertise-devops")).toBeVisible();
    await expect(page.getByTestId("expertise-ai")).toBeVisible();
    await expect(page.getByTestId("health-link")).toBeVisible();
  });

  test("serves a healthy API response", async ({ request }) => {
    const response = await request.get("/api/health");

    expect(response.status()).toBe(200);

    const body = (await response.json()) as {
      status: string;
      timestamp: string;
    };

    expect(body.status).toBe("ok");
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
  });
});
