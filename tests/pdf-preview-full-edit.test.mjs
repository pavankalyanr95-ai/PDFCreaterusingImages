import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("PDF editor provides single-line replacement without full-page inline editing", async () => {
  const [html, script, serviceWorker, fontManager] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../pdf-preview-editor.js", import.meta.url), "utf8"),
    readFile(new URL("../service-worker.js", import.meta.url), "utf8"),
    readFile(new URL("../font-manager.js", import.meta.url), "utf8")
  ]);

  assert.doesNotMatch(html, /pdf-preview-edit-all|Edit all page text in place/);
  assert.match(html, /id="pdf-preview-text-list-search"/);
  assert.match(html, /selected line appears in the editor fields/);
  assert.match(html, /class="pdf-edit-text-list-details" open/);
  assert.doesNotMatch(html, /pdf-preview-edit-shape|pdf-preview-edit-add-image|pdf-preview-edit-image-input/);
  assert.match(html, /Scanned\/image-only text, rotated text, and non-text objects cannot be selected for replacement/);
  assert.match(script, /pdfPreviewEditReplace\.addEventListener\("click", applyPdfPreviewReplacement\)/);
  assert.doesNotMatch(script, /inlineTextEditing|renderPdfPreviewInlineText|togglePdfPreviewInlineEditing/);
  assert.match(script, /overlay\.addEventListener\("click", \(event\) => selectPdfPreviewTextAtPoint/);
  assert.match(script, /function selectPdfPreviewTextAtPoint\(session, preview, event\)/);
  assert.match(script, /function renderPdfPreviewTextList\(preview\)/);
  assert.match(script, /pdfPreviewTextList\.closest\("details"\)\.open = true/);
  assert.match(script, /pdf-edit-text-list-item\.is-selected/);
  assert.match(script, /pdfPreviewEditReplacement\.focus\(\);\s*pdfPreviewEditReplacement\.select\(\)/);
  assert.match(script, /function filterPdfPreviewTextList\(\)/);
  assert.doesNotMatch(script, /function addPdfPreviewShape|function addPdfPreviewImage|function createPdfPreviewObjectControls/);
  assert.match(script, /preview\.textItems\.push\(textItem\)/);
  assert.match(script, /No editable text was detected on this page/);
  assert.match(script, /const existing = session\.replacements\.findIndex\(\(entry\) => entry\.id === selected\.id\)/);
  assert.match(script, /replacement\.pageNumber === pageNumber/);
  assert.match(script, /new FontFace\(family, bytes/);
  assert.match(script, /fontExtraProperties: true/);
  assert.match(script, /sourceFontBytes: sourceAppearance\?\.bytes/);
  assert.match(script, /preparePdfFontFromBytes\(output, replacement\.sourceFontBytes, replacement\.text\)/);
  assert.match(script, /KaiFontManager\.setSourceFont\(\s*pdfPreviewFontManager, item\.sourceFontName, item\.catalogFontFamily, item\.fontWeight, item\.fontStyle/);
  assert.match(script, /if \(familyChanged \|\| styleChanged\) \{\s*await KaiFontManager\.loadFontForText/);
  assert.match(fontManager, /Selected PDF text font: \$\{sourceFont\}/);
  assert.match(fontManager, /setSourceFont,/);
  const editorScript = html.match(/src="(pdf-preview-editor\.js\?v=\d+)"/);
  assert.ok(editorScript, "the page loads the versioned PDF editor");
  assert.ok(serviceWorker.includes(`"./${editorScript[1]}"`), "the offline shell caches the same editor");
});
