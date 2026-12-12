import test from "node:test";
import assert from "node:assert/strict";
import { pdfAiLanguages, pdfAiModels, splitTextIntoChunks } from "../pdf-ai-core.mjs";

test("PDF AI text chunking preserves content and respects model input bounds", () => {
  const source = `  ${"document ".repeat(35)}\n${"translation ".repeat(20)} `;
  const chunks = splitTextIntoChunks(source, 48);

  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((chunk) => chunk.length <= 48));
  assert.equal(chunks.join(" "), source.trim().replace(/\s+/g, " "));
  assert.deepEqual(splitTextIntoChunks(" \n ", 10), []);
  assert.throws(() => splitTextIntoChunks("text", 0), RangeError);
});

test("PDF AI models enforce bounded input and translation languages have unique supported codes", () => {
  assert.equal(pdfAiModels.summarize.model, "Xenova/distilbart-cnn-6-6");
  assert.equal(pdfAiModels.translate.model, "Xenova/m2m100_418M");
  assert.match(pdfAiModels.summarize.revision, /^[a-f0-9]{40}$/);
  assert.match(pdfAiModels.translate.revision, /^[a-f0-9]{40}$/);
  assert.equal(pdfAiModels.summarize.maxCharacters, 60000);
  assert.equal(pdfAiModels.translate.maxCharacters, 30000);
  assert.equal(pdfAiModels.summarize.chunkCharacters, 1200);
  assert.equal(pdfAiModels.translate.chunkCharacters, 600);
  assert.ok(pdfAiLanguages.length >= 30);
  assert.equal(new Set(pdfAiLanguages.map(({ code }) => code)).size, pdfAiLanguages.length);
  assert.ok(pdfAiLanguages.some(({ code }) => code === "en"));
  assert.ok(pdfAiLanguages.some(({ code }) => code === "hi"));
});
