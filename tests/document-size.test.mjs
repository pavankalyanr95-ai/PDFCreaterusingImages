import test from "node:test";
import assert from "node:assert/strict";
import {evaluateTargetSize, optimizeDocumentBlob, parseSizeRequest} from "../document-size-core.mjs";

test("target sizes validate against binary KB/MB units and the supported modes", () => {
  assert.deepEqual(parseSizeRequest({enabled: true, mode: "maximum", amount: "500", unit: "KB"}), {
    enabled: true, mode: "maximum", targetBytes: 512000
  });
  assert.equal(parseSizeRequest({enabled: true, mode: "minimum", amount: "1", unit: "MB"}).targetBytes, 1048576);
  assert.throws(() => parseSizeRequest({enabled: true, mode: "maximum", amount: "0", unit: "KB"}), /positive/);
  assert.throws(() => parseSizeRequest({enabled: true, mode: "maximum", amount: "101", unit: "MB"}), /100 MB/);
  assert.deepEqual(evaluateTargetSize(98, {enabled: true, mode: "approximate", targetBytes: 100}), {
    achieved: true, differenceBytes: -2
  });
});

test("unsupported formats retain the original and never claim an unachievable target", async () => {
  const original = new Blob(["original"], {type: "application/pdf"});
  const result = await optimizeDocumentBlob(original, {
    filename: "document.pdf",
    request: {enabled: true, mode: "maximum", targetBytes: 1}
  });
  assert.equal(result.blob, original);
  assert.equal(result.finalBytes, original.size);
  assert.equal(result.achieved, false);
  assert.match(result.reason, /original generated file was retained/);
});

test("DOCX deflate candidate is accepted only when all package entries remain identical", async () => {
  const content = {
    "[Content_Types].xml": new Uint8Array([1, 2, 3]),
    "word/document.xml": new Uint8Array([4, 5, 6]),
    "word/media/photo.png": new Uint8Array([7, 8, 9])
  };
  const original = new Blob([new Uint8Array(100).fill(1)], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  });
  const candidate = new Blob([new Uint8Array(50).fill(2)], {type: original.type});
  const makeEntries = () => Object.fromEntries(Object.entries(content).map(([name, bytes]) => [name, {
    dir: false,
    date: new Date(0),
    async: async () => bytes
  }]));
  class FakeZip {
    files = {};
    static async loadAsync(blob) {
      return {
        files: makeEntries(),
        file: (name) => content[name] ? {async: async () => content[name]} : null
      };
    }
    file(name, bytes) { this.files[name] = bytes; return this; }
    folder() { return this; }
    async generateAsync(options) {
      assert.equal(options.compression, "DEFLATE");
      assert.equal(options.compressionOptions.level, 9);
      return candidate;
    }
  }
  const result = await optimizeDocumentBlob(original, {
    filename: "resume.docx",
    request: {enabled: true, mode: "maximum", targetBytes: 60},
    JSZip: FakeZip
  });
  assert.equal(result.blob, candidate);
  assert.equal(result.finalBytes, 50);
  assert.equal(result.achieved, true);
  assert.equal(result.validation.packageContents, "passed");
  assert.equal(result.validation.visualLayout, "not independently rendered");
});

test("DOCX candidate with changed package bytes is rejected and the original is retained", async () => {
  const content = {
    "[Content_Types].xml": new Uint8Array([1, 2, 3]),
    "word/document.xml": new Uint8Array([4, 5, 6])
  };
  const original = new Blob([new Uint8Array(100).fill(1)], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  });
  const candidate = new Blob([new Uint8Array(50).fill(2)], {type: original.type});
  let loadCount = 0;
  const makeEntries = (mutated) => Object.fromEntries(Object.entries(content).map(([name, bytes]) => [name, {
    dir: false,
    date: new Date(0),
    async: async () => mutated && name === "word/document.xml" ? new Uint8Array([9, 9, 9]) : bytes
  }]));
  const packageBytes = (name, mutated) => mutated && name === "word/document.xml"
    ? new Uint8Array([9, 9, 9])
    : content[name];
  class FakeZip {
    files = {};
    static async loadAsync(blob) {
      loadCount += 1;
      return {
        files: makeEntries(loadCount > 1),
        file: (name) => content[name] ? {
          async: async () => packageBytes(name, loadCount > 1)
        } : null
      };
    }
    file(name, bytes) { this.files[name] = bytes; return this; }
    folder() { return this; }
    async generateAsync() { return candidate; }
  }
  const result = await optimizeDocumentBlob(original, {
    filename: "resume.docx",
    request: {enabled: true, mode: "maximum", targetBytes: 60},
    JSZip: FakeZip
  });
  assert.equal(result.blob, original);
  assert.equal(result.achieved, false);
  assert.equal(result.validation.packageContents, "failed");
  assert.match(result.reason, /changed content/);
});
