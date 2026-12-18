import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("PDF editor keeps a single on-page draft and includes page tools in the offline shell", async () => {
  const [html, script, serviceWorker, fontManager, pdfTools, runtime, dockerfile, wordEditor, documentRoutes, assets, compose] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../pdf-preview-editor.js", import.meta.url), "utf8"),
    readFile(new URL("../service-worker.js", import.meta.url), "utf8"),
    readFile(new URL("../font-manager.js", import.meta.url), "utf8"),
    readFile(new URL("../pdf-tools.js", import.meta.url), "utf8"),
    readFile(new URL("../frontend/pdf-runtime.ts", import.meta.url), "utf8"),
    readFile(new URL("../Dockerfile", import.meta.url), "utf8"),
    readFile(new URL("../pdf-word-editor.js", import.meta.url), "utf8"),
    readFile(new URL("../backend/document-edit.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public-assets.mjs", import.meta.url), "utf8"),
    readFile(new URL("../compose.yaml", import.meta.url), "utf8")
  ]);

  assert.doesNotMatch(html, /pdf-preview-edit-all|Edit all page text in place/);
  assert.doesNotMatch(html, /pdf-preview-text-list/);
  assert.doesNotMatch(script, /textItems\.length.*item/);
  assert.match(html, /<input\b(?=[^>]*\bid="pdf-preview-preserve-formatting")(?=[^>]*\btype="checkbox")(?=[^>]*\bchecked\b)[^>]*>/);
  assert.match(html, /id="pdf-preview-edit-undo"/);
  assert.match(html, /id="pdf-preview-edit-redo"/);
  assert.match(html, /id="pdf-preview-edit-download-link"/);
  assert.match(html, /id="pdf-editor-reflow-mode"/);
  assert.match(html, /id="pdf-reflow-document-text"/);
  assert.match(html, /id="pdf-reflow-export"/);
  assert.match(html, /id="pdf-editor-word-mode"/);
  assert.match(html, /id="pdf-preview-word-mode"/);
  assert.match(html, /id="pdf-word-export-docx"/);
  assert.match(html, /id="pdf-word-export-pdf"/);
  assert.match(html, /id="pdf-word-preview-canvas"/);
  assert.match(html, /This optional mode sends your PDF to the self-hosted KAI document services/);
  assert.match(wordEditor, /window\.KaiPdfRuntime\.pdfjs/);
  assert.match(wordEditor, /window\.DocsAPI\.DocEditor/);
  assert.match(wordEditor, /X-CSRF-Token/);
  assert.match(wordEditor, /x-kai-target-met/);
  assert.match(documentRoutes, /\/api\/document-edit\/sessions\/:sessionId\/callback/);
  assert.match(documentRoutes, /callback URL was not accepted/);
  assert.match(documentRoutes, /forcesave/);
  assert.match(assets, /"pdf-word-editor\.js"/);
  assert.match(compose, /profiles: \[document-editing\]/);
  assert.match(compose, /profiles: \[document-ocr\]/);
  assert.match(script, /function wrapPdfReflowLine\(line, font, fontSize, maxWidth\)/);
  assert.match(script, /PDFDocument\.load\(bytes\)/);
  assert.match(script, /renderPdfReflowPreview\(bytes, session\)/);
  assert.match(html, /Selected Text/);
  for (const action of ["pan", "text", "rectangle", "ellipse", "highlight", "image", "forms", "guides", "fit"]) {
    assert.ok(html.includes(`data-pdf-action="${action}"`));
  }
  assert.match(script, /session\.preview\.overlay\.append\(pdfPreviewEditReplacement\)/);
  assert.match(script, /pdfReplacementDock\.append\(pdfPreviewEditReplacement\)/);
  assert.match(script, /await drawPdfObject\(output/);
  assert.match(html, /Scanned pages have no selectable text/);
  assert.match(html, /individual rotated text can be selected/);
  assert.match(script, /pdfPreviewEditReplace\.addEventListener\("click", applyPdfPreviewReplacement\)/);
  assert.match(script, /renderPdfTextGuides\(preview\)/);
  assert.match(script, /overlay\.addEventListener\("click", \(event\) => selectPdfPreviewTextAtPoint/);
  assert.match(script, /target\.addEventListener\("pointerdown", \(event\) => \{\s*if \(event\.button === 0\) selectTarget\(false\)/);
  assert.match(script, /target\.addEventListener\("click", selectTarget\)/);
  assert.match(script, /function selectPdfPreviewTextAtPoint\(session, preview, event\)/);
  assert.match(script, /function selectPdfPreviewText\(item, \{ focusReplacement = true \} = \{\}\)/);
  assert.match(script, /pdfPreviewEditReplacement\.focus\(\);\s*pdfPreviewEditReplacement\.select\(\)/);
  assert.doesNotMatch(script, /pdfPreviewTextList|renderPdfPreviewTextList|filterPdfPreviewTextList/);
  assert.match(script, /function renderPdfObject/);
  assert.match(script, /preview\.textItems\.push\(textItem\)/);
  assert.match(script, /No editable text was detected on this page/);
  assert.match(script, /const existing = session\.replacements\.findIndex\(\(entry\) => entry\.id === selected\.id\)/);
  assert.match(script, /const rawText = pdfPreviewEditReplacement\.value;\s*const text = rawText\.trim\(\);\s*const trimmedWhitespace = text !== rawText/);
  assert.match(script, /Surrounding PDF text is not reflowed, so shorter replacements can leave a gap/);
  assert.match(script, /replacement\.pageId === pageSpec\.id/);
  assert.match(script, /new FontFace\(family, bytes/);
  assert.match(script, /fontExtraProperties: true/);
  assert.match(script, /window\.KaiPdfRuntime\.documentOptions/);
  assert.match(html, /<script\b(?=[^>]*\btype="module")(?=[^>]*\bsrc="\/pdf-runtime\.js\?v=1")[^>]*>/);
  assert.match(serviceWorker, /"\.\/pdf-runtime\.js\?v=1"/);
  assert.match(serviceWorker, /"\.\/pdf-runtime\/pdf\.worker\.min\.mjs"/);
  assert.match(runtime, /pdfjs\.GlobalWorkerOptions\.workerSrc/);
  assert.match(runtime, /standardFontDataUrl/);
  assert.match(dockerfile, /COPY vite\.config\.mjs vite\.pdf-runtime\.config\.mjs vite\.document-editor\.config\.mjs tsconfig\.json page-routes\.mjs \.\//);
  assert.match(dockerfile, /npm run build:pdf-runtime/);
  assert.match(pdfTools, /window\.KaiPdfRuntime\?\.pdfjs/);
  assert.doesNotMatch(pdfTools, /pdfjs-dist@4\.10\.38\/build\/pdf\.min\.mjs/);
  assert.doesNotMatch(fontManager, /pdf-lib@1\.17\.1\/dist\/pdf-lib\.min\.js/);
  assert.match(script, /sourceFontBytes: sourceAppearance\?\.reusable \? sourceAppearance\.bytes : undefined/);
  assert.match(script, /preparePdfFontFromBytes\(output, replacement\.sourceFontBytes, replacement\.text\)/);
  assert.match(script, /getPdfOriginalStandardFont\(StandardFonts, replacement\)/);
  assert.match(script, /not available for embedding/);
  assert.match(script, /does not contain every replacement character/);
  assert.doesNotMatch(script, /usedFallbackFont/);
  assert.match(script, /function recordPdfPreviewHistory/);
  assert.match(script, /function restorePdfPreviewHistory/);
  assert.match(script, /function fitPdfPreviewReplacement/);
  assert.doesNotMatch(script, /fittedSize|automaticallyResized|Math.round\(item.pdfFontSize/);
  assert.match(script, /wrapPdfReflowLine\(text, .*renderedSize, limit/);
  assert.match(script, /const sizeChanged = Number\.isFinite\(requestedSize\)/);
  assert.match(script, /const familyChanged = fontSettings\.source !== "pdf"/);
  assert.match(script, /KaiFontManager\.setSourceFont\(\s*pdfPreviewFontManager, item\.sourceFontName, item\.catalogFontFamily, item\.fontWeight, item\.fontStyle/);
  assert.match(script, /if \(familyChanged \|\| styleChanged\) \{[\s\S]*?window\.confirm[\s\S]*?await KaiFontManager\.loadFontForText/);
  assert.match(fontManager, /Selected PDF text font: \$\{sourceFont\}/);
  assert.match(fontManager, /setSourceFont,/);
  assert.match(fontManager, /GOOGLE_FONT_COUNT\.toLocaleString\(\)\} Google Fonts/);
  assert.match(fontManager, /root\.dataset\.fontTarget === "pdf-preview-edit-pages" \? " open" : ""/);
  const styles = html.match(/href="\/(styles\.css\?v=\d+)"/);
  assert.ok(styles && serviceWorker.includes(`"./${styles[1]}"`), "the offline shell uses the active stylesheet");
  const editorScript = html.match(/src="\/(pdf-preview-editor\.js\?v=\d+)"/);
  assert.ok(editorScript, "the page loads the versioned PDF editor");
  assert.ok(serviceWorker.includes(`"./${editorScript[1]}"`), "the offline shell caches the same editor");
  const fontManagerScript = html.match(/src="\/(font-manager\.js\?v=\d+)"/);
  assert.ok(fontManagerScript, "the page loads the versioned font manager");
  assert.ok(serviceWorker.includes(`"./${fontManagerScript[1]}"`), "the offline shell caches the same font manager");
});
