import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Edit PDF uses ONLYOFFICE and has no legacy replacement route", async () => {
  const [html, editor, pdfTools, assets, serviceWorker, server, compose, dockerfile] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../pdf-word-editor.js", import.meta.url), "utf8"),
    readFile(new URL("../pdf-tools.js", import.meta.url), "utf8"),
    readFile(new URL("../public-assets.mjs", import.meta.url), "utf8"),
    readFile(new URL("../service-worker.js", import.meta.url), "utf8"),
    readFile(new URL("../server.mjs", import.meta.url), "utf8"),
    readFile(new URL("../compose.yaml", import.meta.url), "utf8"),
    readFile(new URL("../Dockerfile", import.meta.url), "utf8")
  ]);

  assert.match(html, /src="\/pdf-word-editor\.js\?v=2"/);
  assert.doesNotMatch(html, /src="\/pdf-preview-editor\.js/);
  assert.match(html, /id="pdf-word-editor"/);
  assert.match(html, /id="pdf-word-source-canvas"/);
  assert.match(html, /id="pdf-word-preview-canvas"/);
  assert.match(editor, /\/api\/document-edit\/sessions/);
  assert.match(editor, /new window\.DocsAPI\.DocEditor\("pdf-word-editor"/);
  assert.match(editor, /window\.KaiPdfRuntime\.pdfjs\.getDocument/);
  assert.match(editor, /pdfWordDocxDownload\.click\(\)/);
  assert.match(editor, /pdfWordPdfDownload\.click\(\)/);
  assert.match(pdfTools, /new CustomEvent\("kai:pdf-source-loaded", \{ detail: \{ file \} \}\)/);
  assert.doesNotMatch(pdfTools, /loadPdfForPreviewEditing|pdfPreviewSession/);
  assert.match(assets, /"pdf-word-editor\.js"/);
  assert.doesNotMatch(assets, /"pdf-preview-editor\.js"/);
  assert.match(serviceWorker, /\.\/pdf-word-editor\.js\?v=2/);
  assert.doesNotMatch(serviceWorker, /\.\/pdf-preview-editor\.js/);
  assert.match(server, /mountDocumentEdit\(app/);
  assert.match(compose, /document-server:/);
  assert.match(compose, /docproc:/);
  assert.match(dockerfile, /AS docproc/);
});
