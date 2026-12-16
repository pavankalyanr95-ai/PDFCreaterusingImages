import { test, expect } from "@playwright/test";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

let fixture;
let complexFixture;

test.beforeAll(async () => {
  const document = await PDFDocument.create();
  const regular = await document.embedFont(StandardFonts.Helvetica);
  const page = document.addPage([612, 792]);
  page.drawText("Small", { x: 72, y: 720, size: 12, font: regular });
  page.drawText("Date: 15/12/2026. Amount: 12500.", { x: 72, y: 680, size: 12, font: regular });
  page.drawText("Indented source paragraph continues on the next line.", { x: 96, y: 640, size: 12, font: regular });
  page.drawText("with preserved continuation indentation.", { x: 96, y: 624, size: 12, font: regular });
  document.addPage([612, 792]).drawText("Unaffected second page text.", { x: 72, y: 720, size: 12, font: regular });
  fixture = Buffer.from(await document.save());

  const complex = await PDFDocument.create();
  const sans = await complex.embedFont(StandardFonts.Helvetica);
  const bold = await complex.embedFont(StandardFonts.HelveticaBold);
  const serif = await complex.embedFont(StandardFonts.TimesRoman);
  const logo = await complex.embedPng(Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=",
    "base64"
  ));
  for (let pageNumber = 1; pageNumber <= 5; pageNumber += 1) {
    const page = complex.addPage([595.28, 841.89]);
    page.drawImage(logo, { x: 42, y: 785, width: 24, height: 24 });
    page.drawText("KAI Studio · Synthetic Letterhead", { x: 76, y: 794, size: 12, font: bold });
    page.drawText(`Page ${pageNumber} · Repeated footer`, { x: 42, y: 24, size: 9, font: serif });
    page.drawText(`${pageNumber}. Numbered clause and continued employment terms.`, {
      x: 54, y: 730, size: 12, font: sans
    });
    page.drawText(`${pageNumber}.1 Nested clause uses a serif face.`, {
      x: 78, y: 710, size: 11, font: serif
    });
    page.drawText("Bold heading for continued paragraph", { x: 54, y: 670, size: 14, font: bold });
    page.drawText("This paragraph continues with a hanging indent across lines.", {
      x: 54, y: 646, size: 12, font: sans
    });
    page.drawText("Continuation line remains indented and should reflow as prose.", {
      x: 80, y: 630, size: 12, font: sans
    });
    page.drawRectangle({
      x: 400, y: 650, width: 120, height: 80,
      borderColor: rgb(0.2, 0.3, 0.6),
      borderWidth: 2,
      color: rgb(0.9, 0.92, 1)
    });
    page.drawLine({
      start: { x: 400, y: 650 },
      end: { x: 520, y: 730 },
      thickness: 1
    });
  }
  complexFixture = Buffer.from(await complex.save());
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
  await expect(page.locator("#structured-pdf-editor .ProseMirror")).toBeVisible();
  await expect(page.locator('[data-document-mode="edit"]')).toHaveAttribute("aria-pressed", "true");
}

async function readPdf(buffer) {
  const document = await pdfjs.getDocument({ data: new Uint8Array(buffer), disableWorker: true }).promise;
  try {
    const pages = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => item.str).join(" ").replaceAll("\0", ""));
    }
    return pages.map((text) => text.replace(/\s+/gu, " ").trim());
  } finally {
    await document.destroy();
  }
}

async function inspectPdf(buffer) {
  const document = await pdfjs.getDocument({ data: new Uint8Array(buffer), disableWorker: true }).promise;
  try {
    const pages = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(content.items.filter((item) => typeof item.str === "string" && item.str.trim()).map((item) => ({
        text: item.str,
        x: item.transform[4],
        y: item.transform[5],
        size: Math.hypot(item.transform[0], item.transform[1]),
        width: item.width
      })));
    }
    return pages;
  } finally {
    await document.destroy();
  }
}

async function exportAndDownloadPdf(page) {
  await page.locator("#structured-pdf-export-pdf").click();
  await expect(page.locator("#structured-pdf-download-pdf")).toBeVisible();
  await expect(page.locator('[data-document-mode="preview"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-document-panel="preview"]')).not.toHaveAttribute("hidden", "");
  await expect(page.locator("#structured-pdf-final-preview canvas").first()).toBeVisible();
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#structured-pdf-download-pdf").click();
  const download = await downloadEvent;
  const path = await download.path();
  expect(path).toBeTruthy();
  return Buffer.from(await (await import("node:fs/promises")).readFile(path));
}

test("Edit PDF reconstructs in the browser without document-service requests", async ({ page }) => {
  const serviceRequests = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/document-edit/")) serviceRequests.push(request.url());
  });
  await openPdfEditor(page);
  await expect(page.locator("#structured-pdf-warnings")).toContainText("font");
  await page.locator('[data-document-mode="original"]').click();
  await expect(page.locator("#structured-pdf-original canvas")).toHaveCount(2);
  await page.locator('[data-document-mode="edit"]').click();
  expect(serviceRequests).toEqual([]);
});

test("five-page synthetic letterhead reports unsupported graphics and keeps the editor available", async ({ page }) => {
  await openPdfEditor(page, complexFixture);
  await expect(page.locator("#structured-pdf-original canvas")).toHaveCount(5);
  await expect(page.locator("#structured-pdf-warnings")).toContainText("image painting operation");
  await expect(page.locator("#structured-pdf-warnings")).toContainText("vector drawing operation");
  await expect(page.locator("#structured-pdf-warnings")).toContainText("font");
  await expect(page.locator("#structured-pdf-editor .ProseMirror p")
    .filter({ hasText: "Nested clause uses a serif face" }).first())
    .toContainText("Nested clause uses a serif face");
});

test("editing short text into a 50-character sentence preserves dates and numbers", async ({ page }) => {
  await openPdfEditor(page);
  const firstParagraph = page.locator("#structured-pdf-editor .ProseMirror p").first();
  const replacement = "A considerably longer sentence with over fifty characters.".slice(0, 50);
  expect(replacement).toHaveLength(50);
  await firstParagraph.fill(replacement);
  const pdf = await exportAndDownloadPdf(page);
  const pages = await readPdf(pdf);
  expect(pages.join(" ")).toContain(replacement);
  expect(pages.join(" ")).toContain("15/12/2026");
  expect(pages.join(" ")).toContain("12500");
  expect(pages.join(" ")).toContain("Unaffected second page text");
});

test("200- and 1,000-character paragraphs wrap, paginate and download as a valid PDF", async ({ page }) => {
  await openPdfEditor(page);
  const paragraph = page.locator("#structured-pdf-editor .ProseMirror p").first();
  const twoHundred = "Two hundred character paragraph wraps across lines. ".repeat(4).slice(0, 200);
  await paragraph.fill(twoHundred);
  let pdf = await exportAndDownloadPdf(page);
  let pages = await readPdf(pdf);
  expect(pages.join(" ")).toContain(twoHundred.slice(0, 40));

  await page.locator('[data-document-mode="edit"]').click();
  const thousand = "One thousand character paragraph reflows and preserves every word. ".repeat(20).slice(0, 1000);
  await paragraph.fill(thousand);
  pdf = await exportAndDownloadPdf(page);
  pages = await readPdf(pdf);
  expect(pages.length).toBeGreaterThanOrEqual(1);
  expect(pages.join(" ")).toContain(thousand.slice(0, 60));
  expect(pages.join(" ")).toContain(thousand.slice(-40));
  expect(pages.join(" ")).toContain("Unaffected second page text");

  await page.locator('[data-document-mode="edit"]').click();
  const expansion = "Additional content creates new pages without losing surrounding text. ".repeat(180);
  await paragraph.fill(expansion);
  pdf = await exportAndDownloadPdf(page);
  const layout = await inspectPdf(pdf);
  expect(layout.length).toBeGreaterThan(2);
  const allText = layout.flat().map((item) => item.text).join(" ");
  expect(allText).toContain(expansion.slice(-50));
  expect(allText).toContain("Unaffected second page text");
  expect(layout.flat().some((item) => Math.abs(item.size - 12) < 0.1)).toBe(true);
  const indented = layout.flat().find((item) => item.text.includes("Indented"));
  expect(indented).toBeTruthy();
  expect(indented.x).toBeGreaterThan(72);
  for (const pdfPage of layout) {
    const rows = new Map();
    for (const item of pdfPage) {
      const row = rows.get(Math.round(item.y)) ?? [];
      row.push(item);
      rows.set(Math.round(item.y), row);
    }
    for (const row of rows.values()) {
      row.sort((left, right) => left.x - right.x);
      for (let index = 1; index < row.length; index += 1) {
        expect(row[index].x).toBeGreaterThanOrEqual(row[index - 1].x + row[index - 1].width - 1);
      }
    }
  }
});

test("deleting content removes it, DOCX exports, and the final PDF preview opens", async ({ page }) => {
  await openPdfEditor(page);
  const paragraphs = page.locator("#structured-pdf-editor .ProseMirror p");
  await paragraphs.first().fill("");
  await paragraphs.nth(1).fill("Updated date: 16/12/2026. Updated amount: 98765.");
  const exportedPdf = await exportAndDownloadPdf(page);
  await expect(page.locator("#structured-pdf-final-preview canvas").first()).toBeVisible();
  const finalPdf = await readPdf(exportedPdf);
  expect(finalPdf.join(" ")).not.toContain("Small date");
  expect(finalPdf.join(" ")).toContain("Updated amount: 98765.");

  const docxDownload = page.waitForEvent("download");
  await page.locator("#structured-pdf-export-docx").click();
  await expect(page.locator("#structured-pdf-download-docx")).toBeVisible();
  await page.locator("#structured-pdf-download-docx").click();
  const docx = await docxDownload;
  expect(docx.suggestedFilename()).toMatch(/\.docx$/);
  const docxPath = await docx.path();
  expect(docxPath).toBeTruthy();
  const docxBytes = await (await import("node:fs/promises")).readFile(docxPath);
  expect(docxBytes.subarray(0, 2).toString()).toBe("PK");
});

test("paper-size and target-size settings apply to the generated PDF and invalidate stale previews", async ({ page }) => {
  await openPdfEditor(page);
  await page.locator("#structured-pdf-paper-size").selectOption("A5");
  await page.locator("#structured-pdf-target-preset").selectOption("1048576");
  let output = await exportAndDownloadPdf(page);
  let parsed = await pdfjs.getDocument({ data: new Uint8Array(output), disableWorker: true }).promise;
  const a5 = await parsed.getPage(1);
  expect(a5.getViewport({ scale: 1 }).width).toBeCloseTo(419.53, 0);
  await parsed.destroy();
  await expect(page.locator("#structured-pdf-file-info")).toContainText("Requested maximum 1.0 MB");

  await page.locator('[data-document-mode="edit"]').click();
  await page.locator("#structured-pdf-target-preset").selectOption("custom");
  await expect(page.locator("#structured-pdf-target-size")).toBeVisible();
  await page.locator("#structured-pdf-target-unit").selectOption("KB");
  await page.locator("#structured-pdf-target-size").fill("1");
  await page.locator("#structured-pdf-export-pdf").click();
  await expect(page.locator("#structured-pdf-download-pdf")).toBeVisible();
  await expect(page.locator("#structured-pdf-file-info")).toContainText("not achievable without content/quality loss");
  await expect(page.locator("#structured-pdf-file-info")).toContainText("No lossy optimization was applied");
});
