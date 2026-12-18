import {test, expect} from "@playwright/test";
import {
  makePdf,
  makePng,
  downloadedBytes,
  readPdfPages,
  installDocumentLibraryMocks,
  installPdfJsMock
} from "./support/document-fixtures.mjs";

async function finishImageCropReviews(page) {
  const dialog = page.locator("#image-crop-dialog");
  const exportButton = page.locator("#create-button");
  while (true) {
    await expect.poll(async () => {
      const dialogVisible = await dialog.isVisible();
      return dialogVisible || await exportButton.isEnabled();
    }).toBe(true);
    if (!(await dialog.isVisible())) return;
    await dialog.locator("#image-crop-keep-original").click();
  }
}

test("image composition exports a multi-page PDF with every selected image", async ({page}) => {
  await page.goto("/tools/images-to-pdf");
  const first = await makePng(page, "#264653");
  const second = await makePng(page, "#e76f51");
  await page.locator("#image-input").setInputFiles([
    {name: "first.png", mimeType: "image/png", buffer: first},
    {name: "second.png", mimeType: "image/png", buffer: second}
  ]);
  await expect(page.locator("#image-count")).toHaveText("2 images selected");
  await finishImageCropReviews(page);
  await expect(page.locator("#create-button")).toBeEnabled();

  await page.locator("#create-button").click();
  await expect(page.locator("#image-artifact-preview canvas")).toHaveCount(2, {timeout: 45_000});
  await expect(page.locator("#image-artifact-download")).toBeEnabled();
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#image-artifact-download").click();
  const download = await downloadEvent;
  const output = await downloadedBytes(download);
  expect(await readPdfPages(output)).toHaveLength(2);
});

test("image-to-Word export downloads a DOCX after the crop review gate", async ({page}) => {
  await installDocumentLibraryMocks(page);
  await page.goto("/tools/images-to-pdf");
  await page.locator("#image-input").setInputFiles({
    name: "page.png",
    mimeType: "image/png",
    buffer: await makePng(page)
  });
  await finishImageCropReviews(page);
  await expect(page.locator("#image-word-button")).toBeEnabled();
  await page.locator("#image-word-button").click();
  await expect(page.locator("#image-artifact-preview")).toContainText("Fixture editable text");
  await expect(page.locator("#image-artifact-download")).toBeEnabled();
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#image-artifact-download").click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toMatch(/\.docx$/i);
  expect((await downloadedBytes(download)).toString()).toContain("DOCX export fixture");
});

test("image OCR uses recognized text to create an editable Word document", async ({page}) => {
  await installDocumentLibraryMocks(page);
  await page.goto("/tools/images-to-pdf");
  await page.evaluate(() => {
    window.KaiOcr.recognize = async () => ({
      data: {lines: [{text: "Recognized browser text", bbox: {x0: 12, y0: 18, x1: 310, y1: 44}}]}
    });
  });
  await page.locator("#image-input").setInputFiles({
    name: "scan.png",
    mimeType: "image/png",
    buffer: await makePng(page)
  });
  await finishImageCropReviews(page);
  await expect(page.locator("#image-ocr-word-button")).toBeEnabled();
  await page.locator("#image-ocr-word-button").click();
  await expect(page.locator("#image-ocr-editor")).toContainText("Recognized browser text");
  await page.locator("#image-ocr-generate").click();
  await expect(page.locator("#image-ocr-download")).toBeEnabled({timeout: 45_000});
  await expect(page.locator("#image-ocr-final-preview")).toContainText("Fixture editable text");
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#image-ocr-download").click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toMatch(/\.docx$/i);
  expect((await downloadedBytes(download)).toString()).toContain("DOCX export fixture");
});

test("Word-to-PDF preview sanitizes input and prints the edited preview", async ({page}) => {
  await installDocumentLibraryMocks(page);
  await page.goto("/tools/word-to-pdf");
  await page.locator("#word-input").setInputFiles({
    name: "fixture.docx",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    buffer: Buffer.from("fixture")
  });
  await page.locator("#word-convert-button").click();
  await expect(page.locator("#word-editor")).toContainText("Fixture editable text");
  await expect(page.locator("#word-editor script")).toHaveCount(0);
  await page.locator("#word-editor").fill("Edited Word preview");
  await page.evaluate(() => { window.print = () => { window.__printCalled = true; }; });
  await page.locator("#word-convert-button").click();
  await expect(page.locator("#word-status")).toContainText("Choose Save as PDF");
  expect(await page.evaluate(() => window.__printCalled)).toBe(true);
});

test("PDF-to-Word appearance mode previews every page and exports an editable package", async ({page}) => {
  await installDocumentLibraryMocks(page);
  await installPdfJsMock(page, ["PDF page one", "PDF page two"]);
  await page.goto("/tools/pdf-to-word");
  await page.locator("#pdf-input").setInputFiles({
    name: "source.pdf",
    mimeType: "application/pdf",
    buffer: await makePdf(["PDF page one", "PDF page two"])
  });
  await page.locator("#pdf-convert-button").click();
  await expect(page.locator("#pdf-editor")).toBeVisible();
  await expect(page.locator("#pdf-preview-note")).toContainText("Page images preserve");
  await expect(page.locator("#pdf-editor img")).toHaveCount(2);
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#pdf-convert-button").click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toMatch(/\.docx$/i);
  expect((await downloadedBytes(download)).toString()).toContain("DOCX export fixture");
});

test("PDF-to-Word editable text mode extracts text and preserves blank-page accounting", async ({page}) => {
  await installDocumentLibraryMocks(page);
  await installPdfJsMock(page, ["Selectable PDF content", ""]);
  await page.goto("/tools/pdf-to-word");
  await page.locator("#pdf-input").setInputFiles({
    name: "source.pdf",
    mimeType: "application/pdf",
    buffer: await makePdf(["Selectable PDF content", ""])
  });
  await page.locator('input[name="pdf-output"][value="editable"]').check();
  await page.locator("#pdf-convert-button").click();
  await expect(page.locator("#pdf-editor")).toContainText("Selectable PDF content");
  await expect(page.locator("#pdf-status")).toContainText("scanned or text-free");
});

test("Word-to-Word editing supports find/replace and exports a DOCX", async ({page}) => {
  await installDocumentLibraryMocks(page);
  await page.goto("/tools/edit-word");
  await page.locator("#word-word-input").setInputFiles({
    name: "editable.docx",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    buffer: Buffer.from("fixture")
  });
  await page.locator("#word-word-convert-button").click();
  await expect(page.locator("#word-word-editor")).toContainText("Fixture editable text");
  await page.locator("#word-find-text").fill("Fixture");
  await page.locator("#word-replace-text").fill("Updated");
  await page.locator("#word-replace-button").click();
  await expect(page.locator("#word-word-editor")).toContainText("Updated editable text");
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#word-word-convert-button").click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toMatch(/\.docx$/i);
  expect((await downloadedBytes(download)).toString()).toContain("DOCX export fixture");
});

test("text authoring updates the page preview and exports selectable PDF text", async ({page}) => {
  await page.goto("/tools/text");
  await page.locator("#text-document-title").fill("browser-text");
  await page.locator("#text-source").fill("First paragraph of the document.\n\nSecond paragraph is selectable.");
  await expect(page.locator("#text-to-pdf-button")).toBeEnabled();
  await page.locator("#text-preview-edit").click();
  await expect(page.locator("#text-preview-page")).toBeVisible();
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#text-to-pdf-button").click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toContain("browser-text");
  const pages = await readPdfPages(await downloadedBytes(download));
  expect(pages.join(" ")).toContain("First paragraph of the document.");
  expect(pages.join(" ")).toContain("Second paragraph is selectable.");
});

test("JSON compare shows path-level changes and rejects malformed JSON", async ({page}) => {
  await page.goto("/tools/json-compare");
  await page.locator("#json-source-a").fill('{"name":"Ada","skills":["math"]}');
  await page.locator("#json-source-b").fill('{"name":"Ada","skills":["math","logic"]}');
  await page.locator("#json-compare-button").click();
  await expect(page.locator("#json-diff")).toContainText("skills");

  await page.locator("#json-source-b").fill('{"name":');
  await page.locator("#json-compare-button").click();
  await expect(page.locator("#json-validation")).toContainText(/valid JSON|JSON/i);
});

test("resume templates update the live preview and AI requests exclude contact fields", async ({page}) => {
  const requests = [];
  await page.route("**/api/ai/resume", async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({json: {result: "Consider highlighting measurable impact."}});
  });
  await page.goto("/tools/resume");
  await page.locator("#resume-name").fill("Ada Lovelace");
  await page.locator("#resume-email").fill("private@example.test");
  await page.locator("#resume-phone").fill("555-0101");
  await page.locator("#resume-summary").fill("Builds reliable software systems.");
  await page.locator('[data-resume-template-choice="classic-professional"]').click();
  await expect(page.locator("#resume-preview")).toHaveAttribute("data-resume-template", "classic-professional");
  await expect(page.locator("#resume-preview")).toContainText("Ada Lovelace");

  await expect(page.locator("#resume-ai-analyze")).toBeDisabled();
  expect(requests).toHaveLength(0);
  await page.locator("#resume-ai-consent").check();
  await page.locator("#resume-ai-analyze").click();
  await expect(page.locator("#resume-ai-result")).toHaveValue(/measurable impact/);
  expect(requests).toHaveLength(1);
  expect(requests[0].text).toContain("Builds reliable software systems.");
  expect(requests[0].text).not.toContain("private@example.test");
  expect(requests[0].text).not.toContain("555-0101");
});

test("resume exports a Word document with selected template and profile content", async ({page}) => {
  await installDocumentLibraryMocks(page);
  await page.goto("/tools/resume");
  await page.locator("#resume-name").fill("Jordan Example");
  await page.locator("#resume-role").fill("Product designer");
  await page.locator("#resume-experience").fill("Designed accessible workflows");
  await page.locator('[data-resume-template-choice="minimal-blue"]').click();
  await expect(page.locator("#resume-preview")).toHaveAttribute("data-resume-template", "minimal-blue");
  await expect(page.locator("#resume-preview")).toContainText("Designed accessible workflows");
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#resume-word").click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toMatch(/\.docx$/i);
  expect((await downloadedBytes(download)).toString()).toContain("DOCX export fixture");
});
