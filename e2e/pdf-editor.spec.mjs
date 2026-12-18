import { test, expect } from "@playwright/test";
import { degrees, PDFDict, PDFDocument, PDFName, StandardFonts, rgb } from "pdf-lib";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { inflateRawSync } from "node:zlib";

let fixture;
let complexFixture;

test.beforeAll(async () => {
  const document = await PDFDocument.create();
  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const italic = await document.embedFont(StandardFonts.HelveticaOblique);
  const first = document.addPage([612, 792]);
  first.drawText("Regular source line", { x: 72, y: 720, size: 14, font: regular });
  first.drawText("Bold source line", { x: 72, y: 680, size: 14, font: bold });
  first.drawText("Italic source line", { x: 72, y: 640, size: 14, font: italic });
  first.drawText("Second page source", { x: 72, y: 600, size: 14, font: regular });
  const field = document.getForm().createTextField("reference-code");
  field.setText("Initial value");
  field.addToPage(first, { x: 72, y: 600, width: 220, height: 28, font: regular });
  document.addPage([612, 792]).drawText("Page two source line", {
    x: 72, y: 720, size: 14, font: regular
  });
  document.addPage([612, 792]);
  fixture = Buffer.from(await document.save());

  const complex = await PDFDocument.create();
  const complexSansFont = await complex.embedFont(StandardFonts.Helvetica);
  const complexBoldFont = await complex.embedFont(StandardFonts.HelveticaBold);
  const complexSerifFont = await complex.embedFont(StandardFonts.TimesRoman);
  const logo = await complex.embedPng(Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=",
    "base64"
  ));
  for (let pageNumber = 1; pageNumber <= 5; pageNumber += 1) {
    const page = complex.addPage([595.28, 841.89]);
    page.drawImage(logo, { x: 42, y: 785, width: 24, height: 24 });
    page.drawText("KAI Studio · Synthetic Letterhead", { x: 76, y: 794, size: 12, font: complexBoldFont });
    page.drawText(`Page ${pageNumber} · Repeated footer`, { x: 42, y: 24, size: 9, font: complexSerifFont });
    page.drawText(`${pageNumber}. Numbered clause and continued employment terms.`, {
      x: 54, y: 730, size: 12, font: complexSansFont
    });
    page.drawText(`${pageNumber}.1 Nested clause uses a serif face.`, {
      x: 78, y: 710, size: 11, font: complexSerifFont
    });
    page.drawText("Bold heading for continued paragraph", { x: 54, y: 670, size: 14, font: complexBoldFont });
    page.drawText("This paragraph continues with a hanging indent across lines.", {
      x: 54, y: 646, size: 12, font: complexSansFont
    });
    page.drawText("Continuation line remains indented and should reflow as prose.", {
      x: 80, y: 630, size: 12, font: complexSansFont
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
  await expect(page.locator(".pdf-edit-text-target").first()).toBeVisible();
  await expect(page.locator("#pdf-preview-editor .kai-font-manager-details")).toHaveAttribute("open", "");
}

async function openPdfEditorInDirectMode(page, buffer = fixture) {
  await openPdfEditor(page, buffer);
  const modeButton = page.locator('button[data-document-mode="edit"]');
  await modeButton.click();
  await expect(modeButton).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#structured-pdf-inline-edit #pdf-preview-edit-replacement")).toBeVisible();
  await expect.poll(() =>
    page.locator('#pdf-preview-editor [data-font-family] option').count()
  ).toBeGreaterThanOrEqual(1961);
}

function pdfTextTarget(page, text) {
  return page.locator(`.pdf-edit-text-target[aria-label="Select PDF text: ${text}"]`).first();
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

function readDocxDocumentXml(buffer) {
  const end = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0) throw new Error("DOCX ZIP directory was not found.");
  let offset = buffer.readUInt32LE(end + 16);
  const entries = buffer.readUInt16LE(end + 10);
  for (let index = 0; index < entries; index += 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) throw new Error("DOCX ZIP entry is invalid.");
    const method = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const name = buffer.toString("utf8", offset + 46, offset + 46 + nameLength);
    const localOffset = buffer.readUInt32LE(offset + 42);
    if (name === "word/document.xml") {
      const localNameLength = buffer.readUInt16LE(localOffset + 26);
      const localExtraLength = buffer.readUInt16LE(localOffset + 28);
      const start = localOffset + 30 + localNameLength + localExtraLength;
      const compressed = buffer.subarray(start, start + compressedSize);
      return (method === 0 ? compressed : inflateRawSync(compressed)).toString("utf8");
    }
    offset += 46 + nameLength + extraLength + commentLength;
  }
  throw new Error("DOCX is missing word/document.xml.");
}

test("self-hosted Word-like mode stays disabled when its private API is unavailable", async ({ page }) => {
  await openPdfEditor(page);
  await page.locator("#pdf-editor-word-mode").click();
  await expect(page.locator("#pdf-preview-word-mode")).toBeVisible();
  await expect(page.locator("#pdf-editor-word-mode")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#pdf-word-start")).toBeDisabled();
  await expect(page.locator("#pdf-word-status")).toContainText("Optional self-hosted document services are unavailable");
  await expect(page.locator("#pdf-word-status")).toContainText("Browser-based structured editing and exports remain available");
});

test("structured editing reflows long text and downloads the validated PDF and DOCX artifacts", async ({ page }) => {
  const documentServiceRequests = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/document-edit/")) documentServiceRequests.push(request.url());
  });
  await openPdfEditor(page);
  const workspace = page.locator("#structured-pdf-workspace");
  await expect(workspace).toBeVisible();
  await page.locator('[data-document-mode="structure"]').click();
  expect(documentServiceRequests).toEqual([]);
  const editor = page.locator(".kai-structured-document");
  await expect(editor).toContainText("Regular source line");
  await expect(page.locator("#structured-pdf-thumbnails button")).toHaveCount(3);
  await expect(editor.locator('[data-font-weight="400"]').filter({ hasText: "Regular source line" }).first())
    .toHaveCSS("font-weight", "400");
  await expect(editor.locator('[data-font-weight="700"]').filter({ hasText: "Bold source line" }).first())
    .toHaveCSS("font-weight", "700");

  const longReplacement = `Revised paragraph ${"with enough additional words to wrap naturally and reflow surrounding document content. ".repeat(55)}`;
  await page.locator("#structured-pdf-find").fill("Regular source line");
  await page.locator("#structured-pdf-replace").fill(longReplacement);
  await page.locator("#structured-pdf-replace-button").click();
  await expect(editor).toContainText(longReplacement);
  await expect(editor).not.toContainText("Regular source line");

  await page.locator("#structured-pdf-undo").click();
  await expect(editor).toContainText("Regular source line");
  await page.locator("#structured-pdf-redo").click();
  await expect(editor).toContainText(longReplacement);

  await page.locator("#structured-pdf-save").click();
  await expect(page.locator("#structured-pdf-status")).toContainText("PDF generated and reopened for preview");
  await expect(page.locator('[data-document-panel="preview"] canvas').first()).toBeVisible();
  await expect(page.locator("#structured-pdf-download-pdf-top")).toBeEnabled();
  await expect(page.locator("#structured-pdf-file-info")).toContainText("revision 3");
  const previewBytes = Buffer.from(await page.evaluate(async () =>
    Array.from(new Uint8Array(await (await fetch(document.querySelector("#structured-pdf-pdf-link").href)).arrayBuffer()))
  ));
  const [pdfDownload] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#structured-pdf-download-pdf-top").click()
  ]);
  const pdfPath = await pdfDownload.path();
  const pdfBytes = Buffer.from(await (await import("node:fs/promises")).readFile(pdfPath));
  expect(pdfBytes).toEqual(previewBytes);
  const exportedText = (await readPdf(pdfBytes)).join(" ");
  expect(exportedText).toContain("Revised paragraph");
  expect(exportedText).not.toContain("Regular source line");
  const exportedPdf = await PDFDocument.load(pdfBytes);
  expect(exportedPdf.getPageCount()).toBeGreaterThan(3);

  const [bottomPdfDownload] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#structured-pdf-download-pdf-bottom").click()
  ]);
  expect(Buffer.from(await (await import("node:fs/promises")).readFile(await bottomPdfDownload.path())))
    .toEqual(previewBytes);

  await page.locator("#structured-pdf-export-docx").click();
  await expect(page.locator("#structured-pdf-docx-link")).toBeVisible();
  const [docxDownload] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#structured-pdf-download-docx-top").click()
  ]);
  const docxBytes = Buffer.from(await (await import("node:fs/promises")).readFile(await docxDownload.path()));
  const documentXml = readDocxDocumentXml(docxBytes);
  expect(documentXml).toContain("Revised paragraph");
  expect(documentXml).not.toContain("Regular source line");

  const [bottomDocxDownload] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#structured-pdf-download-docx-bottom").click()
  ]);
  expect(readDocxDocumentXml(Buffer.from(
    await (await import("node:fs/promises")).readFile(await bottomDocxDownload.path())
  ))).toContain("Revised paragraph");
});

test("the PDF opens in direct editing preview and an untouched download preserves the source bytes", async ({ page }) => {
  await openPdfEditor(page);
  await expect(page.locator("#structured-pdf-workspace")).toBeVisible();
  await expect(page.locator('button[data-document-mode="edit"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-document-panel="edit"] canvas').first()).toBeVisible();
  await expect(page.locator(".pdf-edit-text-target").first()).toBeVisible();
  await expect(page.locator("#pdf-preview-edit-replacement")).toBeVisible();
  await expect(page.locator("#structured-pdf-status")).toContainText("Direct PDF editing is ready");

  await page.locator("#structured-pdf-save").click();
  await expect(page.locator("#structured-pdf-status")).toContainText("PDF generated and reopened for preview");
  await expect(page.locator('[data-document-panel="preview"] canvas').first()).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#structured-pdf-download-pdf-top").click()
  ]);
  const downloadedBytes = Buffer.from(await (await import("node:fs/promises")).readFile(await download.path()));
  expect(downloadedBytes).toEqual(fixture);
});

test("direct original-page edits produce matching final-preview, PDF and DOCX artifacts", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await pdfTextTarget(page, "Regular source line").click();
  await expect(page.locator("#structured-pdf-inline-edit #pdf-preview-edit-original")).toHaveValue("Regular source line");
  await expect(page.locator("#structured-pdf-inline-edit #pdf-preview-edit-replacement")).toBeFocused();
  await page.locator("#pdf-preview-edit-replacement").fill("New line");
  await page.locator("#pdf-preview-edit-replace").click();

  const [pdfDownload] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#structured-pdf-save").click()
  ]);
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("Edited source PDF is ready");
  await expect(page.locator('[data-document-panel="preview"] canvas').first()).toBeVisible();
  const previewBytes = Buffer.from(await page.evaluate(async () =>
    Array.from(new Uint8Array(await (await fetch(document.querySelector("#structured-pdf-pdf-link").href)).arrayBuffer()))
  ));
  const downloadedPdf = Buffer.from(await (await import("node:fs/promises")).readFile(await pdfDownload.path()));
  expect(downloadedPdf).toEqual(previewBytes);
  const pdfText = (await readPdf(downloadedPdf)).join(" ");
  expect(pdfText).toContain("New line");
  expect(pdfText).toContain("Regular source line");

  await page.locator("#structured-pdf-export-docx").click();
  await expect(page.locator("#structured-pdf-docx-link")).toBeVisible();
  const [docxDownload] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#structured-pdf-download-docx-top").click()
  ]);
  expect(readDocxDocumentXml(Buffer.from(
    await (await import("node:fs/promises")).readFile(await docxDownload.path())
  ))).toContain("New line");
});

test("direct PDF edits reject ambiguous DOCX text mappings", async ({ page }) => {
  const document = await PDFDocument.create();
  const sourcePage = document.addPage([612, 792]);
  sourcePage.drawText("Repeated source phrase", { x: 72, y: 720, size: 14 });
  sourcePage.drawText("Repeated source phrase", { x: 72, y: 680, size: 14 });
  await openPdfEditorInDirectMode(page, Buffer.from(await document.save()));
  await pdfTextTarget(page, "Repeated source phrase").click();
  await page.locator("#pdf-preview-edit-replacement").fill("Unique replacement");
  await page.locator("#pdf-preview-edit-replace").click();

  await page.locator("#structured-pdf-export-docx").click();
  await expect(page.locator("#structured-pdf-status")).toContainText("exactly one reconstructed text match");
  await expect(page.locator("#structured-pdf-docx-link")).toBeHidden();
  await expect(page.locator("#structured-pdf-download-docx-top")).toBeDisabled();
});

test("PDF editing loads its engine and replaces text without PDF CDN access", async ({ page }) => {
  const externalPdfRequests = [];
  const workerRequests = [];
  page.on("request", (request) => {
    if (/cdn\.jsdelivr\.net\/npm\/(?:pdfjs-dist|pdf-lib|@pdf-lib\/fontkit)/.test(request.url())) {
      externalPdfRequests.push(request.url());
    }
    if (request.url().includes("/pdf-runtime/pdf.worker.min.mjs")) {
      workerRequests.push(request.url());
    }
  });
  await page.route("https://cdn.jsdelivr.net/**", (route) => route.abort());
  await openPdfEditorInDirectMode(page);
  await expect.poll(() => workerRequests.length).toBeGreaterThan(0);
  expect(new URL(workerRequests[0]).origin).toBe(new URL(page.url()).origin);
  expect(await page.evaluate(() => window.KaiPdfRuntime.pdfjs.version)).toBe("4.10.38");

  await pdfTextTarget(page, "Regular source line").click();
  await page.locator("#pdf-preview-edit-replacement").fill("Local engine");
  await page.locator("#pdf-preview-edit-replace").click();
  await expect(page.locator(".pdf-edit-replacement")).toContainText("Local engine");
  await downloadEditedPdf(page);
  const fallbackDownload = page.locator("#pdf-preview-edit-download-link");
  await expect(fallbackDownload).toBeVisible();
  await expect(fallbackDownload).toHaveText("Download edited PDF");
  await expect(fallbackDownload).toHaveAttribute("download", "playwright-pdf-editor-fixture.pdf");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    fallbackDownload.click()
  ]);
  expect(download.suggestedFilename()).toBe("playwright-pdf-editor-fixture.pdf");
  const fontEmbeddingWorks = await page.evaluate(async () => {
    const bytes = new Uint8Array(await (await fetch(
      "/pdf-runtime/standard_fonts/LiberationSans-Regular.ttf"
    )).arrayBuffer());
    const pdf = await window.PDFLib.PDFDocument.create();
    const font = await window.KaiFontManager.preparePdfFontFromBytes(pdf, bytes, "font test");
    return font.widthOfTextAtSize("font test", 12) > 0;
  });
  expect(fontEmbeddingWorks).toBe(true);
  expect(externalPdfRequests).toEqual([]);
});

test("full-document text reflow wraps expanded paragraphs and exports the reviewed PDF", async ({ page }) => {
  await openPdfEditor(page);
  await page.locator("#pdf-editor-reflow-mode").click();
  const editor = page.locator("#pdf-reflow-document-text");
  await expect(editor).toHaveValue(/Regular source line/);
  const expandedText = [
    "Document reference: SAMPLE-001",
    "Date: 15/12/2026",
    "Amount: 12500",
    ...Array(360).fill("Expanded paragraph text wraps onto additional lines while retaining every entered word.")
  ].join("\n");
  await editor.fill(expandedText);

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#pdf-reflow-export").click()
  ]);
  expect(download.suggestedFilename()).toBe("playwright-pdf-editor-fixture-reflowed.pdf");
  await expect(page.locator("#pdf-reflow-status")).toContainText("Preview ready");
  await expect.poll(() => page.locator(".pdf-reflow-page-control select option").count()).toBeGreaterThan(1);
  const path = await download.path();
  const output = Buffer.from(await (await import("node:fs/promises")).readFile(path));
  const pages = await readPdfText(output);
  expect(pages.length).toBeGreaterThan(1);
  expect(pages.join(" ")).toContain("15/12/2026");
  expect(pages.join(" ")).toContain("12500");
  expect(pages.join(" ")).toContain("Expanded paragraph text wraps onto additional lines");

  await editor.fill("Updated revision after preview.");
  await expect(page.locator("#pdf-reflow-download")).toBeHidden();
  await expect(page.locator("#pdf-reflow-export")).toBeEnabled();
});

test("a replacement wider than its PDF line auto-fits and exports in original-page mode", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await pdfTextTarget(page, "Regular source line").click();
  const replacementText = "A longer replacement fits the original line";
  await page.locator("#pdf-preview-edit-replacement").fill(replacementText);
  await page.locator("#pdf-preview-edit-replace").click();
  await expect(page.locator("#pdf-editor-direct-mode")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("Font size reduced");
  await expect(page.locator("#pdf-preview-edit-size")).toHaveValue(/^(?:[4-9](?:\.\d)?|1[0-3](?:\.\d)?)$/);
  await expect(page.locator(".pdf-edit-replacement")).toContainText(replacementText);
  const output = await downloadEditedPdf(page);
  const pages = await readPdfText(output);
  expect(pages[0]).toContain(replacementText);
  const exported = await PDFDocument.load(output);
  const fontResources = exported.getPage(0).node.Resources().lookup(PDFName.of("Font"), PDFDict);
  const regularFontCount = fontResources.entries().filter(([, reference]) =>
    exported.context.lookup(reference).get(PDFName.of("BaseFont"))?.toString() === "/Helvetica").length;
  expect(regularFontCount).toBeGreaterThanOrEqual(2);
});

test("reflow editor page layout controls change exported PDF dimensions", async ({ page }) => {
  await openPdfEditor(page);
  await page.locator("#pdf-editor-reflow-mode").click();
  await expect(page.locator("#pdf-reflow-paper-size")).toBeVisible();
  await expect(page.locator("#pdf-reflow-orientation")).toBeVisible();
  await page.locator("#pdf-reflow-paper-size").selectOption("a4");
  await page.locator("#pdf-reflow-orientation").selectOption("landscape");
  await page.locator("#pdf-reflow-document-text").fill("Page layout test.");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#pdf-reflow-export").click()
  ]);
  const output = Buffer.from(await (await import("node:fs/promises")).readFile(await download.path()));
  const exported = await PDFDocument.load(output);
  const { width, height } = exported.getPage(0).getSize();
  expect(width).toBeCloseTo(841.89, 1);
  expect(height).toBeCloseTo(595.28, 1);

  await page.locator("#pdf-reflow-orientation").selectOption("portrait");
  await expect(page.locator("#pdf-reflow-download")).toBeHidden();
  await expect(page.locator("#pdf-reflow-status")).toContainText("Page layout changed");
});

test("page text selection loads, highlights, and clears the selected line without a text list", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await page.setViewportSize({ width: 390, height: 844 });

  await expect(page.locator("#pdf-preview-text-list-search")).toHaveCount(0);
  const regularTarget = pdfTextTarget(page, "Regular source line");
  await regularTarget.hover();
  await expect(regularTarget).toHaveCSS("background-color", "rgba(120, 102, 207, 0.14)");
  const targetBounds = await regularTarget.boundingBox();
  await page.mouse.move(targetBounds.x + targetBounds.width / 2, targetBounds.y + targetBounds.height / 2);
  await page.mouse.down();
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("Regular source line");
  await expect(page.locator("#pdf-preview-edit-replacement")).toBeEnabled();
  await page.mouse.up();
  await expect(page.locator("#pdf-preview-edit-replacement")).toBeFocused();
  await expect(page.locator("#pdf-preview-original-font-size")).toHaveText("14.00 pt");
  await expect(page.locator("#pdf-preview-original-font-family")).not.toHaveText("Select text to inspect");
  await expect(page.locator("#pdf-preview-original-font-resource")).not.toHaveText("—");
  await expect(page.locator("#pdf-preview-original-font-style")).toContainText("Regular");
  await expect(page.locator("#pdf-preview-preserve-formatting")).toBeChecked();
  await expect(page.locator('#pdf-preview-editor [data-font-bold]')).not.toBeChecked();
  await expect(page.locator('#pdf-preview-editor [data-font-family]')).toHaveValue(/^pdf:/);
  await expect(page.locator('#pdf-preview-editor [data-font-family] option:checked')).toContainText("Original PDF");
  await expect(page.locator('#pdf-preview-editor select[data-font-weight]')).toHaveValue("400");
  await expect(regularTarget).toHaveClass(/is-selected/);
  await expect(page.locator("#pdf-preview-edit-replace")).toBeDisabled();

  const fontFamily = page.locator('#pdf-preview-editor [data-font-family]');
  const selectedSourceFont = await fontFamily.inputValue();
  await page.locator('#pdf-preview-editor [data-font-search]').fill("Roboto");
  await expect(fontFamily).toHaveValue(selectedSourceFont);
  await expect(page.locator('#pdf-preview-editor [data-font-bold]')).not.toBeChecked();
  await page.locator('#pdf-preview-editor [data-font-search]').fill("");
  await expect(fontFamily).toHaveValue(selectedSourceFont);

  await page.locator("#pdf-preview-edit-clear").click();
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("");
  await expect(page.locator("#pdf-preview-edit-clear")).toBeDisabled();
  await expect(regularTarget).not.toHaveClass(/is-selected/);
  await regularTarget.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("Regular source line");
});

test("clicking a page line applies a replacement and preserves its bold source font", async ({ page }) => {
  await openPdfEditorInDirectMode(page);

  const boldTarget = page.locator('.pdf-edit-text-target[aria-label^="Select PDF text: Bold source line"]');
  await boldTarget.click();
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("Bold source line");
  await expect(page.locator('#pdf-preview-editor [data-font-bold]')).toBeChecked();
  await expect(page.locator('#pdf-preview-editor select[data-font-weight]')).toHaveValue("700");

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

test("replacement trims accidental edge spaces and explains that surrounding text does not reflow", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await pdfTextTarget(page, "Regular source line").click();
  const replacement = page.locator("#pdf-preview-edit-replacement");
  await replacement.fill("  Tidy line  ");
  await page.locator("#pdf-preview-edit-replace").click();

  await expect(replacement).toHaveValue("Tidy line");
  await expect(page.locator(".pdf-edit-replacement")).toHaveText("Tidy line");
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("Leading and trailing whitespace was removed");
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("shorter replacements can leave a gap");
  const pages = await readPdfText(await downloadEditedPdf(page));
  expect(pages[0]).toContain("Tidy line");
});

test("short text replacements persist when navigating between pages", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await pdfTextTarget(page, "Regular source line").click();
  const longerLine = "Revised line";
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

test("PDF pages still render when a cached font manager lacks the optional weight helper", async ({ page }) => {
  await openPdfEditor(page);
  await page.evaluate(() => {
    window.KaiFontManager = Object.fromEntries(
      Object.entries(window.KaiFontManager).filter(([name]) => name !== "getFontWeight")
    );
  });
  await page.locator('button[data-document-mode="edit"]').click();
  await expect(page.locator('button[data-document-mode="edit"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator("#pdf-preview-edit-page").selectOption("2");
  await expect(page.locator('.pdf-edit-text-target[aria-label="Select PDF text: Page two source line"]')).toBeVisible();
  await expect(page.locator("#pdf-preview-edit-status")).not.toContainText("Could not render page 2");
});

test("form edits and added text are included in the exported PDF", async ({ page }) => {
  await openPdfEditorInDirectMode(page);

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

test("original-page workspace inserts blank pages and exports the updated page order", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await page.locator("#pdf-page-insert-blank").click();
  await expect(page.locator("#pdf-preview-edit-page")).toHaveValue("2");
  await expect(page.locator("#pdf-preview-edit-pages .pdf-edit-page")).toHaveAttribute("aria-label", "Page 2 blank page");
  await expect(page.locator("#pdf-preview-edit-undo")).toBeEnabled();

  await page.locator("#pdf-preview-edit-undo").click();
  await expect(page.locator("#pdf-preview-edit-page")).toHaveValue("1");
  await expect(page.locator("#pdf-preview-edit-redo")).toBeEnabled();
  await page.locator("#pdf-preview-edit-redo").click();
  await expect(page.locator("#pdf-preview-edit-page")).toHaveValue("2");

  const output = await downloadEditedPdf(page);
  const exported = await PDFDocument.load(output);
  expect(exported.getPageCount()).toBe(4);
  const pages = await readPdfText(output);
  expect(pages[0]).toContain("Regular source line");
  expect(pages[1]).toBe("");
  expect(pages[2]).toContain("Page two source line");
});

test("original-page workspace reorders and deletes pages without losing source page content", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await page.getByLabel("reference-code").fill("After page management");
  await page.locator("#pdf-preview-edit-page").selectOption("2");
  await pdfTextTarget(page, "Page two source line").click();
  await page.locator("#pdf-preview-edit-replacement").fill("Page two revised after moving");
  await page.locator("#pdf-preview-edit-replace").click();

  await page.locator("#pdf-preview-edit-page").selectOption("1");
  await page.locator("#pdf-page-move-down").click();
  await expect(page.locator("#pdf-preview-edit-page")).toHaveValue("2");
  await expect(page.locator("#pdf-preview-edit-pages .pdf-edit-page")).toHaveAttribute("aria-label", "Page 2 preview");

  await page.locator("#pdf-preview-edit-page").selectOption("3");
  await page.locator("#pdf-page-delete").click();
  await expect(page.locator("#pdf-page-manager-status")).toContainText("2 pages");
  const output = await downloadEditedPdf(page);
  const exported = await PDFDocument.load(output);
  expect(exported.getPageCount()).toBe(2);
  expect(exported.getForm().getTextField("reference-code").getText()).toBe("After page management");
  const pages = await readPdfText(output);
  expect(pages[0]).toContain("Page two revised after moving");
  expect(pages[1]).toContain("Regular source line");
});

test("blank pages report that no selectable text is available", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await page.locator("#pdf-preview-edit-page").selectOption("3");

  await expect(page.locator("#pdf-preview-edit-status")).toContainText("No editable text was detected");
  await expect(page.locator("#pdf-preview-text-list-search")).toHaveCount(0);
  await expect(page.locator("#pdf-preview-edit-replace")).toBeDisabled();
});

test("changing selected lines resets the previous font override", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await pdfTextTarget(page, "Bold source line").click();
  await expect(page.locator('#pdf-preview-editor [data-font-bold]')).toBeChecked();

  await pdfTextTarget(page, "Regular source line").click();
  await expect(page.locator('#pdf-preview-editor [data-font-bold]')).not.toBeChecked();
  await pdfTextTarget(page, "Italic source line").click();
  await expect(page.locator("#pdf-preview-original-font-style")).toContainText("Italic");
});

test("a replacement with unavailable glyphs asks for an explicit font instead of substituting", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await pdfTextTarget(page, "Regular source line").click();
  await page.locator("#pdf-preview-edit-replacement").fill("New value");
  await page.locator("#pdf-preview-edit-replace").click();
  const pages = await readPdfText(await downloadEditedPdf(page));
  expect(pages[0]).toContain("New value");
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("replaced source text remains underneath");

  await page.locator('button[data-document-mode="edit"]').click();
  await page.locator("#pdf-preview-edit-replacement").fill("Snow ☃");
  await page.locator("#pdf-preview-edit-replace").click();
  await page.locator("#pdf-preview-edit-export").click();
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("does not contain every replacement character");
  await expect(page.locator("#pdf-preview-edit-status")).not.toContainText("standard PDF font");
  await expect(page.locator("#pdf-editor-direct-mode")).toHaveAttribute("aria-pressed", "true");
});

test("replacement edits can be undone and redone without reopening the document", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await pdfTextTarget(page, "Regular source line").click();
  await page.locator("#pdf-preview-edit-replacement").fill("Updated line");
  await page.locator("#pdf-preview-edit-replace").click();
  await expect(page.locator(".pdf-edit-replacement")).toContainText("Updated line");
  await page.locator("#pdf-preview-edit-page").selectOption("2");
  await pdfTextTarget(page, "Page two source line").click();
  await page.locator("#pdf-preview-edit-replacement").fill("Page two revised");
  await page.locator("#pdf-preview-edit-replace").click();
  await expect(page.locator(".pdf-edit-replacement")).toContainText("Page two revised");
  await page.locator("#pdf-preview-edit-undo").click();
  await expect(page.locator(".pdf-edit-replacement")).toHaveCount(0);
  await expect(page.locator("#pdf-preview-edit-redo")).toBeEnabled();
  await page.locator("#pdf-preview-edit-redo").click();
  await expect(page.locator(".pdf-edit-replacement")).toContainText("Page two revised");
  await page.locator("#pdf-preview-edit-page").selectOption("1");
  await expect(page.locator(".pdf-edit-replacement")).toContainText("Updated line");
  const pages = await readPdfText(await downloadEditedPdf(page));
  expect(pages[0]).toContain("Updated line");
  expect(pages[1]).toContain("Page two revised");
});

test("manual font selection is required and honored when original formatting is disabled", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await pdfTextTarget(page, "Regular source line").click();
  await page.locator("#pdf-preview-preserve-formatting").uncheck();
  await page.locator('#pdf-preview-editor [data-font-family]').selectOption("system:Courier New");
  await page.locator("#pdf-preview-edit-replacement").fill("Alternate");
  await page.locator("#pdf-preview-edit-replace").click();
  await expect(page.locator(".pdf-edit-replacement")).toContainText("Alternate");
  const pages = await readPdfText(await downloadEditedPdf(page));
  expect(pages[0]).toContain("Alternate");
});

test("choosing an alternative font preserves original-page mode and exports without disabling preserve formatting", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await pdfTextTarget(page, "Regular source line").click();
  await page.locator('#pdf-preview-editor [data-font-family]').selectOption("system:Courier New");
  await page.locator("#pdf-preview-edit-replacement").fill("Alternate");
  await page.locator("#pdf-preview-edit-replace").click();
  await expect(page.locator("#pdf-editor-direct-mode")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#pdf-preview-preserve-formatting")).toBeChecked();
  const pages = await readPdfText(await downloadEditedPdf(page));
  expect(pages[0]).toContain("Alternate");
});

test("restoring the original text removes an applied replacement", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await pdfTextTarget(page, "Regular source line").click();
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

test("selection works for rotated text and rotated pages", async ({ page }) => {
  const document = await PDFDocument.create();
  const first = document.addPage();
  first.drawText("Horizontal text", { x: 60, y: 700 });
  first.drawText("Tilted text", { x: 60, y: 300, rotate: degrees(30) });
  const second = document.addPage();
  second.drawText("Rotated page text", { x: 60, y: 700 });
  second.setRotation(degrees(90));
  await openPdfEditorInDirectMode(page, Buffer.from(await document.save()));
  await expect(page.locator(".pdf-edit-text-target")).toHaveCount(2);
  await pdfTextTarget(page, "Horizontal text").click();
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("Horizontal text");
  await page.locator('.pdf-edit-text-target[aria-label^="Select PDF text: Tilted text"]').click();
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("Tilted text");

  await page.locator("#pdf-preview-edit-page").selectOption("2");
  await expect(page.locator(".pdf-edit-text-target")).toHaveCount(1);
  await page.locator('.pdf-edit-text-target[aria-label^="Select PDF text: Rotated page text"]').click();
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("Rotated page text");
  await expect(page.locator("#pdf-preview-edit-clear")).toBeEnabled();
});

test("choosing an unreadable PDF clears the previous document's lines", async ({ page }) => {
  await openPdfEditorInDirectMode(page);
  await pdfTextTarget(page, "Regular source line").click();
  await page.locator("#pdf-to-pdf-input").setInputFiles({
    name: "unreadable.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("Unreadable test document")
  });
  await expect(page.locator("#pdf-preview-edit-status")).toContainText("Could not open this PDF");
  await expect(page.locator("#pdf-preview-text-list-search")).toHaveCount(0);
  await expect(page.locator("#pdf-preview-edit-original")).toHaveValue("");
  await expect(page.locator("#pdf-preview-edit-replace")).toBeDisabled();
});
