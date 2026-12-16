import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Edit PDF routes through the structured browser editor and never requests the document API", async () => {
  const [html, editor, model, assets, worker, build] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../pdf-preview-editor.js", import.meta.url), "utf8"),
    readFile(new URL("../pdf-document-model.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public-assets.mjs", import.meta.url), "utf8"),
    readFile(new URL("../service-worker.js", import.meta.url), "utf8"),
    readFile(new URL("../ops/build-static.mjs", import.meta.url), "utf8")
  ]);
  assert.match(html, /id="structured-pdf-workspace"/);
  assert.match(html, /data-document-mode="original"/);
  assert.match(html, /data-document-mode="edit"/);
  assert.match(html, /data-document-mode="preview"/);
  assert.match(html, /id="structured-pdf-paper-size"/);
  assert.match(html, /id="structured-pdf-target-size"/);
  assert.match(html, /id="structured-pdf-export-docx"/);
  assert.match(html, /id="structured-pdf-ocr"/);
  assert.match(editor, /import\("\/pdf-document-model\.mjs"\)/);
  assert.match(editor, /import\("\/document-editor\.js"\)/);
  assert.match(editor, /reconstructPdfDocument\(session\.source, session\.file, pdfjs\.OPS\)/);
  assert.match(editor, /mountDocumentEditor\(/);
  assert.match(editor, /exportStructuredPdf\(/);
  assert.match(editor, /exportStructuredDocx\(/);
  assert.match(editor, /renderStructuredPdfPages\(finalPdf/);
  assert.match(editor, /Browser reconstruction failed/);
  assert.match(editor, /legacy fixed-width editor was not started/);
  assert.doesNotMatch(editor, /\/api\/document-edit\//);
  assert.doesNotMatch(editor, /Replacement text is wider than the selected line/);
  assert.match(model, /groupLinesIntoParagraphs/);
  assert.match(model, /leftIndent/);
  assert.match(model, /sourceMap/);
  assert.match(assets, /"document-editor\.js"/);
  assert.match(assets, /"pdf-document-model\.mjs"/);
  assert.match(worker, /"\.\/document-editor\.js"/);
  assert.match(worker, /"\.\/pdf-document-model\.mjs"/);
  assert.match(build, /vite\.document-editor\.config\.mjs/);
});
