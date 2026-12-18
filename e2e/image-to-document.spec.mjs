import { test, expect } from "@playwright/test";

async function acceptPendingCropReview(page) {
  const dialog = page.locator("#image-crop-dialog");
  await expect.poll(async () => (
    await dialog.evaluate((element) => element.open)
    || await page.locator("#create-button").isEnabled()
  )).toBe(true);
  if (await dialog.evaluate((element) => element.open)) {
    await page.locator("#image-crop-keep-original").click();
  }
}

async function useImageWorkspace(page) {
  await page.route("**/ocr.js*", (route) => route.fulfill({
    contentType: "text/javascript",
    body: "window.KaiOcr = { prepare: async () => {}, recognize: async () => ({ data: { lines: [] } }) };"
  }));
  await page.goto("/tools/image-to-document");
  await page.locator("#image-input").setInputFiles({
    name: "page.png",
    mimeType: "image/png",
    buffer: await import("node:fs/promises").then(({ readFile }) => readFile(new URL("../icons/kai-192.png", import.meta.url)))
  });
  await acceptPendingCropReview(page);
}

test("legacy image route redirects and OCR text can be reviewed before downloading", async ({ page }) => {
  await page.route("**/ocr.js*", (route) => route.fulfill({
    contentType: "text/javascript",
    body: `window.KaiOcr = {
      prepare: async () => {},
      recognize: async () => ({ data: { lines: [
        { text: "Complete page OCR text", confidence: 43, bbox: { x0: 12, y0: 16, x1: 160, y1: 38 } },
        { text: "Second paragraph stays included", confidence: 95, bbox: { x0: 15, y0: 54, x1: 190, y1: 78 } }
      ] } })
    };`
  }));
  const downloads = [];
  page.on("download", (download) => downloads.push(download));

  await page.goto("/tools/images-to-pdf");
  await expect(page).toHaveURL(/\/tools\/image-to-document$/);
  await expect(page.getByRole("heading", { name: "Image to Document" })).toBeVisible();
  await page.locator("#image-input").setInputFiles({
    name: "page.png",
    mimeType: "image/png",
    buffer: await import("node:fs/promises").then(({ readFile }) => readFile(new URL("../icons/kai-192.png", import.meta.url)))
  });
  await acceptPendingCropReview(page);
  await expect(page.locator(".image-metadata")).toContainText("px");
  await expect(page.locator("#image-ocr-word-button")).toBeEnabled();
  await page.locator("#image-ocr-word-button").click();

  await expect(page.locator("#image-ocr-preview-wrap")).toBeVisible();
  await expect(page.locator("#image-ocr-editor")).toContainText("Complete page OCR text");
  await expect(page.locator("#image-ocr-editor")).toContainText("Second paragraph stays included");
  await expect(page.locator(".image-ocr-low-confidence")).toHaveCount(1);
  await expect(page.locator("#image-ocr-download")).toBeDisabled();
  expect(downloads).toHaveLength(0);

  await page.locator("#image-ocr-editor").locator("p").first().evaluate((paragraph) => {
    paragraph.textContent = "Manually corrected OCR";
    paragraph.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(page.locator("#image-ocr-editor")).toContainText("Manually corrected OCR");
  await expect(page.locator("#image-ocr-final-preview")).toBeHidden();

  await page.locator("#image-ocr-generate").click();
  await expect(page.locator("#image-ocr-download")).toBeEnabled({ timeout: 45_000 });
  await expect(page.locator("#image-ocr-final-preview")).toContainText("Manually corrected OCR");
  await expect(page.locator("#image-ocr-final-preview")).toContainText("Second paragraph stays included");
  let downloadPromise = page.waitForEvent("download");
  await page.locator("#image-ocr-download").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("kai-images-ocr.docx");

  await page.locator("#image-ocr-output-type").selectOption("markdown");
  await expect(page.locator("#image-ocr-final-preview")).toBeHidden();
  await expect(page.locator("#image-ocr-download")).toBeDisabled();
  await page.locator("#image-ocr-generate").click();
  await expect(page.locator("#image-ocr-final-preview pre")).toContainText("Manually corrected OCR");
  downloadPromise = page.waitForEvent("download");
  await page.locator("#image-ocr-download").click();
  expect((await downloadPromise).suggestedFilename()).toBe("kai-images-ocr.md");
});

test("image PDF and image Word previews are generated before their downloads", async ({ page }) => {
  const downloads = [];
  page.on("download", (download) => downloads.push(download));
  await useImageWorkspace(page);
  await expect(page.locator("#create-button")).toBeEnabled();
  await page.locator("#create-button").click();
  await expect(page.locator("#image-artifact-preview canvas")).toHaveCount(1, { timeout: 45_000 });
  await expect(page.locator("#image-artifact-download")).toBeEnabled();
  expect(downloads).toHaveLength(0);
  let downloadPromise = page.waitForEvent("download");
  await page.locator("#image-artifact-download").click();
  expect((await downloadPromise).suggestedFilename()).toBe("kai-images.pdf");

  await page.locator("#image-word-button").click();
  await expect(page.locator("#image-artifact-preview img")).toBeVisible({ timeout: 45_000 });
  await expect(page.locator("#image-artifact-download")).toBeEnabled();
  downloadPromise = page.waitForEvent("download");
  await page.locator("#image-artifact-download").click();
  expect((await downloadPromise).suggestedFilename()).toBe("kai-images.docx");
  expect(downloads).toHaveLength(2);
});

test("OCR retries low-contrast images and accepts recognized text without line boxes", async ({ page }) => {
  await page.route("**/ocr.js*", (route) => route.fulfill({
    contentType: "text/javascript",
    body: `window.KaiOcr = {
      prepare: async () => {},
      recognize: async () => {
        window.recognitionCount = (window.recognitionCount || 0) + 1;
        return window.recognitionCount === 1
          ? { data: { lines: [], text: "" } }
          : { data: { lines: [], text: "Recovered text without line coordinates" } };
      }
    };`
  }));
  await page.goto("/tools/image-to-document");
  await page.locator("#image-input").setInputFiles({
    name: "low-contrast.png",
    mimeType: "image/png",
    buffer: await import("node:fs/promises").then(({ readFile }) => readFile(new URL("../icons/kai-192.png", import.meta.url)))
  });
  await acceptPendingCropReview(page);
  await page.locator("#image-ocr-word-button").click();

  await expect(page.locator("#image-ocr-editor"))
    .toContainText("Recovered text without line coordinates");
  expect(await page.evaluate(() => window.recognitionCount)).toBeGreaterThanOrEqual(2);
});

test("cropped OCR indentation appears in the editable preview and generated Word preview", async ({ page }) => {
  await page.route("**/ocr.js*", (route) => route.fulfill({
    contentType: "text/javascript",
    body: `window.KaiOcr = {
      prepare: async () => {},
      recognize: async () => ({ data: { lines: [
        { text: "Indented paragraph", confidence: 96, bbox: { x0: 82, y0: 55, x1: 175, y1: 72 } }
      ] } })
    };`
  }));
  await page.goto("/tools/image-to-document");
  await page.locator("#image-input").setInputFiles({
    name: "indented-page.png",
    mimeType: "image/png",
    buffer: await import("node:fs/promises").then(({ readFile }) => readFile(new URL("../icons/kai-192.png", import.meta.url)))
  });
  await acceptPendingCropReview(page);
  await page.locator("#image-ocr-word-button").click();

  const paragraph = page.locator("#image-ocr-editor .document-page p");
  await expect(paragraph).toContainText("Indented paragraph");
  await expect.poll(() => paragraph.evaluate((element) => Number.parseFloat(element.style.marginLeft)))
    .toBeGreaterThan(0);

  await page.locator("#image-ocr-generate").click();
  await expect(page.locator("#image-ocr-final-preview p")).toContainText("Indented paragraph");
  await expect.poll(() => page.locator("#image-ocr-final-preview p")
    .evaluate((element) => Number.parseFloat(element.style.marginLeft || "0")))
    .toBeGreaterThan(0);
});
