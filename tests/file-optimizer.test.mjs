import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { optimizationLabel } from "../file-optimizer.mjs";

test("file optimization offers a matching action for PDF, image, office, and text outputs", () => {
  assert.equal(optimizationLabel("result.pdf", "application/pdf"), "Optimize PDF and download");
  assert.equal(optimizationLabel("page.jpg", "image/jpeg"), "Optimize image and download");
  assert.equal(optimizationLabel("edited.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
    "Optimize package and download");
  assert.equal(optimizationLabel("summary.txt", "text/plain"), "Compress to ZIP and download");
});

test("downloadable outputs across document and PDF tools expose local optimization", async () => {
  const [app, pdfTools, advancedTools, previewEditor, textToWord, textConverter, transcript, assets, worker] = await Promise.all([
    readFile(new URL("../app.js", import.meta.url), "utf8"),
    readFile(new URL("../pdf-tools.js", import.meta.url), "utf8"),
    readFile(new URL("../pdf-advanced-tools.js", import.meta.url), "utf8"),
    readFile(new URL("../pdf-preview-editor.js", import.meta.url), "utf8"),
    readFile(new URL("../text-to-word.js", import.meta.url), "utf8"),
    readFile(new URL("../text-converter.js", import.meta.url), "utf8"),
    readFile(new URL("../audio-transcript.js", import.meta.url), "utf8"),
    readFile(new URL("../public-assets.mjs", import.meta.url), "utf8"),
    readFile(new URL("../service-worker.js", import.meta.url), "utf8")
  ]);

  assert.match(app, /addFileOptimizationOption\(statusElement, blob, filename\)/);
  assert.match(pdfTools, /addFileOptimizationOption\(statusElement, blob, filename\)/);
  assert.match(advancedTools, /addFileOptimizationOption\(advancedStatus, blob, filename\)/);
  assert.match(previewEditor, /downloadPdfToolBlob\(blob, filename, pdfPreviewEditStatus\)/);
  assert.match(textToWord, /downloadBlob\(await docx\.Packer\.toBlob\(wordDocument\), filename, document\.querySelector\("#text-converter-status"\)\)/);
  assert.match(textConverter, /downloadBlob\(new Blob\(\[bytes\], \{ type: "application\/pdf" \}\), filename, textConverterStatus\)/);
  assert.match(transcript, /downloadBlob\(new Blob\(\[text\], \{ type: "text\/plain;charset=utf-8" \}\), filename, status\)/);
  assert.match(assets, /"file-optimizer\.mjs"/);
  assert.match(worker, /\.\/file-optimizer\.mjs/);
});
