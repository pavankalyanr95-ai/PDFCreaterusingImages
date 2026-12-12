import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const expectedFeatures = [
  "merge", "split", "reorder", "rotate", "remove", "extract",
  "edit", "compress", "resize", "watermark", "flatten", "pdf-to-pptx",
  "pdf-to-excel", "pptx-to-pdf", "xlsx-to-pdf", "pdf-to-jpg", "sign",
  "html-to-pdf", "unlock", "pdfa", "repair", "page-numbers", "ocr",
  "compare", "crop", "forms", "summarize", "translate", "markdown", "workflow"
];

test("PDF utilities has a separate menu entry and detail route for every tool", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../pdf-tools.js", import.meta.url), "utf8")
  ]);
  const menuFeatures = Array.from(html.matchAll(/data-pdf-tool="([^"]+)"/g), (match) => match[1]);
  const featureBlock = script.match(/const pdfToolFeatures = \{([\s\S]*?)\n\};/);
  assert.ok(featureBlock, "PDF feature descriptions should be defined");
  const routedFeatures = Array.from(featureBlock[1].matchAll(/^\s{2}(?:"([^"]+)"|(\w+)):/gm), (match) => match[1] ?? match[2]);

  assert.deepEqual(menuFeatures, expectedFeatures);
  assert.deepEqual(routedFeatures, expectedFeatures);
  for (const workspace of ["merge", "split", "manage", "transform", "extended"]) {
    assert.match(html, new RegExp(`data-pdf-workspace="${workspace}"`));
  }
  assert.match(script, /item\.hidden = item\.dataset\.pdfWorkspace !== workspace/);
  assert.match(script, /pdfToolDetail\.hidden = true;\s*pdfToolsHome\.hidden = false/);
  assert.match(html, /pdf-advanced-tools\.js/);
  assert.match(html, /id="pdf-advanced-run"/);
  assert.match(script, /kai:pdf-tool-selected/);
});

test("advanced PDF utilities configure local AI models and disclose their privacy and PDF/A limits", async () => {
  const [html, script, assets, pdfToolsScript] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../pdf-advanced-tools.js", import.meta.url), "utf8"),
    readFile(new URL("../public-assets.mjs", import.meta.url), "utf8"),
    readFile(new URL("../pdf-tools.js", import.meta.url), "utf8")
  ]);
  assert.match(html, /pdf-advanced-tools\.js/);
  assert.match(assets, /"pdf-advanced-tools\.js"/);
  assert.match(assets, /"pdf-ai-core\.mjs"/);
  assert.match(script, /Extract selectable PDF text and summarize it with an on-device model/);
  assert.match(script, /Translate selectable PDF text into another language with an on-device model/);
  assert.match(script, /document text stays in this browser/);
  assert.match(script, /progress_callback:/);
  assert.match(script, /dtype: "q8"/);
  assert.match(script, /src_lang: sourceLanguage/);
  assert.match(script, /tgt_lang: targetLanguage/);
  assert.match(script, /max_new_tokens: 1024/);
  assert.match(script, /No selectable text was found\. Run OCR on scanned pages first/);
  assert.match(script, /loadTransformersRuntime/);
  assert.match(script, /pdf-advanced-ai-download/);
  assert.match(script, /standards-compliant PDF\/A conversion requires an archival profile/);
  assert.match(script, /getDocument\(\{ data: new Uint8Array\(await file\.arrayBuffer\(\)\), \.\.\.\(password \? \{ password \} : \{\}\) \}\)/);
  assert.match(script, /canvas\.addEventListener\("pointermove",[\s\S]*?updateRunButton\(\)/);
  assert.match(script, /pdf\.getPageCount\(\) > maxAdvancedPdfPages/);
  assert.match(html, /id="pdf-to-pdf-compression-mode"/);
  assert.match(html, /id="pdf-to-pdf-compression-quality"/);
  assert.match(pdfToolsScript, /compressPdf\(bytes, pdfToPdfCompressionMode\.value/);
  assert.match(pdfToolsScript, /Neither method reduced the file; the original was kept/);
});

test("Word and PDF conversions automatically recognize matching Google Fonts", async () => {
  const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
  const fontManager = await readFile(new URL("../font-manager.js", import.meta.url), "utf8");
  const assets = await readFile(new URL("../public-assets.mjs", import.meta.url), "utf8");

  assert.match(app, /loadSourceFonts\(editor, \[\.\.\.fontAliases\.keys\(\)\]\)/);
  assert.match(app, /resolveFontFamily\(line\.fontFamily\)/);
  assert.match(app, /resolvePdfSourceStyles\(pdfDocument, content\)/);
  assert.match(fontManager, /async function loadSourceFonts\(editor, embeddedFamilies = \[\]\)/);
  assert.match(fontManager, /Automatically recognized and loaded/);
  assert.match(assets, /"google-font-catalog\.mjs"/);
});
