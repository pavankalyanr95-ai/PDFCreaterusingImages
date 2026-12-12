import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const expectedFeatures = [
  "merge", "split", "reorder", "rotate", "remove", "extract",
  "edit", "compress", "resize", "watermark", "flatten"
];

test("PDF utilities has a separate menu entry and detail route for every tool", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../pdf-tools.js", import.meta.url), "utf8")
  ]);
  const menuFeatures = Array.from(html.matchAll(/data-pdf-tool="([^"]+)"/g), (match) => match[1]);
  const featureBlock = script.match(/const pdfToolFeatures = \{([\s\S]*?)\n\};/);
  assert.ok(featureBlock, "PDF feature descriptions should be defined");
  const routedFeatures = Array.from(featureBlock[1].matchAll(/^\s{2}(\w+):/gm), (match) => match[1]);

  assert.deepEqual(menuFeatures, expectedFeatures);
  assert.deepEqual(routedFeatures, expectedFeatures);
  for (const workspace of ["merge", "split", "manage", "transform"]) {
    assert.match(html, new RegExp(`data-pdf-workspace="${workspace}"`));
  }
  assert.match(script, /item\.hidden = item\.dataset\.pdfWorkspace !== workspace/);
  assert.match(script, /pdfToolDetail\.hidden = true;\s*pdfToolsHome\.hidden = false/);
});
