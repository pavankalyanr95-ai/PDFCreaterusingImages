import test from "node:test";
import assert from "node:assert/strict";
import { reconstructPdfDocument } from "../pdf-document-model.mjs";

function makePdfPages(pageItems) {
  return {
    numPages: pageItems.length,
    OPS: { constructPath: 1, paintImageXObject: 2 },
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

function makePdf(items) {
  return makePdfPages([items]);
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
  assert.equal(paragraph.content.map((run) => run.text).join(""), "A five-letter word continues on the next line.");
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
