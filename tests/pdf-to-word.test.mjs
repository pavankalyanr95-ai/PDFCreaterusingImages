import test from "node:test";
import assert from "node:assert/strict";
import { extractPdfLines, fitImageToPage, fitPdfPageToWord, scalePdfFontSize } from "../pdf-to-word-core.mjs";

test("groups PDF text by baseline and preserves the line's source position", () => {
  const lines = extractPdfLines([
    { str: "world", transform: [12, 0, 0, 12, 75, 700], width: 28, fontName: "f1" },
    { str: "next", transform: [12, 0, 0, 12, 40, 682], width: 24, fontName: "f1" },
    { str: "Hello", transform: [12, 0, 0, 12, 40, 700], width: 30, fontName: "f1" },
    { str: "   ", transform: [12, 0, 0, 12, 40, 660], width: 0, fontName: "f1" }
  ], { f1: { fontFamily: "Arial" } });

  assert.deepEqual(lines.map(({ text, x, y, endX }) => ({ text, x, y, endX })), [
    { text: "Hello world", x: 40, y: 700, endX: 103 },
    { text: "next", x: 40, y: 682, endX: 64 }
  ]);
  assert.equal(lines[0].fontFamily, "Arial");
});

test("fits portrait and landscape PDF text into A4 Word content areas", () => {
  for (const [width, height] of [[595, 842], [842, 595], [842, 1190], [1190, 842]]) {
    const layout = fitPdfPageToWord(width, height);
    assert.ok(width * layout.scale <= layout.contentWidth);
    assert.ok(height * layout.scale <= layout.contentHeight);
    assert.equal(layout.landscape, width > height);
  }
});

test("converts fitted PDF point sizes to Word half-points and preview pixels", () => {
  const fittedPage = fitPdfPageToWord(595, 841);
  const size = scalePdfFontSize(12, fittedPage.scale);
  assert.equal(size.docxHalfPoints, 21);
  assert.ok(Math.abs(size.cssPixels - 13.7) < 0.1);
  assert.deepEqual(scalePdfFontSize(12, 1), { cssPixels: 16, docxHalfPoints: 24 });
  assert.throws(() => scalePdfFontSize(0, 1), /positive finite/);
});

test("fits full-page images without stretching or enlarging them", () => {
  const portrait = fitImageToPage(1200, 1800, 794, 1123);
  assert.ok(portrait.width <= 794);
  assert.ok(portrait.height <= 1123);
  assert.ok(Math.abs(portrait.width / portrait.height - 2 / 3) < 0.001);

  const landscape = fitImageToPage(1600, 900, 1123, 794);
  assert.ok(landscape.width <= 1123);
  assert.ok(landscape.height <= 794);
  assert.ok(Math.abs(landscape.width / landscape.height - 16 / 9) < 0.001);
  assert.deepEqual(fitImageToPage(100, 50, 1000, 1000), { width: 100, height: 50 });
  assert.throws(() => fitImageToPage(0, 50, 1000, 1000), /positive finite/);
});
