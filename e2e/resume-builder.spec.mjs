import { test, expect } from "@playwright/test";

test("resume template changes preserve data and device drafts restore", async ({ page }) => {
  await page.goto("/tools/resume");
  const name = page.locator("#resume-name");
  await name.fill("Resume fixture");
  await page.locator('[data-resume-template-choice="modern-emerald"]').click();
  await expect(page.locator("#resume-template")).toHaveValue("modern-emerald");
  await expect(page.locator("#resume-preview")).toHaveAttribute("data-resume-template", "modern-emerald");
  await expect(name).toHaveValue("Resume fixture");
  await expect(page.locator("#resume-preview h1").first()).toHaveText("Resume fixture");

  const favorite = page.locator('[data-resume-favorite="modern-emerald"]');
  await favorite.click();
  await expect(page.locator('[data-resume-favorite="modern-emerald"]')).toHaveAttribute("aria-pressed", "true");

  await page.locator("#resume-save-draft").click();
  await page.reload();
  await expect(name).toHaveValue("Resume fixture");
  await expect(page.locator("#resume-preview")).toHaveAttribute("data-resume-template", "modern-emerald");
  await expect(page.locator('[data-resume-favorite="modern-emerald"]')).toHaveAttribute("aria-pressed", "true");
});

test("resume import reviews mapped fields and keeps existing values by default", async ({ page }) => {
  await page.goto("/tools/resume");
  await page.locator("#resume-name").fill("Existing Name");
  await page.locator("#resume-pdf-file").setInputFiles({
    name: "resume.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(`Alex Candidate
Data Engineer
alex@example.test
+1 555 123 4567
Bengaluru, India

Professional Summary
Builds resilient data platforms.

Experience
Data Engineer | Example Co | 2022 - 2025
Designed reliable pipelines`)
  });
  await expect(page.locator("#resume-import-mapping")).toContainText("Alex Candidate");
  await page.locator("#resume-import-apply").click();
  await expect(page.locator("#resume-name")).toHaveValue("Existing Name");
  await expect(page.locator("#resume-role")).toHaveValue("Data Engineer");
  await expect(page.locator("#resume-summary")).toHaveValue("Builds resilient data platforms.");
});
