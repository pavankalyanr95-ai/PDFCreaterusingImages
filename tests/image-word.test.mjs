import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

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
