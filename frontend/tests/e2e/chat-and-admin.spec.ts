import { test, expect } from "@playwright/test";

test("home page links to chat and admin", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Restaurant AI Platform")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open customer chat" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open admin dashboard" })).toBeVisible();
});
