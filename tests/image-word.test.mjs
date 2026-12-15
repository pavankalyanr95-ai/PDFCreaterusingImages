import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("images workspace offers PDF and DOCX exports after crop review", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../app.js", import.meta.url), "utf8")
  ]);

  assert.match(html, /id="image-word-button"[^>]*>[\s\S]*?Image to Word/);
  assert.match(script, /imageWordButton\.addEventListener\("click", createWordFromImages\)/);
  assert.match(script, /const exportsDisabled = !hasImages \|\| imageExportInProgress[\s\S]*?entry\.cropReviewed/);
  assert.match(script, /new window\.docx\.ImageRun\(\{[\s\S]*?data,[\s\S]*?transformation:/);
  assert.match(script, /properties: \{ page: a4PageProperties\(landscape, true\) \}/);
});

test("images can be OCRed, reviewed, edited and rendered from the generated Word artifact", async () => {
  const [html, script, worker] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../app.js", import.meta.url), "utf8"),
    readFile(new URL("../ocr.js", import.meta.url), "utf8")
  ]);
  const { layoutRecognizedImageLines } = await import("../image-ocr-word-core.mjs");
  const paragraphs = layoutRecognizedImageLines([
    { text: "  Main heading  ", bbox: { x0: 100, y0: 120, x1: 500, y1: 160 } },
    { text: "Indented line", bbox: { x0: 180, y0: 200, x1: 520, y1: 240 } },
    { text: "", bbox: { x0: 0, y0: 250, x1: 0, y1: 250 } }
  ], { imageWidth: 1000, imageHeight: 1000, pageWidthTwips: 10000, pageHeightTwips: 16000 });

  assert.match(html, /id="image-ocr-word-button"[^>]*>[\s\S]*?Review OCR text/);
  assert.match(html, /<div\b(?=[^>]*\bid="image-ocr-editor")(?=[^>]*\bcontenteditable="true")[^>]*>/);
  assert.match(html, /id="image-ocr-source"/);
  assert.match(html, /id="image-ocr-language"/);
  assert.match(html, /id="image-ocr-output-type"/);
  assert.match(html, /<button\b(?=[^>]*\bid="image-ocr-download")(?=[^>]*\bdisabled\b)[^>]*>/);
  assert.match(script, /imageOcrWordButton\.addEventListener\("click", createOcrWordFromImages\)/);
  assert.match(script, /KaiOcr\.recognize\(canvas, reportProgress, \{\s*language: imageOcrLanguage\.value/);
  assert.match(script, /recognizedLines\.length === 0 && crop\?\.corners[\s\S]*?retrying the original image/);
  assert.match(script, /No text found on page[\s\S]*?createEnhancedImageOcrCanvas\(image, 3000\)/);
  assert.match(script, /function getRecognizedImageLines\(result\)[\s\S]*?result\.data\?\.text/);
  assert.match(script, /function createEnhancedImageOcrCanvas\(image, maxDimension\)/);
  assert.match(script, /Math\.min\(2, maxDimension \/ Math\.max\(image\.naturalWidth, image\.naturalHeight\)\)/);
  assert.match(script, /renderImageOcrPreview\(recognizedPages\)/);
  assert.match(script, /createWordSectionsFromPreview\(modelEditor, false\)/);
  assert.match(script, /mammoth\.convertToHtml\(\{ arrayBuffer: await blob\.arrayBuffer\(\) \}\)/);
  assert.match(script, /imageExportArtifactBlob = blob/);
  assert.match(script, /await showImageArtifactPreview\(blob, outputName\)/);
  assert.match(script, /outputType === "txt"/);
  assert.match(script, /outputType === "html"/);
  assert.match(script, /outputType === "markdown"/);
  assert.match(worker, /function recognize\(canvas, onProgress, \{ language = "eng" \} = \{\}\)/);
  assert.match(worker, /createWorker\(language, 1/);
  assert.match(worker, /window\.KaiOcr = \{ prepare, recognize \}/);
  assert.deepEqual(paragraphs.map(({ text, leftIndent, spacingBefore }) =>
    ({ text, leftIndent, spacingBefore })), [
    { text: "Main heading", leftIndent: 150, spacingBefore: 1920 },
    { text: "Indented line", leftIndent: 950, spacingBefore: 640 }
  ]);
  assert.throws(() => layoutRecognizedImageLines([], {
    imageWidth: 0, imageHeight: 1, pageWidthTwips: 1, pageHeightTwips: 1
  }), /positive finite/);

  const unpositioned = layoutRecognizedImageLines([
    { text: "First line", confidence: 92, bbox: { x0: 20, y0: 10, x1: 120, y1: 30 } },
    { text: "Line without bounds", confidence: 41 },
    { text: "Last line", confidence: 88, bbox: { x0: 20, y0: 60, x1: 120, y1: 80 } }
  ], { imageWidth: 200, imageHeight: 100, pageWidthTwips: 10000, pageHeightTwips: 16000 });
  assert.deepEqual(unpositioned.map(({ text, confidence }) => ({ text, confidence })), [
    { text: "First line", confidence: 92 },
    { text: "Line without bounds", confidence: 41 },
    { text: "Last line", confidence: 88 }
  ]);
});

test("image uploads include TIFF, display metadata, can be reordered, and preview exports before download", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../app.js", import.meta.url), "utf8")
  ]);

  assert.match(script, /entry\.decodedImage = image/);
  assert.match(script, /entry\.decodedImage \?\? await loadImage\(entry\.file\)/);
  assert.match(script, /function loadTiffImage\(file\)/);
  assert.match(script, /loadDocumentLibrary\("UTIF"\)/);
  assert.match(script, /decoder\.decode\(bytes\)/);
  assert.match(script, /decoder\.decodeImage\(bytes, firstPage\)/);
  assert.match(script, /decoder\.toRGBA8\(firstPage\)/);
  assert.match(script, /card\.draggable = true/);
  assert.match(script, /formatBytes\(file\.size\)/);
  assert.match(html, /accept="[^"]*\.tiff/);
  assert.match(html, /id="image-artifact-preview"/);
  assert.match(script, /await showImageArtifactPreview\(blob, "kai-images\.pdf"\)/);
  assert.match(html, /<input\b(?=[^>]*\bname="pdf-output")(?=[^>]*\bvalue="visual")(?=[^>]*\bchecked\b)[^>]*>/);
  assert.match(html, /complete PDF page, including blank pages/);
  assert.doesNotMatch(script, /isBlankPage\(context/);
});
