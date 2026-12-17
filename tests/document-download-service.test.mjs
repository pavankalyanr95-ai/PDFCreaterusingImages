import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

test("document download service validates format, revision, safe filename and triggers repeatable downloads", async () => {
  const source = await readFile(new URL("../document-download-service.js", import.meta.url), "utf8");
  const clicked = [];
  const revoked = [];
  const timers = [];
  const context = {
    Blob,
    TextDecoder,
    Uint8Array,
    URL: {
      createObjectURL: (blob) => `blob:test-${blob.size}`,
      revokeObjectURL: (url) => revoked.push(url)
    },
    document: {
      body: { append() {} },
      createElement: () => ({
        click() { clicked.push({ href: this.href, download: this.download }); },
        remove() {}
      })
    },
    window: { setTimeout: (callback) => timers.push(callback) }
  };
  context.window.window = context.window;
  vm.runInNewContext(source, context);
  const service = context.window.KaiDocumentDownloadService;
  const pdf = await service.prepare(new Blob(["%PDF-1.7\n%%EOF"], { type: "application/pdf" }), "pdf", 3);
  const docx = await service.prepare(
    new Blob([new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1])], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    }),
    "docx",
    3
  );

  assert.equal(service.download(pdf, "edited:document.pdf"), true);
  assert.equal(service.download(pdf, "edited:document.pdf"), true);
  assert.equal(service.download(docx, "edited.docx"), true);
  assert.deepEqual(clicked.map(({ download }) => download), [
    "edited-document.pdf", "edited-document.pdf", "edited.docx"
  ]);
  for (const callback of timers) callback();
  assert.deepEqual(revoked, ["blob:test-14", "blob:test-14", "blob:test-5"]);

  await assert.rejects(() => service.prepare(new Blob([], { type: "application/pdf" }), "pdf", 0), /empty/u);
  await assert.rejects(() => service.prepare(new Blob(["invalid"], { type: "application/pdf" }), "pdf", 0), /signature/u);
  assert.throws(() => service.download({ ...pdf, validated: false }, "bad.pdf"), /validated/u);
});
