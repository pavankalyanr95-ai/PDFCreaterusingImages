import { test, expect } from "@playwright/test";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

let fixture;

test.beforeAll(async () => {
  const document = await PDFDocument.create();
  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const first = document.addPage([612, 792]);
  first.drawText("Regular source line", { x: 72, y: 720, size: 14, font: regular });
  first.drawText("Bold source line", { x: 72, y: 680, size: 14, font: bold });
  first.drawText("Second page source", { x: 72, y: 720, size: 14, font: regular });
  const field = document.getForm().createTextField("reference-code");
  field.setText("Initial value");
  field.addToPage(first, { x: 72, y: 600, width: 220, height: 28, font: regular });
  document.addPage([612, 792]).drawText("Page two source line", {
    x: 72, y: 720, size: 14, font: regular
  });
  document.addPage([612, 792]);
  fixture = Buffer.from(await document.save());
});

async function openPdfEditor(page) {
  await page.goto("/");
  await page.locator('[data-open-tool="tab-pdf-tools"]').click();
  await page.locator('[data-pdf-tool="edit"]').click();
  await page.locator("#pdf-to-pdf-input").setInputFiles({
    name: "playwright-pdf-editor-fixture.pdf",
    mimeType: "application/pdf",
    buffer: fixture
  });
  await expect(page.locator("#pdf-preview-edit-info")).toContainText("3 pages");
  await expect(page.locator("#pdf-preview-text-list")).toContainText("Regular source line");
}

function textListLine(page, text) {
  return page.locator(".pdf-edit-text-list-item").filter({ hasText: text }).first();
}

async function readPdfText(buffer) {
  const document = await pdfjs.getDocument({
    data: new Uint8Array(buffer),
    disableWorker: true
  }).promise;
  try {
    const pages = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => item.str).join(" ").replaceAll("\0", ""));
    }
    return pages;
  } finally {
    await document.destroy();
  }
}

async function downloadEditedPdf(page) {
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#pdf-preview-edit-export").click();
  const download = await downloadEvent;
  const path = await download.path();
  expect(path).toBeTruthy();
  return Buffer.from(await (await import("node:fs/promises")).readFile(path));
}

test("page text list selection loads, highlights, searches, and clears the selected line", async ({ page }) => {
  await openPdfEditor(page);

  const regularLine = textListLine(page, "Regular source line");
  await regularLine.click();
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("Regular source line");
  await expect(page.locator("#pdf-preview-edit-replacement")).toBeFocused();
  await expect(regularLine).toHaveClass(/is-selected/);
  await expect(page.locator("#pdf-preview-edit-replace")).toBeDisabled();

  await page.locator("#pdf-preview-text-list-search").fill("bold source");
  await expect(page.locator(".pdf-edit-text-list-item:visible")).toHaveCount(1);
  await expect(page.locator(".pdf-edit-text-list-item:visible").first()).toContainText("Bold source line");

  await page.locator("#pdf-preview-edit-clear").click();
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("");
  await expect(page.locator("#pdf-preview-edit-clear")).toBeDisabled();
});

test("clicking a page line applies a replacement and preserves its bold source font", async ({ page }) => {
  await openPdfEditor(page);

  const boldTarget = page.locator('.pdf-edit-text-target[aria-label^="Select PDF text: Bold source line"]');
  await boldTarget.click();
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("Bold source line");
  await expect(page.locator('#pdf-preview-editor [data-font-bold]')).toBeChecked();

  await page.locator("#pdf-preview-edit-replacement").fill("Bold revised");
  await page.locator("#pdf-preview-edit-replace").click();
  await expect(page.locator(".pdf-edit-replacement")).toContainText("Bold revised");
  await expect(page.locator(".pdf-edit-replacement")).toHaveCSS("font-weight", "700");

  const output = await downloadEditedPdf(page);
  const pages = await readPdfText(output);
  expect(pages).toHaveLength(3);
  expect(pages[0]).toContain("Bold revised");
  expect(pages[0]).toContain("Bold source line");
});

test("inline edits persist when navigating between pages", async ({ page }) => {
  await openPdfEditor(page);
  await page.locator("#pdf-preview-edit-all").click();

  const regularTextId = await textListLine(page, "Regular source line").getAttribute("data-text-id");
  const inlineLine = page.locator(`.pdf-edit-inline-text[data-text-id="${regularTextId}"]`);
  await inlineLine.fill("Inline revised");
  await expect(inlineLine).toHaveClass(/is-edited/);

  await page.locator("#pdf-preview-edit-page").selectOption("2");
  await expect(page.locator(".pdf-edit-inline-text")).toContainText("Page two source line");
  await page.locator("#pdf-preview-edit-page").selectOption("1");
  await expect(page.locator(".pdf-edit-inline-text").filter({ hasText: "Inline revised" })).toBeVisible();

  const output = await downloadEditedPdf(page);
  const pages = await readPdfText(output);
  expect(pages[0]).toContain("Inline revised");
  expect(pages[0]).toContain("Regular source line");
  expect(pages[1]).toContain("Page two source line");
});

test("form edits and added text are included in the exported PDF", async ({ page }) => {
  await openPdfEditor(page);

  await page.getByLabel("reference-code").fill("Updated value");
  await page.locator("#pdf-preview-edit-text").fill("Added note");
  await page.locator("#pdf-preview-edit-add").click();
  await expect(page.locator(".pdf-edit-text-content")).toContainText("Added note");

  const output = await downloadEditedPdf(page);
  const pages = await readPdfText(output);
  expect(pages[0]).toContain("Added note");

  const exported = await PDFDocument.load(output);
  expect(exported.getPageCount()).toBe(3);
  expect(exported.getForm().getTextField("reference-code").getText()).toBe("Updated value");
});

test("blank pages report that no selectable text is available", async ({ page }) => {
  await openPdfEditor(page);
  await page.locator("#pdf-preview-edit-page").selectOption("3");

  await expect(page.locator("#pdf-preview-edit-status")).toContainText("No editable text was detected");
  await expect(page.locator("#pdf-preview-text-list")).toBeEmpty();
  await expect(page.locator("#pdf-preview-edit-replace")).toBeDisabled();
});

test("changing selected lines resets the previous font override", async ({ page }) => {
  await openPdfEditor(page);
  await textListLine(page, "Bold source line").click();
  await expect(page.locator('#pdf-preview-editor [data-font-bold]')).toBeChecked();

  await textListLine(page, "Regular source line").click();
  await expect(page.locator('#pdf-preview-editor [data-font-bold]')).not.toBeChecked();
});
