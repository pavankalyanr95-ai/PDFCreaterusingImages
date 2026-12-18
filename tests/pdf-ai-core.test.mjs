import test from "node:test";
import assert from "node:assert/strict";
import { pdfAiLanguages, pdfAiModels, resumeAiMaxCharacters } from "../pdf-ai-core.mjs";

test("PDF AI request limits match the browser and supported service contract", () => {
  assert.equal(pdfAiModels.summarize.maxCharacters, 30_000);
  assert.equal(pdfAiModels.translate.maxCharacters, 20_000);
  assert.equal(resumeAiMaxCharacters, 12_000);
});

test("PDF AI translation languages have unique supported codes", () => {
  assert.equal(pdfAiLanguages.length, 38);
  assert.equal(new Set(pdfAiLanguages.map(({ code }) => code)).size, pdfAiLanguages.length);
  assert.ok(pdfAiLanguages.some(({ code }) => code === "en"));
  assert.ok(pdfAiLanguages.some(({ code }) => code === "hi"));
  assert.ok(pdfAiLanguages.some(({ code, name }) => code === "te" && name === "Telugu"));
});
