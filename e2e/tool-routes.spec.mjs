import { test, expect } from "@playwright/test";
import { toolPaths, pdfFeatures } from "../page-routes.mjs";

test("tool links, keyboard tabs and browser history preserve an open editor", async ({ page }) => {
  await page.goto("/");
  for (const [id, path] of Object.entries(toolPaths)) {
    await expect(page.locator('[data-open-tool="' + id + '"]')).toHaveAttribute("href", path);
  }
  await page.getByRole("link", { name: /Resume builder/ }).click();
  const name = page.locator("#resume-name");
  await name.fill("Routing fixture");
  await expect(page).toHaveURL(/\/tools\/resume$/);
  await page.getByRole("tab", { name: "Resume builder" }).press("ArrowLeft");
  await expect(page).toHaveURL(/\/tools\/json-compare$/);
  await expect(page.locator("#json-compare-panel")).toBeVisible();
  await page.goBack();
  await expect(name).toHaveValue("Routing fixture");
  await page.goForward();
  await expect(page.getByRole("tab", { selected: true })).toHaveAttribute("id", "tab-json-compare");
  await page.getByRole("link", { name: "All tools", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("#tool-home")).toBeVisible();
});

test("each PDF utility links to its own page and returns to the menu", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/tools/pdf");
  for (const feature of pdfFeatures) {
    const card = page.locator('[data-pdf-tool="' + feature + '"]');
    const title = await card.locator("strong").innerText();
    const path = toolPaths["tab-pdf-tools"] + "/" + feature;
    await expect(card).toHaveAttribute("href", path);
    await card.click();
    await expect(page).toHaveURL(url => url.pathname === path);
    await expect(page.locator("#pdf-feature-title")).toHaveText(title);
    await expect(page.locator('[data-pdf-workspace]:visible')).toHaveCount(1);
    await page.locator("#pdf-tools-back").click();
    await expect(card).toBeFocused();
  }
});

test("deep links load all nested assets and restore the selected PDF detail after a refresh", async ({ page }) => {
  const failedAssets = [];
  page.on("response", response => {
    const url = new URL(response.url());
    if (url.origin === new URL(page.url()).origin && response.status() >= 400 && !url.pathname.startsWith("/api/")) {
      failedAssets.push(url.pathname);
    }
  });
  await page.goto("/tools/pdf/summarize");
  await page.reload();
  await expect(page.getByRole("heading", { name: "AI summarizer", exact: true })).toBeVisible();
  await expect(page.locator("#pdf-advanced-summary-source")).toBeVisible();
  await expect(page).toHaveTitle("AI summarizer · KAI Studio");
  await page.locator("#pdf-tools-back").click();
  await page.goBack();
  await expect(page.locator("#pdf-advanced-summary-source")).toBeVisible();
  expect(failedAssets).toEqual([]);
});

test("legacy tool bookmarks and links between documents reach their intended pages", async ({ page }) => {
  await page.goto("/index.html?from=bookmark#tab-pdf");
  await expect(page).toHaveURL(/\/tools\/pdf-to-word\?from=bookmark$/);
  await expect(page.locator("#pdf-panel")).toBeVisible();
  await page.getByRole("link", { name: "Tool guide" }).click();
  await expect(page).toHaveURL(/\/guide$/);
  await page.getByRole("link", { name: "Privacy", exact: true }).click();
  await expect(page).toHaveURL(/\/policies#privacy$/);
  await page.getByRole("link", { name: "Open document tools" }).click();
  await expect(page.locator("#tool-home")).toBeVisible();
});
