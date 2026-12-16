import { test, expect } from "@playwright/test";
import { PDFDocument, StandardFonts } from "pdf-lib";

let fixture;

test.beforeAll(async () => {
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);
  document.addPage([612, 792]).drawText("Editable paragraph sample.", {
    x: 72,
    y: 720,
    size: 14,
    font
  });
  fixture = Buffer.from(await document.save());
});

async function openPdfEditor(page, availabilityResponse = {
  enabled: false,
  processorEnabled: false,
  editorEnabled: false
}) {
  await page.route("**/api/document-edit/availability", (route) =>
    route.fulfill({ json: availabilityResponse }));
  await page.goto("/");
  await page.locator('[data-open-tool="tab-pdf-tools"]').click();
  await page.locator('[data-pdf-tool="edit"]').click();
  await page.locator("#pdf-to-pdf-input").setInputFiles({
    name: "playwright-pdf-editor-fixture.pdf",
    mimeType: "application/pdf",
    buffer: fixture
  });
}

test("React tool launcher opens the existing PDF utilities workspace", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#react-tool-cards-root .all-tools-card")).toHaveCount(8);
  await page.locator('#react-tool-cards-root [data-open-tool="tab-pdf-tools"]').click();
  await expect(page.locator("#pdf-tools-panel")).toBeVisible();
});

test("Edit PDF opens the ONLYOFFICE reconstruction route without loading the fixed-width editor", async ({ page }) => {
  const requestedScripts = [];
  const requestedSessions = [];
  page.on("request", (request) => {
    if (/\/pdf-(?:preview|word)-editor\.js/.test(request.url())) requestedScripts.push(request.url());
    if (request.url().includes("/api/document-edit/sessions")) requestedSessions.push(request.url());
  });

  await openPdfEditor(page);

  await expect(page.locator("#pdf-preview-editor")).toBeVisible();
  await expect(page.locator("#pdf-word-source-canvas")).toBeVisible();
  await expect.poll(() => page.locator("#pdf-word-source-canvas").evaluate((canvas) => canvas.width))
    .toBeGreaterThan(0);
  await expect(page.locator("#pdf-word-status"))
    .toContainText("self-hosted ONLYOFFICE and document-processing services are not configured");
  await expect(page.locator("#pdf-word-start")).toBeDisabled();
  await expect(page.locator("#pdf-word-editor")).toBeHidden();
  await expect(page.locator("#pdf-preview-direct-mode")).toBeHidden();
  await expect(page.locator("#pdf-reflow-document-text")).toBeHidden();
  await expect(page.locator("#pdf-preview-edit-replacement")).toBeHidden();
  await expect.poll(() => requestedScripts.some((url) => url.includes("/pdf-word-editor.js?v=2"))).toBe(true);
  expect(requestedScripts.some((url) => url.includes("/pdf-preview-editor.js"))).toBe(false);
  expect(requestedSessions).toEqual([]);
  await expect(page.locator("#pdf-preview-editor")).not.toContainText("Replacement text is wider");
});

test("unavailable document API reports a blocking error and does not fall back", async ({ page }) => {
  await page.route("**/api/document-edit/availability", (route) =>
    route.fulfill({ status: 503, json: { message: "Private document API unavailable." } }));

  await page.goto("/");
  await page.locator('[data-open-tool="tab-pdf-tools"]').click();
  await page.locator('[data-pdf-tool="edit"]').click();
  await page.locator("#pdf-to-pdf-input").setInputFiles({
    name: "playwright-pdf-editor-fixture.pdf",
    mimeType: "application/pdf",
    buffer: fixture
  });

  await expect(page.locator("#pdf-word-status"))
    .toContainText("Private document API unavailable. This feature requires the self-hosted KAI API.");
  await expect(page.locator("#pdf-word-start")).toBeDisabled();
  await expect(page.locator("#pdf-preview-direct-mode")).toBeHidden();
  await expect(page.locator("#pdf-reflow-document-text")).toBeHidden();
});
