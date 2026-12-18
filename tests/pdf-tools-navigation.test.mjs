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
  const [html, script, assets, pdfToolsScript] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../pdf-advanced-tools.js", import.meta.url), "utf8"),
    readFile(new URL("../public-assets.mjs", import.meta.url), "utf8"),
    readFile(new URL("../pdf-tools.js", import.meta.url), "utf8")
  ]);
  assert.match(html, /pdf-advanced-tools\.js/);
  assert.match(assets, /"pdf-advanced-tools\.js"/);
  assert.match(script, /Summarize selectable text from a PDF or enter\/paste text/);
  assert.match(script, /Text to summarize \(30,000 character limit\)/);
  assert.match(script, /0 \/ 30,000 characters/);
  assert.match(script, /textarea\.maxLength = 30_000/);
  assert.match(script, /I agree to send the text I entered to the AI service configured for this site/);
  assert.match(script, /send extracted PDF text to the AI service configured for this site/);
  assert.match(script, /fetch\(`\/api\/ai\/\$\{feature\}`/);
  assert.match(assets, /"pdf-ai-core\.mjs"/);
  assert.match(script, /standards-compliant PDF\/A conversion requires an archival profile/);
  assert.match(script, /getDocument\(\{ data: new Uint8Array\(await file\.arrayBuffer\(\)\), \.\.\.\(password \? \{ password \} : \{\}\) \}\)/);
  assert.match(script, /canvas\.addEventListener\("pointermove",[\s\S]*?updateRunButton\(\)/);
  assert.match(script, /pdf\.numPages > maxAdvancedPdfPages/);
  assert.match(html, /id="pdf-to-pdf-compression-mode"/);
  assert.match(html, /id="pdf-to-pdf-compression-quality"/);
  assert.match(pdfToolsScript, /compressPdf\(bytes, pdfToPdfCompressionMode\.value/);
  assert.match(pdfToolsScript, /Neither method reduced the file; the original was kept/);
});

test("Word and PDF conversions automatically recognize matching Google Fonts", async () => {
  const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
  const fontManager = await readFile(new URL("../font-manager.js", import.meta.url), "utf8");
  const assets = await readFile(new URL("../public-assets.mjs", import.meta.url), "utf8");

  assert.match(app, /loadSourceFonts\(editor, \[\.\.\.fontAliases\.keys\(\)\]\)/);
  assert.match(app, /resolveFontFamily\(line\.fontFamily\)/);
  assert.match(app, /resolvePdfSourceStyles\(pdfDocument, content\)/);
  assert.match(fontManager, /async function loadSourceFonts\(editor, embeddedFamilies = \[\]\)/);
  assert.match(fontManager, /Automatically recognized and loaded/);
  assert.match(assets, /"google-font-catalog\.mjs"/);
});

test("PDF AI tools require the selected input and explicit consent", async () => {
  const script = await readFile(new URL("../pdf-advanced-tools.js", import.meta.url), "utf8");
  const consent = { checked: false };
  const source = { value: "pdf" };
  const summaryText = { value: "" };
  const run = { addEventListener() {} };
  const controls = {
    addEventListener() {},
    querySelector: (selector) => selector === "#pdf-advanced-summary-source" ? source : null
  };
  const files = {
    querySelector: (selector) => selector === "#pdf-advanced-summary-text" ? summaryText : null
  };
  const settings = {
    addEventListener() {},
    querySelector: (selector) => selector === "#pdf-advanced-ai-consent" ? consent : null
  };
  const context = createContext({
    window: { addEventListener() {} },
    document: { querySelector: (selector) => ({
      "#pdf-advanced-controls": controls,
      "#pdf-advanced-files": files,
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
  context.feature = "summarize";
  context.files = [];
  source.value = "text";
  consent.checked = true;
  runInContext("activeFeature = feature; selectedFiles = files; updateRunButton()", context);
  assert.equal(run.disabled, true, "empty text cannot be summarized");
  summaryText.value = "Text pasted by the user.";
  consent.checked = false;
  runInContext("updateRunButton()", context);
  assert.equal(run.disabled, true, "entered text still requires consent");
  consent.checked = true;
  runInContext("updateRunButton()", context);
  assert.equal(run.disabled, false, "entered text can be summarized without a PDF");
  summaryText.value = "x".repeat(30_001);
  runInContext("updateRunButton()", context);
  assert.equal(run.disabled, true, "entered text over the service limit is rejected");
});
