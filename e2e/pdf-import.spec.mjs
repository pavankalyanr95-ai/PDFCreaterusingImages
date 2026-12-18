import { test, expect } from "@playwright/test";
import { PDFDocument } from "pdf-lib";

const passage = "Built accessible document tools.";

async function choosePdf(page, picker) {
  const pdf = await PDFDocument.create();
  pdf.addPage().drawText(passage);
  const chooserPromise = page.waitForEvent("filechooser");
  await picker.click();
  const chooser = await chooserPromise;
  await chooser.setFiles({
    name: "experience.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save())
  });
}

for (const feature of ["summarize", "translate"]) {
  test(`${feature} sends the chosen PDF's text after consent`, async ({ page }) => {
    const requests = [];
    await page.route(/^https:\/\/cdn\.jsdelivr\.net\/npm\/pdfjs-dist\//, (route) => route.abort());
    await page.route(`**/api/ai/${feature}`, async (route) => {
      requests.push(route.request().postDataJSON());
      await route.fulfill({ json: { result: "Test response" } });
    });
    await page.goto("/");
    await page.locator('[data-open-tool="tab-pdf-tools"]').click();
    await page.locator(`[data-pdf-tool="${feature}"]`).click();
    await choosePdf(page, page.locator("#pdf-advanced-files .file-picker"));

    const run = page.locator("#pdf-advanced-run");
    await expect(run).toBeDisabled();
    expect(requests).toHaveLength(0);
    await page.locator("#pdf-advanced-ai-consent").check();
    await run.click();
    await expect(page.locator("#pdf-advanced-ai-result")).toHaveValue("Test response");
    expect(requests.map(({ text }) => text)).toEqual([passage]);
  });
}

test("resume builder imports a PDF passage into the live preview", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-open-tool="tab-resume"]').click();
  await choosePdf(page, page.locator("#resume-pdf-file"));
  await expect(page.locator("#resume-pdf-text")).toHaveValue(passage);
  await page.locator("#resume-pdf-section").selectOption("experience");
  await page.locator("#resume-pdf-add").click();
  await expect(page.locator("#resume-experience")).toHaveValue(passage);
  await expect(page.locator("#resume-preview")).toContainText(passage);
});
