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
  summarize: "Summarize selectable text from a PDF or enter/paste text. Text is sent to the configured AI service only after consent.",
  translate: "Translate selectable PDF text with the configured AI service after consent. The PDF itself stays on your device."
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
  summarize: [{ label: "PDF file", accept: ".pdf,application/pdf" }],
  translate: [{ label: "PDF file", accept: ".pdf,application/pdf" }],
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
let pendingAiVersion = null;
let translationLanguagesReady = true;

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
      label.append(input, filename, hint, picker);
      advancedFiles.append(label);
      input.addEventListener("change", () => {
        const aiFeature = feature === "summarize" || feature === "translate";
        if (aiFeature) {
          aiRequestVersion += 1;
          clearAiResult();
        }
        const file = input.files?.[0];
        const invalidPdf = aiFeature && file && !isPdfFile(file);
        if (invalidPdf || file?.size > maxAdvancedFileBytes) {
          selectedFiles[index] = undefined;
          input.value = "";
          filename.textContent = `Choose ${requirement.label}`;
          advancedStatus.textContent = invalidPdf ? "Choose a PDF file." : `${file.name} exceeds the 100 MB per-file limit.`;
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

  if (feature === "summarize") createSummaryInputControls();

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
    void addTranslationLanguageControls(featureVersion).catch(showAdvancedError).finally(() => {
      if (activeFeature === "translate" && featureVersion === activeFeatureVersion) {
        translationLanguagesReady = true;
        updateRunButton();
      }
    });
  }
  if (feature === "summarize" || feature === "translate") {
    createAiPrivacyConsent();
    createAiResultControls(feature);
  }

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
        : feature === "summarize" ? "Summarize →"
          : feature === "translate" ? "Translate PDF text →"
            : "Process and download →";
  updateRunButton();
}

function createSummaryInputControls() {
  const sourceLabel = document.createElement("label");
  sourceLabel.className = "pdf-output-name";
  sourceLabel.htmlFor = "pdf-advanced-summary-source";
  const sourceTitle = document.createElement("span");
  sourceTitle.textContent = "Input source";
  const source = document.createElement("select");
  source.id = "pdf-advanced-summary-source";
  for (const [value, label] of [["pdf", "PDF file"], ["text", "Enter or paste text"]]) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    source.append(option);
  }
  sourceLabel.append(sourceTitle, source);
  advancedControls.append(sourceLabel);

  const textLabel = document.createElement("label");
  textLabel.className = "pdf-output-name pdf-ai-input";
  textLabel.htmlFor = "pdf-advanced-summary-text";
  textLabel.hidden = true;
  const textTitle = document.createElement("span");
  textTitle.textContent = "Text to summarize (30,000 character limit)";
  const textarea = document.createElement("textarea");
  textarea.id = "pdf-advanced-summary-text";
  textarea.rows = 10;
  textarea.maxLength = 30_000;
  textarea.placeholder = "Paste the text you want summarized.";
  const hint = document.createElement("small");
  hint.textContent = "0 / 30,000 characters. Your text is sent only after you give consent.";
  textLabel.append(textTitle, textarea, hint);
  advancedFiles.append(textLabel);

  const pdfPicker = advancedFiles.querySelector(".file-picker");
  source.addEventListener("change", () => {
    aiRequestVersion += 1;
    clearAiResult();
    pdfPicker.hidden = source.value === "text";
    textLabel.hidden = source.value !== "text";
    const consent = advancedSettings.querySelector("#pdf-advanced-ai-consent");
    if (consent) consent.checked = false;
    updateSummaryConsentText();
    updateRunButton();
  });
  textarea.addEventListener("input", () => {
    aiRequestVersion += 1;
    clearAiResult();
    hint.textContent = `${textarea.value.length.toLocaleString()} / 30,000 characters. Your text is sent only after you give consent.`;
    updateRunButton();
  });
}

async function addTranslationLanguageControls(featureVersion) {
  const {pdfAiLanguages} = await import("./pdf-ai-core.mjs");
  if (activeFeature !== "translate" || featureVersion !== activeFeatureVersion) return;
  for (const [id, labelText, selected] of [
    ["pdf-advanced-source-language", "PDF language", "en"],
    ["pdf-advanced-target-language", "Translate to", "te"]
  ]) {
    const label = document.createElement("label");
    label.className = "pdf-output-name";
    label.htmlFor = id;
    const title = document.createElement("span");
    title.textContent = labelText;
    const select = document.createElement("select");
    select.id = id;
    for (const {code, name} of pdfAiLanguages) {
      const option = document.createElement("option");
      option.value = code;
      option.textContent = name;
      option.selected = code === selected;
      select.append(option);
    }
    select.addEventListener("change", () => {
      aiRequestVersion += 1;
      clearAiResult();
      updateRunButton();
    });
    label.append(title, select);
    advancedSettings.prepend(label);
  }
}

function createAiPrivacyConsent() {
  const label = document.createElement("label");
  label.className = "pdf-ai-consent";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.id = "pdf-advanced-ai-consent";
  const text = document.createElement("span");
  text.className = "pdf-ai-consent-text";
  label.append(checkbox, text);
  advancedSettings.append(label);
  updateSummaryConsentText();
  checkbox.addEventListener("change", () => {
    aiRequestVersion += 1;
    if (pendingAiVersion !== null) advancedStatus.textContent = "";
    updateRunButton();
  });
}

function updateSummaryConsentText() {
  const text = advancedSettings.querySelector(".pdf-ai-consent-text");
  if (!text) return;
  const textMode = activeFeature === "summarize"
    && advancedControls.querySelector("#pdf-advanced-summary-source")?.value === "text";
  text.textContent = textMode
    ? "I agree to send the text I entered to the AI service configured for this site."
    : "I agree to send extracted PDF text to the AI service configured for this site. The PDF file is not uploaded.";
}

function createAiResultControls(feature) {
  const result = document.createElement("label");
  result.className = "pdf-output-name pdf-ai-output";
  result.htmlFor = "pdf-advanced-ai-result";
  const title = document.createElement("span");
  title.textContent = feature === "summarize" ? "Summary" : "Translated text";
  const output = document.createElement("textarea");
  output.id = "pdf-advanced-ai-result";
  output.rows = 12;
  output.readOnly = true;
  output.placeholder = "The result will appear here after processing.";
  result.append(title, output);
  advancedSettings.append(result);

  const download = document.createElement("button");
  download.type = "button";
  download.id = "pdf-advanced-ai-download";
  download.className = "signature-button";
  download.textContent = feature === "summarize" ? "Download summary" : "Download translation";
  download.disabled = true;
  download.addEventListener("click", () => {
    if (!output.value) return;
    const file = selectedFiles[0];
    const suffix = feature === "summarize" ? "summary" : "translation";
    const textMode = feature === "summarize"
      && advancedControls.querySelector("#pdf-advanced-summary-source")?.value === "text";
    downloadAdvancedBlob(new Blob([output.value], {type: "text/plain;charset=utf-8"}),
      `${safeName(textMode ? "text" : file?.name ?? "document")}-${suffix}.txt`);
  });
  advancedSettings.append(download);
}

function clearAiResult() {
  advancedStatus.textContent = "";
  advancedStatus.classList.remove("is-warning", "is-success");
  const output = advancedSettings.querySelector("#pdf-advanced-ai-result");
  const download = advancedSettings.querySelector("#pdf-advanced-ai-download");
  if (output) output.value = "";
  if (download) download.disabled = true;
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
  const textMode = activeFeature === "summarize"
    && advancedControls.querySelector("#pdf-advanced-summary-source")?.value === "text";
  const summaryText = advancedFiles.querySelector("#pdf-advanced-summary-text")?.value ?? "";
  const filesReady = textMode
    ? Boolean(summaryText.trim()) && summaryText.length <= 30_000
    : selectedFiles.length >= required
    && selectedFiles.slice(0, required).every(Boolean);
  const signatureReady = activeFeature !== "sign"
    || (advancedSettings.querySelector("canvas")?.toDataURL() !== blankSignatureDataUrl());
  const workflowReady = activeFeature !== "workflow"
    || advancedSettings.querySelector('[name="pdf-workflow-step"]:checked');
  const aiFeature = activeFeature === "summarize" || activeFeature === "translate";
  const aiConsentReady = !aiFeature || advancedSettings.querySelector("#pdf-advanced-ai-consent")?.checked;
  const aiLanguagesReady = activeFeature !== "translate" || translationLanguagesReady;
  const pageNumber = Number(document.querySelector("#pdf-advanced-page-start")?.value);
  const cropMargin = Number(document.querySelector("#pdf-advanced-margin")?.value);
  const signPage = Number(document.querySelector("#pdf-advanced-sign-page")?.value);
  const settingsReady = (activeFeature !== "page-numbers" || (Number.isInteger(pageNumber) && pageNumber > 0))
    && (activeFeature !== "crop" || (Number.isFinite(cropMargin) && cropMargin >= 0))
    && (activeFeature !== "sign" || (Number.isInteger(signPage) && signPage > 0));
  if (activeFeature === "html-to-pdf") {
    const print = advancedSettings.querySelector("#pdf-advanced-print");
    if (print) print.disabled = !filesReady;
    return;
  }
  advancedRunButton.disabled = (aiFeature && pendingAiVersion === aiRequestVersion)
    || !filesReady || !signatureReady || !workflowReady || !settingsReady
    || !aiConsentReady || !aiLanguagesReady;
  if (activeFeature === "summarize" && pendingAiVersion !== aiRequestVersion) {
    advancedRunButton.textContent = textMode ? "Summarize entered text →" : "Summarize PDF text →";
  }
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
  const manualSummary = activeFeature === "summarize"
    && advancedControls.querySelector("#pdf-advanced-summary-source")?.value === "text";
  if (advancedRunButton.disabled || (!selectedFiles[0] && !manualSummary)) return;
  const aiFeature = activeFeature === "summarize" || activeFeature === "translate";
  const requestVersion = aiRequestVersion;
  advancedRunButton.disabled = true;
  advancedProcessing = true;
  const featureVersion = activeFeatureVersion;
  const expectedAiRequestVersion = aiRequestVersion + (["summarize", "translate"].includes(activeFeature) ? 1 : 0);
  advancedStatus.textContent = "Processing locally…";
  advancedStatus.classList.remove("is-success", "is-warning");
  try {
    const file = selectedFiles[0];
    if (aiFeature) {
      pendingAiVersion = requestVersion;
      const text = manualSummary ? advancedFiles.querySelector("#pdf-advanced-summary-text").value : undefined;
      return await runPdfAi(activeFeature, file, requestVersion, text);
    }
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
    if (!aiFeature || requestVersion === aiRequestVersion) showAdvancedError(error);
  } finally {
    if (aiFeature && pendingAiVersion === requestVersion) pendingAiVersion = null;
    updateRunButton();
  }
}

async function runPdfAi(feature, file, requestVersion, suppliedText) {
  const pages = suppliedText === undefined ? await readPdfPageTexts(file) : [];
  const text = (suppliedText ?? pages.join("\n\n")).trim();
  const {pdfAiModels} = await import("./pdf-ai-core.mjs");
  if (requestVersion !== aiRequestVersion || !advancedSettings.querySelector("#pdf-advanced-ai-consent")?.checked) return;
  if (!text) {
    throw new Error(suppliedText === undefined
      ? "No selectable text was found. Run OCR on scanned pages first."
      : "Enter some text to summarize.");
  }
  if (text.length > pdfAiModels[feature].maxCharacters) {
    throw new Error(`This tool supports up to ${pdfAiModels[feature].maxCharacters.toLocaleString()} characters.`);
  }
  advancedStatus.textContent = suppliedText === undefined
    ? "Sending extracted PDF text to the configured AI service…"
    : "Sending entered text to the configured AI service…";
  const response = await fetch(`/api/ai/${feature}`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      text,
      sourceLanguage: document.querySelector("#pdf-advanced-source-language")?.value,
      targetLanguage: document.querySelector("#pdf-advanced-target-language")?.value
    }),
    signal: AbortSignal.timeout(180_000)
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.message || `AI request failed (${response.status}).`);
  if (typeof result?.result !== "string" || !result.result.trim()) {
    throw new Error("The AI service returned no text. Try again with different input.");
  }
  if (requestVersion !== aiRequestVersion || activeFeature !== feature) return;
  const output = advancedSettings.querySelector("#pdf-advanced-ai-result");
  const download = advancedSettings.querySelector("#pdf-advanced-ai-download");
  output.value = result.result;
  download.disabled = false;
  finishAdvanced(feature === "summarize" ? "Summary is ready to review or download." : "Translation is ready to review or download.");
}

async function comparePdfFiles(leftFile, rightFile) {
  const left = await readPdfPageTexts(leftFile);
  const right = await readPdfPageTexts(rightFile);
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
  const pages = await readPdfPageTexts(file);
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
  const pages = await readPdfPageTexts(file);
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

async function readPdfPageTexts(file) {
  const pdf = await loadPdf(file);
  const pages = [];
  try {
    for (let number = 1; number <= pdf.numPages; number += 1) {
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
