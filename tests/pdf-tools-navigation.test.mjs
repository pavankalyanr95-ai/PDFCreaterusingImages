import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createContext, runInContext } from "node:vm";

const expectedFeatures = [
  "merge", "split", "reorder", "rotate", "remove", "extract",
  "edit", "compress", "resize", "watermark", "flatten", "pdf-to-pptx",
  "pdf-to-excel", "pptx-to-pdf", "xlsx-to-pdf", "pdf-to-jpg", "sign",
  "html-to-pdf", "unlock", "pdfa", "repair", "page-numbers", "ocr",
  "compare", "crop", "forms", "summarize", "translate", "markdown", "workflow"
];

test("PDF utilities has a separate menu entry and detail route for every tool", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../pdf-tools.js", import.meta.url), "utf8")
  ]);
  const menuFeatures = Array.from(html.matchAll(/data-pdf-tool="([^"]+)"/g), (match) => match[1]);
  const featureBlock = script.match(/const pdfToolFeatures = \{([\s\S]*?)\n\};/);
  assert.ok(featureBlock, "PDF feature descriptions should be defined");
  const routedFeatures = Array.from(featureBlock[1].matchAll(/^\s{2}(?:"([^"]+)"|(\w+)):/gm), (match) => match[1] ?? match[2]);

  assert.deepEqual(menuFeatures, expectedFeatures);
  assert.deepEqual(routedFeatures, expectedFeatures);
  for (const workspace of ["merge", "split", "manage", "transform", "extended"]) {
    assert.match(html, new RegExp(`data-pdf-workspace="${workspace}"`));
  }
  assert.match(script, /item\.hidden = item\.dataset\.pdfWorkspace !== workspace/);
  assert.match(script, /pdfToolDetail\.hidden = true;\s*pdfToolsHome\.hidden = false/);
  assert.match(html, /pdf-advanced-tools\.js/);
  assert.match(html, /id="pdf-advanced-run"/);
  assert.match(script, /kai:pdf-tool-selected/);
});

test("advanced PDF utilities disclose Cloudflare AI consent and PDF/A limitations", async () => {
  const [html, script, assets] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../pdf-advanced-tools.js", import.meta.url), "utf8"),
    readFile(new URL("../public-assets.mjs", import.meta.url), "utf8")
  ]);
  assert.match(html, /pdf-advanced-tools\.js/);
  assert.match(assets, /"pdf-advanced-tools\.js"/);
  assert.match(script, /send only that text to the configured AI service after consent/);
  assert.match(script, /send extracted PDF text to the AI service configured for this site/);
  assert.match(script, /fetch\(`\/api\/ai\/\$\{feature\}`/);
  assert.match(assets, /"pdf-ai-core\.mjs"/);
  assert.match(script, /standards-compliant PDF\/A conversion requires an archival profile/);
  assert.match(script, /getDocument\(\{ data: new Uint8Array\(await file\.arrayBuffer\(\)\), \.\.\.\(password \? \{ password \} : \{\}\) \}\)/);
});

test("PDF summarizer and translator require a PDF selection and consent", async () => {
  const script = await readFile(new URL("../pdf-advanced-tools.js", import.meta.url), "utf8");
  const consent = { checked: false };
  const run = { addEventListener() {} };
  const settings = {
    addEventListener() {},
    querySelector: (selector) => selector === "#pdf-advanced-ai-consent" ? consent : null
  };
  const context = createContext({
    window: { addEventListener() {} },
    document: { querySelector: (selector) => ({
      "#pdf-advanced-run": run,
      "#pdf-advanced-settings": settings
    })[selector] }
  });
  runInContext(script, context);

  for (const feature of ["summarize", "translate"]) {
    context.feature = feature;
    assert.equal(runInContext("fileRequirements[feature][0].accept", context), ".pdf,application/pdf");
    const update = (files, checked) => {
      context.files = files;
      consent.checked = checked;
      runInContext("activeFeature = feature; selectedFiles = files; updateRunButton()", context);
      return run.disabled;
    };
    const pdf = new File(["document"], "document.pdf", { type: "application/pdf" });
    assert.equal(update([], true), true, "consent alone cannot run the tool");
    assert.equal(update([pdf], false), true, "choosing a PDF alone cannot run the tool");
    assert.equal(update([pdf], true), false, "the chosen PDF can be processed with consent");
  }
});
