"use strict";

const advancedControls = document.querySelector("#pdf-advanced-controls");
const advancedFiles = document.querySelector("#pdf-advanced-files");
const advancedSettings = document.querySelector("#pdf-advanced-settings");
const advancedPreview = document.querySelector("#pdf-advanced-preview");
const advancedRunButton = document.querySelector("#pdf-advanced-run");
const advancedStatus = document.querySelector("#pdf-advanced-status");
const maxAdvancedFileBytes = 100 * 1024 * 1024;
const maxAdvancedPdfPages = 100;
const advancedDescriptions = {
  "pdf-to-pptx": "Choose a PDF. Each page becomes a full-slide image in a PowerPoint file.",
  "pdf-to-excel": "Choose a text-based PDF. Page text is placed into separate Excel worksheet rows; tables may need cleanup.",
  "pptx-to-pdf": "Choose a PowerPoint file. This local conversion exports slide text only; it does not preserve slide layout or images.",
  "xlsx-to-pdf": "Choose an Excel workbook. This local conversion prints worksheet cell values; formatting and print settings may differ.",
  "pdf-to-jpg": "Choose a PDF to render its pages as JPG images in a ZIP download.",
  sign: "Choose a PDF, draw your signature, and select the page to place it on.",
  "html-to-pdf": "Choose a local HTML file, preview its sanitized content, then print it to PDF. Browser print output cannot be optimized here automatically; use the PDF Compress tool after saving.",
  unlock: "Enter the document's password. The new unlocked copy is flattened to images and is not text-searchable.",
  pdfa: "A standards-compliant PDF/A conversion requires an archival profile, embedded fonts and a validated color profile. This app does not create certified PDF/A files.",
  repair: "Choose a PDF that this browser can read. A new image-based PDF is rebuilt locally; selectable text and interactive fields are not retained.",
  "page-numbers": "Choose a PDF and starting number. Page numbers are added at the bottom of every page.",
  ocr: "Recognize printed English on scanned pages. OCR runs on this device and downloads extracted text by page.",
  compare: "Choose two PDFs to compare selectable text page by page. Scanned image content is not compared.",
  crop: "Choose a PDF and enter an equal crop margin in PDF points (72 points = 1 inch).",
  markdown: "Choose a text-based PDF to export selectable text as Markdown. Scanned pages require OCR first.",
  workflow: "Choose one PDF and select the local operations to run in order. The original file is not changed.",
  summarize: "Extract selectable PDF text and summarize it with an on-device model. First use downloads about 300 MB of runtime/model files from jsDelivr and Hugging Face; document text stays in this browser.",
  translate: "Translate selectable PDF text into another language with an on-device model. First use downloads about 650 MB of runtime/model files from jsDelivr and Hugging Face; document text stays in this browser."
};
const fileRequirements = {
  "pdf-to-pptx": [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  "pdf-to-excel": [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  "pptx-to-pdf": [{ label: "PowerPoint file", accept: ".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation" }],
  "xlsx-to-pdf": [{ label: "Excel workbook", accept: ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }],
  "pdf-to-jpg": [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  summarize: [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  translate: [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  sign: [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  "html-to-pdf": [{ label: "HTML file", accept: ".html,.htm,text/html" }],
  unlock: [{ label: "Password-protected PDF", accept: ".pdf,application/pdf" }],
  repair: [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  "page-numbers": [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  ocr: [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  crop: [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  markdown: [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  workflow: [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  compare: [
    { label: "Original PDF", accept: ".pdf,application/pdf" },
    { label: "Revised PDF", accept: ".pdf,application/pdf" }
  ]
};
let activeFeature = "";
let selectedFiles = [];
let signatureContext;
let signatureIsDrawing = false;
let libraryPromises = new Map();
let activeFeatureVersion = 0;
let aiRequestVersion = 0;
let translationLanguagesReady = true;
let advancedProcessing = false;
let transformersRuntimePromise;
const aiPipelinePromises = new Map();

window.addEventListener("kai:pdf-tool-selected", ({ detail }) => {
  if (!advancedDescriptions[detail.feature]) return;
  setupAdvancedTool(detail.feature);
});

advancedRunButton.addEventListener("click", () => {
  void runAdvancedTool().catch((error) => {
    advancedStatus.textContent = error instanceof Error ? error.message : "The PDF operation failed.";
    advancedStatus.classList.remove("is-success");
  });
});

function setupAdvancedTool(feature) {
  activeFeatureVersion += 1;
  aiRequestVersion += 1;
  activeFeature = feature;
  selectedFiles = [];
  advancedControls.replaceChildren();
  advancedFiles.replaceChildren();
  advancedSettings.replaceChildren();
  advancedPreview.replaceChildren();
  advancedPreview.hidden = true;
  advancedStatus.textContent = "";
  advancedStatus.classList.remove("is-success", "is-warning");
  const description = document.createElement("p");
  description.className = "conversion-note";
  description.textContent = advancedDescriptions[feature];
  advancedControls.append(description);

  if (fileRequirements[feature]) {
    fileRequirements[feature].forEach((requirement, index) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = requirement.accept;
      input.className = "visually-hidden";
      input.id = `pdf-advanced-input-${index}`;
      if (feature === "html-to-pdf") input.accept = ".html,.htm,text/html";
      const label = document.createElement("label");
      label.className = "file-picker compact-picker";
      label.htmlFor = input.id;
      const filename = document.createElement("strong");
      filename.textContent = `Choose ${requirement.label}`;
      const hint = document.createElement("small");
      hint.textContent = requirement.label;
      const picker = document.createElement("span");
      picker.className = "primary-button";
      picker.textContent = "Choose file";
      label.append(filename, hint, picker);
      advancedFiles.append(label, input);
      input.addEventListener("change", () => {
        if (feature === "summarize" || feature === "translate") {
          aiRequestVersion += 1;
          clearAiResult();
        }
        const file = input.files?.[0];
        if (file?.size > maxAdvancedFileBytes) {
          selectedFiles[index] = undefined;
          advancedStatus.textContent = `${file.name} exceeds the 100 MB per-file limit.`;
          advancedStatus.classList.add("is-warning");
          updateRunButton();
          return;
        }
        selectedFiles[index] = file;
        filename.textContent = selectedFiles[index]?.name ?? `Choose ${requirement.label}`;
        if (feature === "html-to-pdf" && selectedFiles[index]) {
          void previewHtmlFile(selectedFiles[index]).catch((error) => showAdvancedError(error));
        }
        updateRunButton();
      });
    });
  }

  if (feature === "unlock") {
    addTextInput("PDF password", "password", "pdf-advanced-password");
  } else if (feature === "page-numbers") {
    addTextInput("Starting page number", "number", "pdf-advanced-page-start", "1");
  } else if (feature === "crop") {
    addTextInput("Crop margin (points)", "number", "pdf-advanced-margin", "24");
  } else if (feature === "sign") {
    addTextInput("Page number", "number", "pdf-advanced-sign-page", "1");
    createSignatureCanvas();
  } else if (feature === "workflow") {
    const operations = [
      ["compress", "Optimize PDF structure"],
      ["numbers", "Add page numbers"],
      ["watermark", "Add a text watermark"],
      ["resize", "Resize pages to A4"]
    ];
    operations.forEach(([value, text]) => {
      const label = document.createElement("label");
      label.className = "pdf-workflow-step";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = value;
      input.name = "pdf-workflow-step";
      label.append(input, document.createTextNode(text));
      advancedSettings.append(label);
    });
    addTextInput("Watermark text (optional)", "text", "pdf-advanced-watermark", "CONFIDENTIAL");
  }

  if (feature === "translate") {
    translationLanguagesReady = false;
    const featureVersion = activeFeatureVersion;
    void addTranslationLanguageControls(featureVersion).catch((error) => {
      if (activeFeature === "translate" && featureVersion === activeFeatureVersion) showAdvancedError(error);
    }).finally(() => {
      if (activeFeature === "translate" && featureVersion === activeFeatureVersion) {
        translationLanguagesReady = true;
        updateRunButton();
      }
    });
  }
  if (feature === "summarize" || feature === "translate") createAiResultControls(feature);

  if (feature === "html-to-pdf") {
    const printButton = document.createElement("button");
    printButton.type = "button";
    printButton.className = "signature-button";
    printButton.textContent = "Print preview to PDF";
    printButton.disabled = true;
    printButton.id = "pdf-advanced-print";
    printButton.addEventListener("click", () => {
      const frame = advancedPreview.querySelector("iframe");
      if (!frame?.contentWindow) {
        showAdvancedError(new Error("Choose an HTML file before printing."));
        return;
      }
      frame.contentWindow.focus();
      frame.contentWindow.print();
    });
    advancedSettings.append(printButton);
  }

  if (feature === "pdfa") {
    advancedStatus.textContent = "No conversion was made. This app cannot certify a standards-compliant PDF/A output.";
    advancedStatus.classList.add("is-warning");
  }
  advancedRunButton.hidden = feature === "html-to-pdf" || feature === "pdfa";
  advancedRunButton.textContent = feature === "sign" ? "Sign and download PDF →"
    : feature === "ocr" ? "Run OCR →"
      : feature === "workflow" ? "Run workflow →"
        : feature === "summarize" ? "Load model and summarize locally →"
          : feature === "translate" ? "Load model and translate locally →"
        : "Process and download →";
  updateRunButton();
}

async function addTranslationLanguageControls(featureVersion) {
  const { pdfAiLanguages } = await loadPdfAiCore();
  if (activeFeature !== "translate" || featureVersion !== activeFeatureVersion) return;
  for (const [id, labelText, selected] of [
    ["pdf-advanced-source-language", "PDF language", "en"],
    ["pdf-advanced-target-language", "Translate to", "es"]
  ]) {
    const label = document.createElement("label");
    label.className = "pdf-output-name";
    label.htmlFor = id;
    const title = document.createElement("span");
    title.textContent = labelText;
    const select = document.createElement("select");
    select.id = id;
    pdfAiLanguages.forEach(({ code, name }) => {
      const option = document.createElement("option");
      option.value = code;
      option.textContent = name;
      option.selected = code === selected;
      select.append(option);
    });
    select.addEventListener("change", () => {
      aiRequestVersion += 1;
      clearAiResult();
      updateRunButton();
    });
    label.append(title, select);
    advancedSettings.prepend(label);
  }
}

function createAiResultControls(feature) {
  const result = document.createElement("div");
  result.className = "pdf-output-name pdf-ai-output";
  const title = document.createElement("span");
  title.textContent = feature === "summarize" ? "Summary" : "Translated text";
  const output = document.createElement("textarea");
  output.id = "pdf-advanced-ai-result";
  output.rows = 12;
  output.readOnly = true;
  output.placeholder = "The result will appear here after processing.";
  output.setAttribute("aria-label", title.textContent);
  const download = document.createElement("button");
  download.type = "button";
  download.id = "pdf-advanced-ai-download";
  download.className = "signature-button";
  download.textContent = feature === "summarize" ? "Download summary" : "Download translation";
  download.disabled = true;
  download.addEventListener("click", () => {
    if (!output.value.trim()) return;
    downloadAdvancedBlob(new Blob([output.value], { type: "text/plain;charset=utf-8" }),
      `${safeName(selectedFiles[0]?.name ?? "document")}-${feature === "summarize" ? "summary" : "translation"}.txt`);
  });
  result.append(title, output, download);
  advancedSettings.append(result);
}

function clearAiResult() {
  const output = advancedSettings.querySelector("#pdf-advanced-ai-result");
  if (!output) return;
  output.value = "";
  const download = advancedSettings.querySelector("#pdf-advanced-ai-download");
  if (download) download.disabled = true;
}

async function loadPdfAiCore() {
  try {
    return await import("./pdf-ai-core.mjs");
  } catch {
    throw new Error("Could not load the local AI settings. Reload the page and try again.");
  }
}

function addTextInput(labelText, type, id, value = "") {
  const label = document.createElement("label");
  label.className = "pdf-output-name";
  label.htmlFor = id;
  const title = document.createElement("span");
  title.textContent = labelText;
  const input = document.createElement("input");
  input.id = id;
  input.type = type;
  input.value = value;
  if (type === "number") {
    input.min = id === "pdf-advanced-margin" ? "0" : "1";
    input.max = "9999";
    input.step = "1";
  }
  label.append(title, input);
  advancedSettings.append(label);
  input.addEventListener("input", updateRunButton);
  return input;
}

function createSignatureCanvas() {
  const label = document.createElement("label");
  label.className = "pdf-output-name";
  label.textContent = "Draw your signature";
  const canvas = document.createElement("canvas");
  canvas.className = "pdf-signature-canvas";
  canvas.width = 720;
  canvas.height = 220;
  canvas.setAttribute("aria-label", "Signature drawing area");
  label.append(canvas);
  advancedSettings.append(label);
  const actions = document.createElement("div");
  actions.className = "pdf-signature-actions";
  const clear = document.createElement("button");
  clear.type = "button";
  clear.className = "signature-button";
  clear.textContent = "Clear signature";
  clear.addEventListener("click", () => {
    signatureContext.clearRect(0, 0, canvas.width, canvas.height);
    signatureContext.strokeStyle = "#172f3b";
    updateRunButton();
  });
  actions.append(clear);
  advancedSettings.append(actions);
  signatureContext = canvas.getContext("2d");
  if (!signatureContext) throw new Error("Your browser could not create the signature pad.");
  signatureContext.strokeStyle = "#172f3b";
  signatureContext.lineWidth = 5;
  signatureContext.lineCap = "round";
  const point = (event) => {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * canvas.width / bounds.width,
      y: (event.clientY - bounds.top) * canvas.height / bounds.height
    };
  };
  canvas.addEventListener("pointerdown", (event) => {
    signatureIsDrawing = true;
    canvas.setPointerCapture(event.pointerId);
    const { x, y } = point(event);
    signatureContext.beginPath();
    signatureContext.moveTo(x, y);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!signatureIsDrawing) return;
    const { x, y } = point(event);
    signatureContext.lineTo(x, y);
    signatureContext.stroke();
    updateRunButton();
  });
  const endDrawing = () => {
    signatureIsDrawing = false;
    updateRunButton();
  };
  canvas.addEventListener("pointerup", endDrawing);
  canvas.addEventListener("pointercancel", endDrawing);
  canvas.addEventListener("pointerleave", endDrawing);
}

function updateRunButton() {
  if (activeFeature === "pdfa") return;
  const required = fileRequirements[activeFeature]?.length ?? 0;
  const filesReady = selectedFiles.length >= required
    && selectedFiles.slice(0, required).every(Boolean);
  const signatureReady = activeFeature !== "sign"
    || (advancedSettings.querySelector("canvas")?.toDataURL() !== blankSignatureDataUrl());
  const workflowReady = activeFeature !== "workflow"
    || advancedSettings.querySelector('[name="pdf-workflow-step"]:checked');
  const pageNumber = Number(document.querySelector("#pdf-advanced-page-start")?.value);
  const cropMargin = Number(document.querySelector("#pdf-advanced-margin")?.value);
  const signPage = Number(document.querySelector("#pdf-advanced-sign-page")?.value);
  const settingsReady = (activeFeature !== "page-numbers" || (Number.isInteger(pageNumber) && pageNumber > 0 && pageNumber <= 9999))
    && (activeFeature !== "crop" || (document.querySelector("#pdf-advanced-margin")?.value.trim() !== ""
      && Number.isFinite(cropMargin) && cropMargin >= 0))
    && (activeFeature !== "sign" || (Number.isInteger(signPage) && signPage > 0 && signPage <= 9999));
  if (activeFeature === "html-to-pdf") {
    const print = advancedSettings.querySelector("#pdf-advanced-print");
    if (print) print.disabled = !filesReady;
    return;
  }
  advancedRunButton.disabled = advancedProcessing || !filesReady || !signatureReady || !workflowReady || !settingsReady
    || (activeFeature === "translate" && !translationLanguagesReady);
}

let blankSignature;
function blankSignatureDataUrl() {
  if (!blankSignature) {
    blankSignature = document.createElement("canvas");
    blankSignature.width = 720;
    blankSignature.height = 220;
    blankSignature.getContext("2d");
  }
  return blankSignature.toDataURL();
}

advancedSettings.addEventListener("change", updateRunButton);

async function previewHtmlFile(file) {
  const source = await file.text();
  const parsed = new DOMParser().parseFromString(source, "text/html");
  parsed.querySelectorAll("script, iframe, object, embed, link, base, style, meta[http-equiv]").forEach((node) => node.remove());
  parsed.querySelectorAll("*").forEach((element) => {
    Array.from(element.attributes).forEach((attribute) => {
      if (/^on/i.test(attribute.name)) element.removeAttribute(attribute.name);
      if (attribute.name === "style") element.removeAttribute(attribute.name);
      if (["src", "href", "srcset"].includes(attribute.name)
        && /^(https?:|\/\/|javascript:|file:)/i.test(attribute.value.trim())) {
        element.removeAttribute(attribute.name);
      }
    });
  });
  let frame = advancedPreview.querySelector("iframe");
  if (!frame) {
    frame = document.createElement("iframe");
    frame.title = "Sanitized HTML print preview";
    frame.setAttribute("sandbox", "allow-modals");
    advancedPreview.append(frame);
  }
  frame.srcdoc = `<!doctype html>${parsed.documentElement.outerHTML}`;
  advancedPreview.hidden = false;
  updateRunButton();
}

async function runAdvancedTool() {
  if (advancedRunButton.disabled || !selectedFiles[0]) return;
  advancedRunButton.disabled = true;
  advancedProcessing = true;
  const featureVersion = activeFeatureVersion;
  const expectedAiRequestVersion = aiRequestVersion + (["summarize", "translate"].includes(activeFeature) ? 1 : 0);
  advancedStatus.textContent = "Processing locally…";
  advancedStatus.classList.remove("is-success", "is-warning");
  try {
    const file = selectedFiles[0];
    if (activeFeature === "compare") return await comparePdfFiles(selectedFiles[0], selectedFiles[1]);
    if (activeFeature === "pptx-to-pdf") return await convertPresentationToPdf(file);
    if (activeFeature === "xlsx-to-pdf") return await convertWorkbookToPdf(file);
    if (activeFeature === "workflow") return await runPdfWorkflow(file);
    if (activeFeature === "pdf-to-pptx") return await convertPdfToPowerPoint(file);
    if (activeFeature === "pdf-to-excel") return await convertPdfToExcel(file);
    if (activeFeature === "pdf-to-jpg") return await convertPdfToJpg(file);
    if (activeFeature === "summarize") return await runPdfAi("summarize");
    if (activeFeature === "translate") return await runPdfAi("translate");
    if (activeFeature === "markdown") return await convertPdfToMarkdown(file);
    if (activeFeature === "ocr") return await ocrPdf(file);
    if (activeFeature === "repair") return await rebuildPdfAsImages(file);
    if (activeFeature === "unlock") {
      return await rebuildPdfAsImages(file, document.querySelector("#pdf-advanced-password").value);
    }
    if (activeFeature === "page-numbers") return await numberPdfPages(file);
    if (activeFeature === "crop") return await cropPdf(file);
    if (activeFeature === "sign") return await signPdf(file);
  } catch (error) {
    if (featureVersion === activeFeatureVersion
      && (!["summarize", "translate"].includes(activeFeature) || expectedAiRequestVersion === aiRequestVersion)) {
      showAdvancedError(error);
    }
  } finally {
    advancedProcessing = false;
    updateRunButton();
  }
}

async function runPdfAi(feature) {
  const featureVersion = activeFeatureVersion;
  const requestVersion = ++aiRequestVersion;
  const file = selectedFiles[0];
  const output = advancedSettings.querySelector("#pdf-advanced-ai-result");
  if (!file || !output) throw new Error("Choose a PDF before starting.");
  clearAiResult();

  const { pdfAiModels, splitTextIntoChunks } = await loadPdfAiCore();
  const config = pdfAiModels[feature];
  const sourceLanguage = document.querySelector("#pdf-advanced-source-language")?.value;
  const targetLanguage = document.querySelector("#pdf-advanced-target-language")?.value;
  if (feature === "translate" && sourceLanguage === targetLanguage) {
    throw new Error("Choose two different languages.");
  }

  advancedStatus.textContent = "Extracting selectable PDF text locally…";
  const pages = await extractPdfPages(file);
  const text = pages.map((page) => page.trim()).filter(Boolean).join("\n\n").trim();
  if (!text) {
    throw new Error("No selectable text was found. Run OCR on scanned pages first, then use a text-based PDF.");
  }
  if (text.length > config.maxCharacters) {
    throw new Error(`This tool supports up to ${config.maxCharacters.toLocaleString()} extracted characters. Split the PDF into smaller files and try again.`);
  }
  if (featureVersion !== activeFeatureVersion || requestVersion !== aiRequestVersion) return;

  advancedStatus.textContent = `Preparing the local model. First use may download about ${feature === "summarize" ? "300 MB" : "650 MB"}…`;
  const runtime = await loadTransformersRuntime();
  const model = await getAiPipeline(config, runtime);
  if (featureVersion !== activeFeatureVersion || requestVersion !== aiRequestVersion) return;
  const chunks = splitTextIntoChunks(text, config.chunkCharacters);
  let result;
  if (feature === "summarize") {
    result = await summarizePdfChunks(model, chunks, splitTextIntoChunks, config.chunkCharacters, featureVersion, requestVersion);
  } else {
    result = await translatePdfChunks(model, chunks, sourceLanguage, targetLanguage, featureVersion, requestVersion);
  }
  if (featureVersion !== activeFeatureVersion || requestVersion !== aiRequestVersion) return;
  output.value = result;
  advancedSettings.querySelector("#pdf-advanced-ai-download").disabled = !result.trim();
  finishAdvanced(feature === "summarize"
    ? `Summarized ${text.length.toLocaleString()} characters from ${pages.length} pages.`
    : `Translated ${text.length.toLocaleString()} characters from ${pages.length} pages.`);
}

async function loadTransformersRuntime() {
  if (!transformersRuntimePromise) {
    transformersRuntimePromise = import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2")
      .catch(() => {
        transformersRuntimePromise = undefined;
        throw new Error("Could not load Transformers.js from jsDelivr. Check your connection and try again.");
      });
  }
  return transformersRuntimePromise;
}

async function getAiPipeline(config, runtime) {
  const key = config.model;
  if (!aiPipelinePromises.has(key)) {
    const pending = runtime.pipeline(config.task, key, {
      revision: config.revision,
      dtype: "q8",
      progress_callback: (progress) => {
        const modelFeature = config.task === "summarization" ? "summarize" : "translate";
        if (activeFeature !== modelFeature || !selectedFiles[0]) return;
        const file = progress.file ? ` ${progress.file}` : "";
        if (progress.status === "progress" && Number.isFinite(progress.progress)) {
          advancedStatus.textContent = `Downloading local model${file} — ${Math.round(progress.progress)}%…`;
        } else if (progress.status === "download" || progress.status === "initiate") {
          advancedStatus.textContent = `Downloading local model${file}. The first download may take several minutes…`;
        } else if (progress.status === "ready") {
          advancedStatus.textContent = "Local model ready. Processing…";
        }
      }
    }).catch((error) => {
      aiPipelinePromises.delete(key);
      throw new Error(`Could not prepare the on-device AI model. Check your connection, browser storage, and available memory, then retry. ${error instanceof Error ? error.message : ""}`.trim());
    });
    aiPipelinePromises.set(key, pending);
  }
  return aiPipelinePromises.get(key);
}

async function summarizePdfChunks(model, chunks, splitTextIntoChunks, chunkCharacters, featureVersion, requestVersion) {
  let pending = chunks;
  let pass = 1;
  while (pending.length) {
    const summaries = [];
    for (const [index, chunk] of pending.entries()) {
      if (featureVersion !== activeFeatureVersion || requestVersion !== aiRequestVersion) return "";
      advancedStatus.textContent = pass === 1
        ? `Summarizing section ${index + 1} of ${pending.length}…`
        : `Combining summary section ${index + 1} of ${pending.length}…`;
      const wordCount = chunk.split(/\s+/).length;
      const minimum = Math.min(20, Math.max(6, Math.floor(wordCount * 0.12)));
      const maximum = Math.min(120, Math.max(minimum + 20, Math.floor(wordCount * 0.48)));
      const generated = await model(chunk, { min_length: minimum, max_length: maximum, do_sample: false });
      summaries.push(generated[0]?.summary_text?.trim() ?? "");
    }
    const combined = summaries.filter(Boolean).join("\n\n");
    if (!combined) throw new Error("The summarization model did not return any text. Please retry.");
    pending = splitTextIntoChunks(combined, chunkCharacters);
    if (pending.length <= 1) return pending[0] ?? combined;
    pass += 1;
    if (pass > 6) break;
  }
  return pending.join("\n\n");
}

async function translatePdfChunks(model, chunks, sourceLanguage, targetLanguage, featureVersion, requestVersion) {
  const translated = [];
  for (const [index, chunk] of chunks.entries()) {
    if (featureVersion !== activeFeatureVersion || requestVersion !== aiRequestVersion) return "";
    advancedStatus.textContent = `Translating section ${index + 1} of ${chunks.length}…`;
    const generated = await model(chunk, {
      src_lang: sourceLanguage,
      tgt_lang: targetLanguage,
      max_new_tokens: 1024,
      do_sample: false
    });
    const text = generated[0]?.translation_text?.trim();
    if (!text) throw new Error(`The translation model returned no text for section ${index + 1}. Please retry.`);
    translated.push(text);
  }
  return translated.join("\n\n");
}

async function comparePdfFiles(leftFile, rightFile) {
  const left = await extractPdfPages(leftFile);
  const right = await extractPdfPages(rightFile);
  const total = Math.max(left.length, right.length);
  const lines = [];
  let differences = 0;
  for (let index = 0; index < total; index += 1) {
    const before = normalizePdfText(left[index] ?? "");
    const after = normalizePdfText(right[index] ?? "");
    if (before === after) continue;
    differences += 1;
    lines.push(`## Page ${index + 1}`, "", "### Original", before || "(No selectable text)", "", "### Revised", after || "(No selectable text)", "");
  }
  const report = differences
    ? `# PDF comparison\n\n${differences} page(s) differ.\n\n${lines.join("\n")}`
    : "# PDF comparison\n\nNo selectable text differences found.";
  downloadAdvancedBlob(new Blob([report], { type: "text/markdown;charset=utf-8" }), "pdf-comparison.md");
  finishAdvanced(`Compared ${total} pages. ${differences} page(s) differ.`);
}

async function convertPdfToJpg(file) {
  const pdf = await loadPdf(file);
  try {
    const Zip = await loadGlobal("JSZip", "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js");
    const archive = new Zip();
    for (let number = 1; number <= pdf.numPages; number += 1) {
      advancedStatus.textContent = `Rendering page ${number} of ${pdf.numPages}…`;
      const page = await pdf.getPage(number);
      const viewport = page.getViewport({ scale: Math.min(2, 2400 / Math.max(page.view[2], page.view[3])) });
      const canvas = makeCanvas(viewport.width, viewport.height);
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      const blob = await canvasBlob(canvas, "image/jpeg", 0.9);
      archive.file(`${safeName(file.name)}-page-${String(number).padStart(3, "0")}.jpg`, blob);
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
    }
    downloadAdvancedBlob(await archive.generateAsync({ type: "blob" }), `${safeName(file.name)}-jpg-pages.zip`);
    finishAdvanced(`Created JPG images for ${pdf.numPages} pages.`);
  } finally {
    await pdf.destroy();
  }
}

async function convertPdfToPowerPoint(file) {
  const pdf = await loadPdf(file);
  try {
    const pptxGlobal = await loadGlobal("pptxgen", "https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js");
    const presentation = new pptxGlobal();
    presentation.layout = "LAYOUT_WIDE";
    for (let number = 1; number <= pdf.numPages; number += 1) {
      advancedStatus.textContent = `Preparing slide ${number} of ${pdf.numPages}…`;
      const page = await pdf.getPage(number);
      const viewport = page.getViewport({ scale: Math.min(2, 2400 / Math.max(page.view[2], page.view[3])) });
      const canvas = makeCanvas(viewport.width, viewport.height);
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      const slide = presentation.addSlide();
      const slideWidth = 13.333;
      const slideHeight = 7.5;
      const scale = Math.min(slideWidth / viewport.width, slideHeight / viewport.height);
      const imageWidth = viewport.width * scale;
      const imageHeight = viewport.height * scale;
      slide.addImage({
        data: canvas.toDataURL("image/png"),
        x: (slideWidth - imageWidth) / 2,
        y: (slideHeight - imageHeight) / 2,
        w: imageWidth,
        h: imageHeight
      });
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
    }
    const blob = await presentation.write({ outputType: "blob" });
    downloadAdvancedBlob(blob, `${safeName(file.name)}.pptx`);
    finishAdvanced(`Created ${pdf.numPages} image-based slides. Text is not editable.`);
  } finally {
    await pdf.destroy();
  }
}

async function convertPdfToExcel(file) {
  const pages = await extractPdfPages(file);
  const XLSX = await loadGlobal("XLSX", "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js");
  const workbook = XLSX.utils.book_new();
  pages.forEach((text, index) => {
    const lines = text.split(/\r?\n/).filter((line) => line.trim());
    const worksheet = XLSX.utils.aoa_to_sheet([["Extracted page text"], ...lines.map((line) => [line])]);
    XLSX.utils.book_append_sheet(workbook, worksheet, `Page ${index + 1}`.slice(0, 31));
  });
  const output = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  downloadAdvancedBlob(new Blob([output], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
    `${safeName(file.name)}.xlsx`);
  finishAdvanced("Exported selectable PDF text. Table structure may need manual cleanup.");
}

async function convertPresentationToPdf(file) {
  const Zip = await loadGlobal("JSZip", "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js");
  const archive = await Zip.loadAsync(file);
  const slides = Object.keys(archive.files).filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((left, right) => Number(left.match(/slide(\d+)/)[1]) - Number(right.match(/slide(\d+)/)[1]));
  if (!slides.length) throw new Error("No slides were found in this PowerPoint file.");
  const pdf = await createTextPdf();
  for (const [index, path] of slides.entries()) {
    const xml = new DOMParser().parseFromString(await archive.file(path).async("text"), "application/xml");
    const text = Array.from(xml.getElementsByTagNameNS("*", "t"), (node) => node.textContent).filter(Boolean);
    await drawPdfTextPage(pdf, text.length ? text : ["(No text on this slide)"], `Slide ${index + 1}`);
  }
  const blob = new Blob([await pdf.save()], { type: "application/pdf" });
  downloadAdvancedBlob(blob, `${safeName(file.name)}.pdf`);
  finishAdvanced(`Exported text from ${slides.length} slides. Layout, images, charts and animations are not retained.`);
}

async function convertWorkbookToPdf(file) {
  const XLSX = await loadGlobal("XLSX", "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js");
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  if (!workbook.SheetNames.length) throw new Error("No worksheets were found in this workbook.");
  const pdf = await createTextPdf();
  for (const name of workbook.SheetNames) {
    const worksheet = workbook.Sheets[name];
    const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: false, defval: "" });
    const lines = rows.map((row) => row.map((cell) => String(cell)).filter(Boolean).join(" | ")).filter(Boolean);
    await drawPdfTextPage(pdf, lines.length ? lines : ["(This worksheet is empty)"], name);
  }
  downloadAdvancedBlob(new Blob([await pdf.save()], { type: "application/pdf" }), `${safeName(file.name)}.pdf`);
  finishAdvanced("Exported worksheet values. This basic export does not retain spreadsheet styling or print settings.");
}

async function convertPdfToMarkdown(file) {
  const pages = await extractPdfPages(file);
  const markdown = pages.map((text, index) => `## Page ${index + 1}\n\n${text.trim() || "_No selectable text found._"}`).join("\n\n---\n\n");
  downloadAdvancedBlob(new Blob([markdown], { type: "text/markdown;charset=utf-8" }), `${safeName(file.name)}.md`);
  finishAdvanced(`Exported text from ${pages.length} pages.`);
}

async function ocrPdf(file) {
  if (!window.KaiOcr) throw new Error("The on-device OCR module is unavailable. Reload the page and try again.");
  const pdf = await loadPdf(file);
  try {
    const pages = [];
    for (let number = 1; number <= pdf.numPages; number += 1) {
      advancedStatus.textContent = `Recognizing page ${number} of ${pdf.numPages}…`;
      const page = await pdf.getPage(number);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = makeCanvas(viewport.width, viewport.height);
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      const result = await window.KaiOcr.recognize(canvas, (progress) => {
        if (progress.status === "recognizing text") {
          advancedStatus.textContent = `Recognizing page ${number} of ${pdf.numPages} (${Math.round(progress.progress * 100)}%)…`;
        }
      });
      pages.push(`## Page ${number}\n\n${result.data.text.trim()}`);
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
    }
    downloadAdvancedBlob(new Blob([pages.join("\n\n")], { type: "text/plain;charset=utf-8" }), `${safeName(file.name)}-ocr.txt`);
    finishAdvanced(`Recognized English text on ${pdf.numPages} pages.`);
  } finally {
    await pdf.destroy();
  }
}

async function rebuildPdfAsImages(file, password) {
  const pdf = await loadPdf(file, password);
  try {
    const PDFLib = await loadPdfLibAdvanced();
    const output = await PDFLib.PDFDocument.create();
    for (let number = 1; number <= pdf.numPages; number += 1) {
      advancedStatus.textContent = `Rebuilding page ${number} of ${pdf.numPages}…`;
      const page = await pdf.getPage(number);
      const viewport = page.getViewport({ scale: Math.min(2, 2400 / Math.max(page.view[2], page.view[3])) });
      const canvas = makeCanvas(viewport.width, viewport.height);
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      const image = await output.embedJpg(await (await canvasBlob(canvas, "image/jpeg", 0.94)).arrayBuffer());
      const pageSize = page.getViewport({ scale: 1 });
      const target = output.addPage([pageSize.width, pageSize.height]);
      target.drawImage(image, { x: 0, y: 0, width: pageSize.width, height: pageSize.height });
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
    }
    downloadAdvancedBlob(new Blob([await output.save()], { type: "application/pdf" }),
      `${safeName(file.name)}-${password ? "unlocked" : "repaired"}.pdf`);
    finishAdvanced(password
      ? "Created an unprotected visual copy. The output is image-based and not text-searchable."
      : "Rebuilt readable pages as images. The output is not text-searchable.");
  } finally {
    await pdf.destroy();
  }
}

async function numberPdfPages(file) {
  const { PDFLib, pdf } = await loadBoundedPdfLibDocument(file);
  const font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
  const start = Number(document.querySelector("#pdf-advanced-page-start").value);
  pdf.getPages().forEach((page, index) => {
    const number = String(start + index);
    const { width } = page.getSize();
    const size = 10;
    const textWidth = font.widthOfTextAtSize(number, size);
    page.drawText(number, { x: (width - textWidth) / 2, y: 18, size, font, color: PDFLib.rgb(0.25, 0.25, 0.3) });
  });
  downloadAdvancedBlob(new Blob([await pdf.save()], { type: "application/pdf" }), `${safeName(file.name)}-numbered.pdf`);
  finishAdvanced(`Added page numbers to ${pdf.getPageCount()} pages.`);
}

async function cropPdf(file) {
  const { PDFLib, pdf } = await loadBoundedPdfLibDocument(file);
  const margin = Number(document.querySelector("#pdf-advanced-margin").value);
  if (!Number.isFinite(margin) || margin < 0) throw new Error("Crop margin must be zero or a positive number of points.");
  for (const page of pdf.getPages()) {
    const { width, height } = page.getSize();
    if (margin * 2 >= Math.min(width, height)) throw new Error("The crop margin is too large for at least one page.");
    page.setCropBox(margin, margin, width - margin * 2, height - margin * 2);
  }
  downloadAdvancedBlob(new Blob([await pdf.save()], { type: "application/pdf" }), `${safeName(file.name)}-cropped.pdf`);
  finishAdvanced(`Applied a ${margin}-point crop margin to ${pdf.getPageCount()} pages.`);
}

async function signPdf(file) {
  const canvas = advancedSettings.querySelector("canvas");
  if (!canvas || canvas.toDataURL() === blankSignatureDataUrl()) throw new Error("Draw your signature before downloading.");
  const { pdf } = await loadBoundedPdfLibDocument(file);
  const pageNumber = Number(document.querySelector("#pdf-advanced-sign-page").value);
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > pdf.getPageCount()) {
    throw new Error(`Choose a page from 1 to ${pdf.getPageCount()}.`);
  }
  const image = await pdf.embedPng(canvas.toDataURL("image/png"));
  const page = pdf.getPage(pageNumber - 1);
  const { width, height } = page.getSize();
  const imageWidth = Math.min(180, width * 0.4);
  const imageHeight = imageWidth * image.height / image.width;
  page.drawImage(image, { x: width - imageWidth - 36, y: 36, width: imageWidth, height: imageHeight });
  downloadAdvancedBlob(new Blob([await pdf.save()], { type: "application/pdf" }), `${safeName(file.name)}-signed.pdf`);
  finishAdvanced(`Added your drawn signature to page ${pageNumber}. This is not a certificate-backed digital signature.`);
}

async function runPdfWorkflow(file) {
  const steps = Array.from(advancedSettings.querySelectorAll('[name="pdf-workflow-step"]:checked'), (input) => input.value);
  if (!steps.length) throw new Error("Select at least one workflow step.");
  const PDFLib = await loadPdfLibAdvanced();
  let bytes = new Uint8Array(await file.arrayBuffer());
  const inputPdf = await PDFLib.PDFDocument.load(bytes);
  if (inputPdf.getPageCount() > maxAdvancedPdfPages) {
    throw new Error(`This tool supports PDFs with up to ${maxAdvancedPdfPages} pages.`);
  }
  for (const [index, step] of steps.entries()) {
    advancedStatus.textContent = `Running step ${index + 1} of ${steps.length}…`;
    if (step === "compress") {
      const pdf = await PDFLib.PDFDocument.load(bytes);
      bytes = await pdf.save({ useObjectStreams: true });
    } else if (step === "numbers") {
      const pdf = await PDFLib.PDFDocument.load(bytes);
      const font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
      pdf.getPages().forEach((page, pageIndex) => {
        const label = String(pageIndex + 1);
        const { width } = page.getSize();
        page.drawText(label, { x: (width - font.widthOfTextAtSize(label, 10)) / 2, y: 18, size: 10, font });
      });
      bytes = await pdf.save();
    } else if (step === "watermark") {
      const label = document.querySelector("#pdf-advanced-watermark").value.trim();
      if (!label) throw new Error("Enter watermark text before running the workflow.");
      const pdf = await PDFLib.PDFDocument.load(bytes);
      const font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
      pdf.getPages().forEach((page) => {
        const { width, height } = page.getSize();
        page.drawText(label, { x: 30, y: height / 2, size: 28, font, color: PDFLib.rgb(.45, .45, .5), opacity: .2 });
      });
      bytes = await pdf.save();
    } else if (step === "resize") {
      const source = await PDFLib.PDFDocument.load(bytes);
      const embedded = await source.embedPdf(bytes, source.getPageIndices());
      const output = await PDFLib.PDFDocument.create();
      embedded.forEach((embeddedPage) => {
        const landscape = embeddedPage.width > embeddedPage.height;
        const pageWidth = landscape ? 841.89 : 595.28;
        const pageHeight = landscape ? 595.28 : 841.89;
        const scale = Math.min(pageWidth / embeddedPage.width, pageHeight / embeddedPage.height);
        const page = output.addPage([pageWidth, pageHeight]);
        page.drawPage(embeddedPage, { x: (pageWidth - embeddedPage.width * scale) / 2,
          y: (pageHeight - embeddedPage.height * scale) / 2, width: embeddedPage.width * scale, height: embeddedPage.height * scale });
      });
      bytes = await output.save();
    }
  }
  downloadAdvancedBlob(new Blob([bytes], { type: "application/pdf" }), `${safeName(file.name)}-workflow.pdf`);
  finishAdvanced(`Completed ${steps.length} workflow step${steps.length === 1 ? "" : "s"}.`);
}

async function loadBoundedPdfLibDocument(file) {
  const PDFLib = await loadPdfLibAdvanced();
  const pdf = await PDFLib.PDFDocument.load(await file.arrayBuffer());
  if (pdf.getPageCount() > maxAdvancedPdfPages) {
    throw new Error(`This tool supports PDFs with up to ${maxAdvancedPdfPages} pages.`);
  }
  return { PDFLib, pdf };
}

async function extractPdfPages(file) {
  const pdf = await loadPdf(file);
  const pages = [];
  try {
    for (let number = 1; number <= pdf.numPages; number += 1) {
      advancedStatus.textContent = `Extracting text from page ${number} of ${pdf.numPages}…`;
      const page = await pdf.getPage(number);
      try {
        const content = await page.getTextContent();
        const items = content.items.filter((item) => typeof item.str === "string" && item.str.trim())
          .sort((left, right) => right.transform[5] - left.transform[5] || left.transform[4] - right.transform[4]);
        const lines = [];
        for (const item of items) {
          const previous = lines[lines.length - 1];
          if (!previous || Math.abs(previous.y - item.transform[5]) > 4) {
            lines.push({ y: item.transform[5], x: item.transform[4], text: item.str });
          } else {
            if (item.transform[4] - previous.endX > 3 && !previous.text.endsWith(" ")) previous.text += " ";
            previous.text += item.str;
          }
          const line = lines[lines.length - 1];
          line.endX = item.transform[4] + (item.width || 0);
        }
        pages.push(lines.map((line) => line.text).join("\n"));
      } finally {
        page.cleanup();
      }
    }
  } finally {
    await pdf.destroy();
  }
  return pages;
}

async function loadPdf(file, password) {
  const pdfjs = await loadPdfJsAdvanced();
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), ...(password ? { password } : {}) });
  try {
    const pdf = await task.promise;
    if (pdf.numPages > maxAdvancedPdfPages) {
      throw new Error(`This tool supports PDFs with up to ${maxAdvancedPdfPages} pages.`);
    }
    return pdf;
  } catch (error) {
    await task.destroy();
    if (error?.name === "PasswordException") throw new Error("The PDF password is incorrect or the document requires a password.");
    throw error;
  }
}

async function loadPdfJsAdvanced() {
  const pdfjs = await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
  return pdfjs;
}

async function loadPdfLibAdvanced() {
  return loadGlobal("PDFLib", "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js");
}

async function loadGlobal(name, source) {
  if (window[name]) return window[name];
  if (!libraryPromises.has(name)) {
    libraryPromises.set(name, new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = source;
      script.onload = () => window[name] ? resolve(window[name]) : reject(new Error(`The ${name} library did not initialize.`));
      script.onerror = () => reject(new Error(`Could not load ${name}. Check your connection and try again.`));
      document.head.append(script);
    }).catch((error) => {
      libraryPromises.delete(name);
      throw error;
    }));
  }
  return libraryPromises.get(name);
}

async function createTextPdf() {
  const PDFLib = await loadPdfLibAdvanced();
  const pdf = await PDFLib.PDFDocument.create();
  pdf.kaiFont = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
  return pdf;
}

async function drawPdfTextPage(pdf, textLines, heading) {
  const pageWidth = 612;
  const pageHeight = 792;
  let page = pdf.addPage([pageWidth, pageHeight]);
  const font = pdf.kaiFont;
  let y = pageHeight - 40;
  const wrap = (text, max = 88) => {
    const words = String(text).replace(/[^\x20-\x7E]/g, "?").split(/\s+/);
    const lines = [];
    let line = "";
    words.forEach((word) => {
      const candidate = line ? `${line} ${word}` : word;
      if (candidate.length > max && line) {
        lines.push(line);
        line = word;
      } else line = candidate;
    });
    if (line) lines.push(line);
    return lines;
  };
  page.drawText(String(heading).replace(/[^\x20-\x7E]/g, "?").slice(0, 90), { x: 36, y, size: 16, font });
  y -= 30;
  for (const original of textLines) {
    for (const line of wrap(original)) {
      if (y < 38) {
        page = pdf.addPage([pageWidth, pageHeight]);
        y = pageHeight - 40;
      }
      page.drawText(line.slice(0, 100), { x: 36, y, size: 10, font });
      y -= 14;
    }
  }
}

function normalizePdfText(text) {
  return text.replace(/\s+/g, " ").trim();
}

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(width));
  canvas.height = Math.max(1, Math.ceil(height));
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Could not create a page image.");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

function canvasBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not encode the PDF page image.")), type, quality);
  });
}

function downloadAdvancedBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
  void import("./file-optimizer.mjs").then(({ addFileOptimizationOption }) => {
    addFileOptimizationOption(advancedStatus, blob, filename);
  }).catch((error) => {
    advancedStatus.textContent += ` Optional file optimization is unavailable: ${error instanceof Error ? error.message : "reload the page and try again."}`;
  });
}

function safeName(filename) {
  return filename.replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]+/g, "-").slice(0, 90) || "document";
}

function finishAdvanced(message) {
  advancedStatus.textContent = message;
  advancedStatus.classList.add("is-success");
}

function showAdvancedError(error) {
  advancedStatus.textContent = error instanceof Error ? error.message : "The PDF operation failed.";
  advancedStatus.classList.remove("is-success");
}
