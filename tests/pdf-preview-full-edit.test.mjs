import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("PDF editor keeps single-line replacement and offers page-locked inline text editing", async () => {
  const [html, script, serviceWorker, fontManager] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../pdf-preview-editor.js", import.meta.url), "utf8"),
    readFile(new URL("../service-worker.js", import.meta.url), "utf8"),
    readFile(new URL("../font-manager.js", import.meta.url), "utf8")
  ]);

  assert.match(html, /id="pdf-preview-edit-all"[^>]*>Edit all page text in place/);
  assert.match(html, /id="pdf-preview-text-list-search"/);
  assert.match(html, /selected line appears in the editor fields/);
  assert.match(html, /class="pdf-edit-text-list-details" open/);
  assert.match(html, /Scanned\/image-only text, rotated text, and non-text objects are not editable/);
  assert.match(script, /pdfPreviewEditReplace\.addEventListener\("click", applyPdfPreviewReplacement\)/);
  assert.match(script, /pdfPreviewEditAll\.addEventListener\("click", togglePdfPreviewInlineEditing\)/);
  assert.match(script, /if \(session\.inlineTextEditing\) \{\s*renderPdfPreviewInlineText/);
  assert.match(script, /editor\.contentEditable = "plaintext-only"/);
  assert.match(script, /overlay\.addEventListener\("click", \(event\) => selectPdfPreviewTextAtPoint/);
  assert.match(script, /function selectPdfPreviewTextAtPoint\(session, preview, event\)/);
  assert.match(script, /function renderPdfPreviewTextList\(preview\)/);
  assert.match(script, /pdfPreviewTextList\.closest\("details"\)\.open = true/);
  assert.match(script, /pdf-edit-text-list-item\.is-selected/);
  assert.match(script, /pdfPreviewEditReplacement\.focus\(\);\s*pdfPreviewEditReplacement\.select\(\)/);
  assert.match(script, /function filterPdfPreviewTextList\(\)/);
  assert.match(script, /preview\.textItems\.push\(textItem\)/);
  assert.match(script, /No editable text was detected on this page/);
  assert.match(script, /const existing = session\.replacements\.findIndex\(\(item\) => item\.id === textItem\.id\)/);
  assert.match(script, /!session\.inlineTextEditing && replacement\.pageNumber === pageNumber/);
  assert.match(script, /new FontFace\(family, bytes/);
  assert.match(script, /fontExtraProperties: true/);
  assert.match(script, /sourceFontBytes: sourceAppearance\?\.bytes/);
  assert.match(script, /preparePdfFontFromBytes\(output, replacement\.sourceFontBytes, replacement\.text\)/);
  assert.match(script, /KaiFontManager\.setSourceFont\(\s*pdfPreviewFontManager, item\.sourceFontName, item\.catalogFontFamily, item\.fontWeight, item\.fontStyle/);
  assert.match(script, /if \(familyChanged \|\| styleChanged\) \{\s*await KaiFontManager\.loadFontForText/);
  assert.match(fontManager, /Selected PDF text font: \$\{sourceFont\}/);
  assert.match(fontManager, /setSourceFont,/);
  assert.match(serviceWorker, /pdf-preview-editor\.js\?v=13/);
});
