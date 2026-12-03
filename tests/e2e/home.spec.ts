import { expect, test } from "@playwright/test";

test.describe("homepage", () => {
  test("renders the app heading and status overview", async ({ page }) => {
    await page.goto("/");

    const heading = page.getByTestId("app-heading");
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText("Next.js Full-Stack Starter");
    await expect(page.getByTestId("db-status")).toBeVisible();

    await expect(
      page.getByRole("heading", { name: "Status overview" }),
    ).toBeVisible();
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
