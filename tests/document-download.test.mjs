import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../document-download.js", import.meta.url), "utf8");

test("shared download service validates and sanitizes the download filename", () => {
  const calls = [];
  const link = {
    click: () => calls.push("click"),
    remove: () => calls.push("remove")
  };
  const context = {
    Blob,
    URL: {
      createObjectURL: () => "blob:test",
      revokeObjectURL: (url) => calls.push(`revoke:${url}`)
    },
    document: {
      createElement: () => link,
      body: { append: () => calls.push("append") }
    },
    window: { setTimeout: (callback, delay) => calls.push(`timer:${delay}`) }
  };
  vm.runInNewContext(source, context);

  assert.throws(() => context.window.downloadDocumentBlob(new Blob([]), "empty.pdf"), /empty or unavailable/);
  context.window.downloadDocumentBlob(new Blob(["pdf"]), "../edited.pdf");
  assert.equal(link.href, "blob:test");
  assert.equal(link.download, "edited.pdf");
  assert.deepEqual(calls, ["append", "click", "remove", "timer:10000"]);
});

test("browser download wrappers all use the shared service", async () => {
  const [app, pdfTools, advancedTools, html, worker] = await Promise.all([
    readFile(new URL("../app.js", import.meta.url), "utf8"),
    readFile(new URL("../pdf-tools.js", import.meta.url), "utf8"),
    readFile(new URL("../pdf-advanced-tools.js", import.meta.url), "utf8"),
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../service-worker.js", import.meta.url), "utf8")
  ]);
  assert.match(app, /function downloadBlob\(blob, filename\) \{\s*window\.downloadDocumentBlob\(blob, filename\);/);
  assert.match(pdfTools, /function downloadPdfToolBlob\(blob, filename\) \{\s*window\.downloadDocumentBlob\(blob, filename\);/);
  assert.match(advancedTools, /function downloadAdvancedBlob\(blob, filename\) \{\s*window\.downloadDocumentBlob\(blob, filename\);/);
  assert.match(html, /src="\/document-download\.js\?v=1"/);
  assert.match(worker, /"\.\/document-download\.js\?v=1"/);
});
