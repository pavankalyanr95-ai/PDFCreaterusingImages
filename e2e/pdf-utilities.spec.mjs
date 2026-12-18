import {test, expect} from "@playwright/test";
import {PDFDocument} from "pdf-lib";
import {makePdf, downloadedBytes, readPdfPages, installDocumentLibraryMocks, readMockArchive} from "./support/document-fixtures.mjs";

async function openPdfTool(page, feature) {
  await page.goto(`/tools/pdf/${feature}`);
  await expect(page.locator(`[data-pdf-workspace]:visible`)).toHaveCount(1);
}

async function loadManagedPdf(page, texts = ["First page", "Second page"]) {
  await page.locator("#manage-pdf-input").setInputFiles({
    name: "managed.pdf",
    mimeType: "application/pdf",
    buffer: await makePdf(texts)
  });
}

async function exportManagedPdf(page, button) {
  const downloadEvent = page.waitForEvent("download");
  await page.locator(button).click();
  return downloadedBytes(await downloadEvent);
}

test("merge joins two PDFs in selected order and retains both pages", async ({page}) => {
  await page.goto("/tools/pdf/merge");
  await page.locator("#merge-pdf-input").setInputFiles([
    {name: "one.pdf", mimeType: "application/pdf", buffer: await makePdf(["PDF one"])},
    {name: "two.pdf", mimeType: "application/pdf", buffer: await makePdf(["PDF two"])}
  ]);
  await expect(page.locator("#merge-pdf-button")).toBeEnabled();
  await page.locator("#merge-pdf-list [aria-label='Move down']").first().click();
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#merge-pdf-button").click();
  const download = await downloadEvent;
  const pages = await readPdfPages(await downloadedBytes(download));
  expect(pages).toHaveLength(2);
  expect(pages[0]).toContain("PDF two");
  expect(pages[1]).toContain("PDF one");
  await expect(page.locator("#merge-pdf-status")).toContainText("Merged 2 PDFs");
});

test("split exports one requested page as a valid PDF", async ({page}) => {
  await page.goto("/tools/pdf/split");
  await page.locator("#split-pdf-input").setInputFiles({
    name: "source.pdf",
    mimeType: "application/pdf",
    buffer: await makePdf(["Page one", "Page two", "Page three"])
  });
  await page.locator("#split-pdf-ranges").fill("2");
  await expect(page.locator("#split-pdf-button")).toBeEnabled();
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#split-pdf-button").click();
  const download = await downloadEvent;
  expect(await readPdfPages(await downloadedBytes(download))).toEqual(["Page two"]);
});

test("reorder, rotate, remove and extract page tools produce the selected result", async ({page}) => {
  await openPdfTool(page, "reorder");
  await loadManagedPdf(page);
  await page.locator("#manage-pdf-order").fill("2,1");
  const reordered = await exportManagedPdf(page, "#organize-pdf-button");
  expect(await readPdfPages(reordered)).toEqual(["Second page", "First page"]);

  await openPdfTool(page, "rotate");
  await loadManagedPdf(page, ["Rotate me"]);
  await page.locator("#manage-pdf-ranges").fill("1");
  await page.locator("#manage-pdf-rotation").selectOption("90");
  const rotated = await exportManagedPdf(page, "#rotate-pdf-button");
  expect((await PDFDocument.load(rotated)).getPage(0).getRotation().angle).toBe(90);

  await openPdfTool(page, "remove");
  await loadManagedPdf(page);
  await page.locator("#manage-pdf-ranges").fill("1");
  const removed = await exportManagedPdf(page, "#remove-pdf-pages-button");
  expect(await readPdfPages(removed)).toEqual(["Second page"]);

  await openPdfTool(page, "extract");
  await loadManagedPdf(page);
  await page.locator("#manage-pdf-ranges").fill("2");
  const extracted = await exportManagedPdf(page, "#extract-pdf-pages-button");
  expect(await readPdfPages(extracted)).toEqual(["Second page"]);
});

for (const operation of ["compress", "resize", "watermark", "flatten"]) {
  test(`${operation} processes PDF pages and reports the result`, async ({page}) => {
    await page.route(/^https:\/\/cdn\.jsdelivr\.net\/npm\/(?:pdfjs-dist|pdf-lib)\//, (route) => route.abort());
    await installDocumentLibraryMocks(page);
    await openPdfTool(page, operation);
    await page.locator("#pdf-to-pdf-input").setInputFiles({
      name: "transform.pdf",
      mimeType: "application/pdf",
      buffer: await makePdf(["Transform fixture"])
    });
    if (operation === "watermark") await page.locator("#pdf-to-pdf-watermark").fill("CONFIDENTIAL");
    await expect(page.locator("#pdf-to-pdf-button")).toBeEnabled();
    const downloadEvent = page.waitForEvent("download");
    await page.locator("#pdf-to-pdf-button").click();
    const download = await downloadEvent;
    const archive = await readMockArchive(download);
    const entry = Object.values(archive)[0];
    expect(typeof entry).toBe("string");
    const output = Buffer.from(entry, "base64");
    expect(await PDFDocument.load(output).then((document) => document.getPageCount())).toBe(1);
    if (operation === "compress") {
      await expect(page.locator("#pdf-to-pdf-status")).toContainText("Created converted-document-batch.zip with 1 PDF");
      await expect(page.locator("#pdf-to-pdf-status")).toContainText("transform-optimized.pdf:");
    } else {
      await expect(page.locator("#pdf-to-pdf-status")).toContainText("Processed 1 PDFs into converted-document-batch.zip");
    }
  });
}

test("PDF/A clearly reports that certification is unavailable without changing a file", async ({page}) => {
  await openPdfTool(page, "pdfa");
  await expect(page.locator("#pdf-advanced-status")).toContainText("cannot certify");
  await expect(page.locator("#pdf-advanced-run")).toBeHidden();
});

test("summary text is not sent until consent and then displays the service response", async ({page}) => {
  const requests = [];
  await page.route("**/api/ai/summarize", async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({json: {result: "A concise test summary."}});
  });
  await openPdfTool(page, "summarize");
  await page.locator("#pdf-advanced-summary-source").selectOption("text");
  await page.locator("#pdf-advanced-summary-text").fill("Private text that the user chose to summarize.");
  await expect(page.locator("#pdf-advanced-run")).toBeDisabled();
  expect(requests).toHaveLength(0);
  await page.locator("#pdf-advanced-ai-consent").check();
  await page.locator("#pdf-advanced-run").click();
  await expect(page.locator("#pdf-advanced-ai-result")).toHaveValue("A concise test summary.");
  expect(requests).toEqual([{text: "Private text that the user chose to summarize."}]);
});

test("workflow requires a step, then exports a valid output after a selected step", async ({page}) => {
  await page.route(/^https:\/\/cdn\.jsdelivr\.net\/npm\/(?:pdfjs-dist|pdf-lib)\//, (route) => route.abort());
  await installDocumentLibraryMocks(page);
  await openPdfTool(page, "workflow");
  await page.locator("#pdf-advanced-input-0").setInputFiles({
    name: "workflow.pdf",
    mimeType: "application/pdf",
    buffer: await makePdf(["Workflow page"])
  });
  await expect(page.locator("#pdf-advanced-run")).toBeDisabled();
  await page.locator('[name="pdf-workflow-step"][value="numbers"]').check();
  await expect(page.locator("#pdf-advanced-run")).toBeEnabled();
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#pdf-advanced-run").click();
  const download = await downloadEvent;
  expect(await PDFDocument.load(await downloadedBytes(download)).then((document) => document.getPageCount())).toBe(1);
  await expect(page.locator("#pdf-advanced-status")).toContainText("workflow");
});

test("HTML import uses a sandboxed preview and enables print only after a file is selected", async ({page}) => {
  await openPdfTool(page, "html-to-pdf");
  await expect(page.locator("#pdf-advanced-print")).toBeDisabled();
  await page.locator("#pdf-advanced-input-0").setInputFiles({
    name: "local.html",
    mimeType: "text/html",
    buffer: Buffer.from("<h1>Local report</h1><script>window.pwned=true</script>")
  });
  await expect(page.locator("#pdf-advanced-preview iframe")).toBeVisible();
  await expect(page.locator("#pdf-advanced-preview iframe")).toHaveAttribute("sandbox", "allow-modals");
  await expect(page.locator("#pdf-advanced-print")).toBeEnabled();
  const sandbox = await page.locator("#pdf-advanced-preview iframe").getAttribute("sandbox");
  expect(sandbox).not.toContain("allow-scripts");
  expect(sandbox).not.toContain("allow-same-origin");
});

test("signature and workflow settings enforce their prerequisites", async ({page}) => {
  await openPdfTool(page, "sign");
  await page.locator("#pdf-advanced-input-0").setInputFiles({
    name: "signature.pdf",
    mimeType: "application/pdf",
    buffer: await makePdf(["Sign this"])
  });
  await expect(page.locator("#pdf-advanced-run")).toBeDisabled();
  const canvas = page.locator("#pdf-advanced-settings canvas");
  await canvas.evaluate((element) => {
    element.getContext("2d").fillRect(10, 10, 40, 20);
    element.dispatchEvent(new Event("change", {bubbles: true}));
  });
  await expect(page.locator("#pdf-advanced-run")).toBeEnabled();
});
