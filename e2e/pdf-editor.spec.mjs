import { test, expect } from "@playwright/test";
import { degrees, PDFDict, PDFDocument, PDFName, StandardFonts, rgb } from "pdf-lib";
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

async function openPdfEditor(page, buffer = fixture) {
  await page.goto("/");
  await page.locator('[data-open-tool="tab-pdf-tools"]').click();
  await page.locator('[data-pdf-tool="edit"]').click();
  await page.locator("#pdf-to-pdf-input").setInputFiles({
    name: "playwright-pdf-editor-fixture.pdf",
    mimeType: "application/pdf",
    buffer
  });
  await expect(page.locator(".pdf-edit-text-list-item").first()).toBeVisible();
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
  await expect(regularLine).not.toHaveClass(/is-selected/);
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
  const exported = await PDFDocument.load(output);
  const fontResources = exported.getPage(0).node.Resources().lookup(PDFName.of("Font"), PDFDict);
  const boldFontCount = fontResources.entries().filter(([, reference]) =>
    exported.context.lookup(reference).get(PDFName.of("BaseFont"))?.toString() === "/Helvetica-Bold").length;
  expect(boldFontCount).toBeGreaterThanOrEqual(2);
});

test("single-line replacements persist when navigating between pages", async ({ page }) => {
  await openPdfEditor(page);
  await textListLine(page, "Regular source line").click();
  const longerLine = "Now writing a longer sentence";
  await page.locator("#pdf-preview-edit-replacement").fill(longerLine);
  await page.locator("#pdf-preview-edit-replace").click();
  await expect(page.locator(".pdf-edit-replacement")).toContainText(longerLine);

  await page.locator("#pdf-preview-edit-page").selectOption("2");
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("Click text on the page to select it for replacement");
  await page.locator("#pdf-preview-edit-page").selectOption("1");
  await expect(page.locator(".pdf-edit-replacement")).toContainText(longerLine);

  const output = await downloadEditedPdf(page);
  const pages = await readPdfText(output);
  expect(pages[0]).toContain(longerLine);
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

test("a replacement with characters outside the embedded subset survives download", async ({ page }) => {
  await page.setContent('<p style="font-family:Arial">Original line</p>');
  await openPdfEditor(page, await page.pdf());
  await textListLine(page, "Original line").click();
  await page.locator("#pdf-preview-edit-replacement").fill("New value");
  await page.locator("#pdf-preview-edit-replace").click();
  const pages = await readPdfText(await downloadEditedPdf(page));
  expect(pages[0]).toContain("New value");
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("standard PDF font");

  await page.locator("#pdf-preview-edit-replacement").fill("Snow ☃");
  await page.locator("#pdf-preview-edit-replace").click();
  await page.locator("#pdf-preview-edit-export").click();
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("Choose a font containing all replacement characters");
});

test("restoring the original text removes an applied replacement", async ({ page }) => {
  await openPdfEditor(page);
  await textListLine(page, "Regular source line").click();
  const replacement = page.locator("#pdf-preview-edit-replacement");
  const apply = page.locator("#pdf-preview-edit-replace");
  await replacement.fill("Revised line");
  await apply.click();
  await expect(page.locator(".pdf-edit-replacement")).toHaveText("Revised line");
  await replacement.fill("Regular source line");
  await apply.click();
  await expect(page.locator(".pdf-edit-replacement")).toHaveCount(0);
  await expect(page.locator("#pdf-preview-edit-export")).toBeDisabled();
  await expect(apply).toBeDisabled();
});

test("the line list only offers horizontal text on the current page", async ({ page }) => {
  const document = await PDFDocument.create();
  const first = document.addPage();
  first.drawText("Horizontal text", { x: 60, y: 700 });
  first.drawText("Tilted text", { x: 60, y: 300, rotate: degrees(30) });
  const second = document.addPage();
  second.drawText("Rotated page text", { x: 60, y: 700 });
  second.setRotation(degrees(90));
  await openPdfEditor(page, Buffer.from(await document.save()));
  await expect(page.locator(".pdf-edit-text-list-item")).toHaveCount(1);
  await textListLine(page, "Horizontal text").click();

  await page.locator("#pdf-preview-edit-page").selectOption("2");
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("No editable text was detected");
  await expect(page.locator("#pdf-preview-text-list")).toBeEmpty();
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("");
  await expect(page.locator("#pdf-preview-edit-clear")).toBeDisabled();
});

test("choosing an unreadable PDF clears the previous document's lines", async ({ page }) => {
  await openPdfEditor(page);
  await textListLine(page, "Regular source line").click();
  await page.locator("#pdf-to-pdf-input").setInputFiles({
    name: "unreadable.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("Unreadable test document")
  });
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("Could not open this PDF");
  await expect(page.locator("#pdf-preview-text-list")).toBeEmpty();
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("");
  await expect(page.locator("#pdf-preview-edit-replace")).toBeDisabled();
});
