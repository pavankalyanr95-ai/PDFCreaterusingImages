import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { imageOcrParagraphs } from "../image-ocr-word-core.mjs";

const dimensions = { imageWidth: 1000, imageHeight: 1000, pageWidthTwips: 10000, pageHeightTwips: 16000 };

test("images workspace offers PDF and DOCX exports after crop review", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../app.js", import.meta.url), "utf8")
  ]);

  assert.match(html, /id="image-word-button"[^>]*>[\s\S]*?Create Word/);
  assert.match(script, /imageWordButton\.addEventListener\("click", createWordFromImages\)/);
  assert.match(script, /const exportsDisabled = !hasImages \|\| imageExportInProgress[\s\S]*?entry\.cropReviewed/);
  assert.match(script, /new window\.docx\.ImageRun\(\{[\s\S]*?data,[\s\S]*?transformation:/);
  assert.match(script, /properties: \{ page: a4PageProperties\(landscape, true\) \}/);
});

test("images can be OCRed into editable Word lines with source indentation", async () => {
  const [html, script, worker] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../app.js", import.meta.url), "utf8"),
    readFile(new URL("../ocr.js", import.meta.url), "utf8")
  ]);
  const paragraphs = imageOcrParagraphs({
    text: "Main heading\nIndented line",
    blocks: [
      { paragraphs: [{ lines: [{ text: "  Main heading  ", bbox: { x0: 100, y0: 120, x1: 500, y1: 160 } }] }] },
      { paragraphs: [{ lines: [{ text: "Indented line", bbox: { x0: 180, y0: 200, x1: 520, y1: 240 } }] }] }
    ]
  }, dimensions);

  assert.match(html, /id="image-ocr-word-button"[^>]*>[\s\S]*?Create Word \(OCR\)/);
  assert.match(script, /imageOcrWordButton\.addEventListener\("click", createOcrWordFromImages\)/);
  assert.match(script, /KaiOcr\.recognize\(canvas/);
  assert.match(script, /\{ text: true, blocks: true \}/);
  assert.match(worker, /worker\.recognize\(image, \{\}, output\)/);
  assert.match(script, /indent: \{ left: line\.leftIndent \}/);
  assert.match(script, /spacing: \{ before: line\.spacingBefore, after: 0 \}/);
  assert.match(script, /new window\.docx\.TextRun/);
  assert.match(worker, /window\.KaiOcr = \{ prepare, recognize \}/);
  assert.deepEqual(paragraphs.map(({ text, leftIndent, spacingBefore }) =>
    ({ text, leftIndent, spacingBefore })), [
    { text: "Main heading", leftIndent: 1000, spacingBefore: 1920 },
    { text: "Indented line", leftIndent: 1800, spacingBefore: 640 }
  ]);
  assert.throws(() => imageOcrParagraphs({ text: "" }, {
    imageWidth: 0, imageHeight: 1, pageWidthTwips: 1, pageHeightTwips: 1
  }), /positive finite/);
});

test("text-only and partially positioned OCR results keep every readable line", () => {
  const text = "First line\r\n\r\nSecond line\n";
  const partial = [{ paragraphs: [{ lines: [
    { text: "First line", bbox: { x0: 20, y0: 10, x1: 80, y1: 25 } },
    { text: "Second line" }
  ] }] }];
  for (const blocks of [null, [], partial]) {
    const paragraphs = imageOcrParagraphs({ text, blocks }, dimensions);
    assert.deepEqual(paragraphs.map(line => line.text), ["First line", "Second line"]);
  }
  assert.deepEqual(imageOcrParagraphs({ text: " \n", blocks: null }, dimensions), []);
});

test("crop preview reuses its decoded image and PDF appearance mode is the default", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../app.js", import.meta.url), "utf8")
  ]);

  assert.match(script, /entry\.decodedImage = image/);
  assert.match(script, /const image = entry\.decodedImage \?\? await loadImage\(entry\.file\)/);
  assert.match(html, /name="pdf-output" value="visual" checked/);
  assert.match(html, /complete PDF page, including blank pages/);
  assert.doesNotMatch(script, /isBlankPage\(context/);
});
