import {PDFDocument, StandardFonts} from "pdf-lib";
import {readFile} from "node:fs/promises";

export async function makePdf(texts = ["Browser test document"], size = [612, 792]) {
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);
  for (const text of texts) {
    document.addPage(size).drawText(text, {x: 48, y: size[1] - 72, size: 14, font});
  }
  return Buffer.from(await document.save());
}

export async function downloadedBytes(download) {
  const path = await download.path();
  if (!path) throw new Error("The browser did not provide a downloaded file.");
  return readFile(path);
}

export async function readPdfPages(bytes) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const document = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    disableWorker: true
  }).promise;
  try {
    const pages = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => item.str).join(" ").replaceAll("\0", ""));
    }
    return pages;
  } finally {
    await document.destroy();
  }
}

export async function installDocumentLibraryMocks(page) {
  await page.addInitScript(() => {
    class DocxNode {
      constructor(options = {}) {
        this.options = options;
      }
    }
    const zero = Object.freeze({LEFT: "left", CENTER: "center", RIGHT: "right", JUSTIFIED: "both"});
    window.docx = {
      Document: DocxNode,
      Paragraph: DocxNode,
      TextRun: DocxNode,
      ImageRun: DocxNode,
      Table: DocxNode,
      TableRow: DocxNode,
      TableCell: DocxNode,
      AlignmentType: zero,
      BorderStyle: {SINGLE: "single"},
      LevelFormat: {DECIMAL: "decimal"},
      LineRuleType: {AUTO: "auto"},
      UnderlineType: {SINGLE: "single"},
      WidthType: {DXA: "dxa", PERCENTAGE: "pct"},
      HeightRule: {ATLEAST: "atLeast"},
      HorizontalPositionRelativeFrom: {PAGE: "page"},
      VerticalPositionRelativeFrom: {PAGE: "page"},
      TextWrappingType: {NONE: "none"},
      Packer: {
        async toBlob() {
          return new Blob(["deterministic DOCX export fixture"], {
            type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          });
        }
      }
    };
    const documentXml = `<?xml version="1.0"?>
      <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
        <w:body><w:p><w:r><w:t>Browser fixture text</w:t></w:r></w:p></w:body>
      </w:document>`;
    window.JSZip = class {
      constructor() {
        this.entries = {};
      }

      static async loadAsync() {
        const documentEntry = {async: async () => documentXml};
        return {
          files: {},
          file(name) {
            if (name === "word/document.xml") return documentEntry;
            return null;
          }
        };
      }

      file(name, bytes) {
        if (arguments.length > 1) {
          if (ArrayBuffer.isView(bytes)) {
            const view = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
            let binary = "";
            for (const byte of view) binary += String.fromCharCode(byte);
            this.entries[name] = btoa(binary);
          } else {
            this.entries[name] = String(bytes);
          }
          return this;
        }
        return null;
      }

      async generateAsync() {
        return new Blob([JSON.stringify(this.entries)], {type: "application/json"});
      }
    };
    window.mammoth = {
      async convertToHtml() {
        return {value: "<h2>Browser fixture heading</h2><p>Fixture editable text</p>", messages: []};
      }
    };
  });
}

export async function installPdfJsMock(page, pages) {
  const moduleUrl = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs";
  await page.route(moduleUrl, (route) => route.fulfill({
    contentType: "text/javascript",
    body: `
      export const GlobalWorkerOptions = {};
      const texts = ${JSON.stringify(pages)};
      export function getDocument() {
        return { promise: Promise.resolve({
          numPages: texts.length,
          async getPage(pageNumber) {
            const text = texts[pageNumber - 1];
            return {
              view: [0, 0, 612, 792],
              getViewport({ scale = 1 } = {}) {
                return { width: 612 * scale, height: 792 * scale };
              },
              async getTextContent() {
                return {
                  items: text ? [{
                    str: text, transform: [14, 0, 0, 14, 48, 720],
                    width: text.length * 7, height: 14, fontName: "testFont"
                  }] : [],
                  styles: { testFont: { fontFamily: "Helvetica" } }
                };
              },
              render({ canvasContext, viewport }) {
                canvasContext.fillStyle = "#fff";
                canvasContext.fillRect(0, 0, viewport.width, viewport.height);
                return { promise: Promise.resolve() };
              }
            };
          },
          async destroy() {}
        }) };
      }
    `
  }));
}

export async function readMockArchive(download) {
  return JSON.parse((await downloadedBytes(download)).toString("utf8"));
}

export async function makePng(page, color = "#334455") {
  const dataUrl = await page.evaluate((fill) => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 48;
    const context = canvas.getContext("2d");
    context.fillStyle = fill;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#ffffff";
    context.fillRect(8, 8, 48, 32);
    return canvas.toDataURL("image/png");
  }, color);
  return Buffer.from(dataUrl.split(",")[1], "base64");
}
