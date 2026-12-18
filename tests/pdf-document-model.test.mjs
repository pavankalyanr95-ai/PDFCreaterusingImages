import test from "node:test";
import assert from "node:assert/strict";
import { reconstructPdfDocument } from "../pdf-document-model.mjs";

function makePdfPages(pageItems, fonts = {}) {
  return {
    numPages: pageItems.length,
    OPS: { constructPath: 1, paintImageXObject: 2 },
    _transport: {
      commonObjs: {
        has: (fontId) => Object.hasOwn(fonts, fontId),
        get: (fontId, callback) => callback(fonts[fontId])
      }
    },
    getPage: async (pageNumber) => ({
      view: [0, 0, 612, 792],
      rotate: 0,
      getViewport: () => ({ width: 612, height: 792 }),
      getTextContent: async () => ({
        items: pageItems[pageNumber - 1],
        styles: { F1: { fontFamily: "Arial" } }
      }),
      getOperatorList: async () => ({ fnArray: [1, 2] }),
      getAnnotations: async () => [],
      cleanup() {}
    })
  };
}

function makePdf(items, fonts) {
  return makePdfPages([items], fonts);
}

function item(str, x, y, width = 100) {
  return {
    str,
    width,
    height: 12,
    fontName: "F1",
    transform: [12, 0, 0, 12, x, y],
    hasEOL: false
  };
}

test("reconstruction groups wrapped lines into editable paragraphs and records hanging indent", async () => {
  const model = await reconstructPdfDocument(makePdf([
    item("A five-letter word", 72, 720, 100),
    item("continues on the next line.", 90, 704, 120)
  ]), { name: "synthetic.pdf", size: 1024, type: "application/pdf", lastModified: 1 });
  const paragraph = model.sections[0].content[0];
  assert.equal(paragraph.type, "paragraph");
  assert.equal(paragraph.attrs.leftIndent, 36);
  assert.equal(paragraph.attrs.firstLineIndent, -18);
  assert.deepEqual(paragraph.attrs.sourceBounds, {
    x: 72,
    y: 72,
    width: 138,
    height: 28
  });
  assert.equal(paragraph.content.map((run) => run.text).join(""), "A five-letter word continues on the next line.");
  assert.equal(paragraph.content[0].marks[0].attrs.fontResourceId, "F1");
  assert.equal(paragraph.content[0].marks[0].attrs.fontSize, "12pt");
  assert.equal(model.pages.length, 1);
  assert.deepEqual(model.sourceMap[0].pageNumbers, [1]);
  assert.ok(model.warnings.some((warning) => warning.includes("image painting")));
});

test("empty selectable text is reported for the scanned-page OCR workflow", async () => {
  const model = await reconstructPdfDocument(makePdf([]), {
    name: "scanned.pdf",
    size: 512,
    type: "application/pdf",
    lastModified: 1
  });

  assert.deepEqual(model.sections[0].content, []);
  assert.ok(model.warnings.some((warning) => warning.includes("No selectable text")));
});

test("reconstruction preserves PDF font identity, exact weight and mixed run formatting", async () => {
  const regular = { name: "ABCDEF+TimesNewRomanPSMT", familyName: "Times New Roman", weight: 400, data: new Uint8Array([1]) };
  const semibold = { name: "GHIJKL+TimesNewRomanPS-SemiBoldMT", familyName: "Times New Roman", weight: 600, data: new Uint8Array([1]) };
  const bold = { name: "MNOPQR+Calibri-Bold", familyName: "Calibri", weight: 700, bold: true, data: new Uint8Array([1]) };
  const model = await reconstructPdfDocument(makePdf([
    { ...item("Regular", 72), fontName: "F1" },
    { ...item("Semi", 145), fontName: "F2" },
    { ...item("Bold", 210), fontName: "F3" }
  ], { F1: regular, F2: semibold, F3: bold }), {
    name: "font-runs.pdf", size: 1024, type: "application/pdf", lastModified: 1
  });
  const runs = model.sections[0].content[0].content;
  assert.equal(runs[0].marks[0].attrs.fontFamily, "Times New Roman");
  assert.equal(runs[0].marks[0].attrs.fontResourceId, "F1");
  assert.equal(runs[0].marks[0].attrs.fontWeight, 400);
  assert.equal(runs[0].marks.some(({ type }) => type === "bold"), false);
  assert.equal(runs[1].marks[0].attrs.fontWeight, 600);
  assert.equal(runs[1].marks.some(({ type }) => type === "bold"), false);
  assert.equal(runs[2].marks[0].attrs.fontFamily, "Calibri");
  assert.equal(runs[2].marks[0].attrs.fontWeight, 700);
  assert.equal(runs[2].marks.some(({ type }) => type === "bold"), true);
  assert.deepEqual(model.fontReferences.map(({ fontResourceId, postScriptName }) => [fontResourceId, postScriptName]), [
    ["F1", regular.name], ["F2", semibold.name], ["F3", bold.name]
  ]);
  assert.ok(model.warnings.some((warning) => warning.includes("reuses original embedded font resources")));
  assert.ok(!model.warnings.some((warning) => warning.includes("still substitutes bundled fonts")));
});

test("reconstruction assigns section IDs and explicit source-page breaks", async () => {
  const model = await reconstructPdfDocument(makePdfPages([
    [item("First page heading", 72, 720)],
    [item("A short isolated date: 17 December 2026", 72, 720)]
  ]), { name: "multi-page.pdf", size: 2048, type: "application/pdf", lastModified: 1 });
  const content = model.sections[0].content;

  assert.equal(model.pages.length, 2);
  assert.equal(content.filter((node) => node.type === "pageBreak").length, 1);
  assert.equal(content[0].attrs.id, "page-1-paragraph-1");
  assert.equal(content[2].attrs.id, "page-2-paragraph-1");
  assert.equal(content[2].attrs.sourcePage, 2);
  assert.equal(content[2].content[0].text, "A short isolated date: 17 December 2026");
});
