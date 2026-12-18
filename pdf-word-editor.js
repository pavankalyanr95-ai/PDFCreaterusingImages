"use strict";

const pdfWordStart = document.querySelector("#pdf-word-start");
const pdfWordOcr = document.querySelector("#pdf-word-ocr");
const pdfWordExportDocx = document.querySelector("#pdf-word-export-docx");
const pdfWordExportPdf = document.querySelector("#pdf-word-export-pdf");
const pdfWordStatus = document.querySelector("#pdf-word-status");
const pdfWordReport = document.querySelector("#pdf-word-report");
const pdfWordEditor = document.querySelector("#pdf-word-editor");
const pdfWordPaperSize = document.querySelector("#pdf-word-paper-size");
const pdfWordOrientation = document.querySelector("#pdf-word-orientation");
const pdfWordTargetSize = document.querySelector("#pdf-word-target-size");
const pdfWordSourcePage = document.querySelector("#pdf-word-source-page");
const pdfWordSourceCanvas = document.querySelector("#pdf-word-source-canvas");
const pdfWordFinalWrap = document.querySelector("#pdf-word-final-preview");
const pdfWordFinalPage = document.querySelector("#pdf-word-preview-page");
const pdfWordFinalCanvas = document.querySelector("#pdf-word-preview-canvas");
const pdfWordPdfDownload = document.querySelector("#pdf-word-download");
const pdfWordDocxDownload = document.querySelector("#pdf-word-docx-download");
const pdfWordState = {
  file: undefined,
  csrfToken: "",
  availability: undefined,
  session: undefined,
  editor: undefined,
  editorKey: "",
  sourceDocument: undefined,
  finalDocument: undefined,
  docxUrl: "",
  pdfUrl: ""
};

pdfWordStart.addEventListener("click", () => void startPdfWordEditor());
pdfWordOcr.addEventListener("click", () => void runPdfWordOcr());
pdfWordExportDocx.addEventListener("click", () => void exportPdfWord("docx"));
pdfWordExportPdf.addEventListener("click", () => void exportPdfWord("pdf"));
pdfWordSourcePage.addEventListener("change", () => {
  void renderPdfWordPage(pdfWordState.sourceDocument, pdfWordSourceCanvas, Number(pdfWordSourcePage.value));
});
pdfWordFinalPage.addEventListener("change", () => {
  void renderPdfWordPage(pdfWordState.finalDocument, pdfWordFinalCanvas, Number(pdfWordFinalPage.value));
});
window.addEventListener("kai:pdf-source-loaded", ({ detail }) => {
  void replacePdfWordSource(detail?.file).catch((error) => {
    setPdfWordStatus(`Could not clean up the previous document session. ${error.message}`, "warning");
  });
});
window.addEventListener("kai:pdf-word-mode-requested", () => {
  if (!pdfWordState.file) {
    setPdfWordStatus("Choose a PDF in the Edit PDF workspace first.", "warning");
    return;
  }
  void loadPdfWordAvailability();
});
window.addEventListener("pagehide", () => {
  void deletePdfWordSession().catch(() => console.warn("Temporary document session cleanup failed; it will expire automatically."));
});

function setPdfWordStatus(message, state) {
  pdfWordStatus.textContent = message;
  pdfWordStatus.classList.toggle("is-success", state === "success");
  pdfWordStatus.classList.toggle("is-warning", state === "warning");
}

async function pdfWordRequest(path, options = {}) {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body instanceof Blob) headers.set("Content-Type", "application/pdf");
  if (options.body && !(options.body instanceof Blob)) headers.set("Content-Type", "application/json");
  if (options.method && options.method !== "GET") {
    if (!pdfWordState.csrfToken) await refreshPdfWordSession();
    headers.set("X-CSRF-Token", pdfWordState.csrfToken);
  }
  const response = await fetch(path, {
    ...options,
    headers,
    credentials: "same-origin",
    cache: "no-store",
    redirect: "error"
  });
  if (response.status === 204) return null;
  const isJson = response.headers.get("content-type")?.includes("application/json");
  if (!response.ok) {
    const result = isJson ? await response.json().catch(() => null) : null;
    throw new Error(typeof result?.message === "string"
      ? result.message
      : `Document service request failed (${response.status}).`);
  }
  return isJson ? response.json() : response;
}

async function refreshPdfWordSession() {
  const response = await fetch("/api/auth/session", {
    credentials: "same-origin",
    cache: "no-store",
    redirect: "error"
  });
  if (!response.ok) {
    if (response.status === 401) throw new Error("Sign in to use self-hosted Word-like editing.");
    throw new Error(`Could not check the KAI account session (${response.status}).`);
  }
  const data = await response.json();
  if (!data?.csrfToken) throw new Error("The KAI account session is missing its security token.");
  pdfWordState.csrfToken = data.csrfToken;
  return data;
}

async function loadPdfWordAvailability() {
  pdfWordStart.disabled = true;
  pdfWordOcr.disabled = true;
  try {
    pdfWordState.availability = await pdfWordRequest("/api/document-edit/availability");
    pdfWordStart.disabled = !pdfWordState.availability.editorEnabled;
    pdfWordOcr.disabled = !pdfWordState.availability.processorEnabled;
    if (!pdfWordState.availability.editorEnabled) {
      setPdfWordStatus("The self-hosted ONLYOFFICE and document-processing services are not configured for this installation.");
      return;
    }
    await renderPdfWordSource();
    setPdfWordStatus("Ready. Reconstruct the selected PDF to start a private editing session.");
  } catch (error) {
    const unavailable = /failed \(404\)/iu.test(error.message);
    setPdfWordStatus(unavailable
      ? "Optional self-hosted document services are unavailable (HTTP 404). Browser-based structured editing and exports remain available."
      : `${error.message} This optional feature requires the self-hosted KAI API.`, "warning");
  }
}

async function replacePdfWordSource(file) {
  if (pdfWordState.file === file) return;
  let cleanupError;
  try {
    await deletePdfWordSession();
  } catch (error) {
    cleanupError = error;
  }
  pdfWordState.file = file;
  pdfWordState.availability = undefined;
  pdfWordStart.disabled = true;
  pdfWordOcr.disabled = true;
  pdfWordExportDocx.disabled = true;
  pdfWordExportPdf.disabled = true;
  pdfWordEditor.hidden = true;
  pdfWordEditor.replaceChildren();
  pdfWordReport.hidden = true;
  pdfWordReport.replaceChildren();
  pdfWordPdfDownload.hidden = true;
  pdfWordDocxDownload.hidden = true;
  pdfWordFinalWrap.hidden = true;
  pdfWordSourcePage.replaceChildren();
  pdfWordSourcePage.disabled = true;
  pdfWordSourceCanvas.width = 0;
  pdfWordSourceCanvas.height = 0;
  for (const url of [pdfWordState.pdfUrl, pdfWordState.docxUrl]) {
    if (url) URL.revokeObjectURL(url);
  }
  pdfWordState.pdfUrl = "";
  pdfWordState.docxUrl = "";
  pdfWordState.finalDocument?.destroy();
  pdfWordState.finalDocument = undefined;
  pdfWordState.sourceDocument?.destroy();
  pdfWordState.sourceDocument = undefined;
  if (!file) {
    setPdfWordStatus(cleanupError?.message || "");
    return;
  }
  setPdfWordStatus(cleanupError
    ? `${cleanupError.message} ${file.name} is selected; the abandoned session will expire automatically.`
    : `${file.name} selected. Browser-based structured editing is ready; optional self-hosted reconstruction is checked only when requested.`,
  cleanupError ? "warning" : undefined);
}

async function renderPdfWordSource() {
  if (!pdfWordState.file || !window.KaiPdfRuntime?.pdfjs) return;
  if (pdfWordState.sourceDocument) return;
  const bytes = new Uint8Array(await pdfWordState.file.arrayBuffer());
  const task = window.KaiPdfRuntime.pdfjs.getDocument({
    ...window.KaiPdfRuntime.documentOptions,
    data: bytes
  });
  pdfWordState.sourceDocument = await task.promise;
  pdfWordSourcePage.replaceChildren();
  for (let page = 1; page <= pdfWordState.sourceDocument.numPages; page += 1) {
    pdfWordSourcePage.add(new Option(`${page} of ${pdfWordState.sourceDocument.numPages}`, String(page)));
  }
  pdfWordSourcePage.disabled = false;
  await renderPdfWordPage(pdfWordState.sourceDocument, pdfWordSourceCanvas, 1);
}

async function renderPdfWordPage(documentProxy, canvas, pageNumber) {
  if (!documentProxy || !Number.isInteger(pageNumber)) return;
  const page = await documentProxy.getPage(pageNumber);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: Math.min(1.4, 900 / base.width) });
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Canvas is unavailable for the PDF preview.");
  await page.render({ canvasContext: context, viewport }).promise;
  page.cleanup();
}

async function ensurePdfWordSession() {
  if (pdfWordState.session) return pdfWordState.session;
  if (!pdfWordState.file) throw new Error("Choose a PDF first.");
  await refreshPdfWordSession();
  setPdfWordStatus("Uploading your PDF to the configured private KAI processor and reconstructing DOCX…");
  pdfWordState.session = await pdfWordRequest("/api/document-edit/sessions", {
    method: "POST",
    body: pdfWordState.file
  });
  renderPdfWordAnalysis(pdfWordState.session.analysis);
  return pdfWordState.session;
}

function renderPdfWordAnalysis(analysis) {
  pdfWordReport.replaceChildren();
  const summary = document.createElement("p");
  summary.textContent = `${analysis.pageCount} source page${analysis.pageCount === 1 ? "" : "s"}; reconstruction engine: ${analysis.reconstructionEngine}.`;
  pdfWordReport.append(summary);
  const fonts = analysis.fonts ?? [];
  const missingFonts = fonts.filter((font) => !font.exactFamilyInstalledInEditorImage);
  if (!fonts.length) {
    const fontNote = document.createElement("p");
    fontNote.textContent = "No PDF font resources were found for this document.";
    pdfWordReport.append(fontNote);
  } else if (missingFonts.length) {
    const fontWarning = document.createElement("p");
    fontWarning.textContent = `Font family availability is not confirmed for: ${missingFonts.map((font) => font.familyName || font.name).join(", ")}. Embedded PDF fonts are reported but are not automatically installed in ONLYOFFICE.`;
    pdfWordReport.append(fontWarning);
  } else {
    const fontNote = document.createElement("p");
    fontNote.textContent = "The exact PDF font family was found in the processor image; this does not guarantee identical glyphs or font embedding in the DOCX.";
    pdfWordReport.append(fontNote);
  }
  if (fonts.length) {
    const fontHeading = document.createElement("h3");
    fontHeading.textContent = `Detected PDF fonts (${fonts.length})`;
    pdfWordReport.append(fontHeading);
    for (const font of fonts) {
      const details = document.createElement("details");
      const heading = document.createElement("summary");
      heading.textContent = `${font.familyName || font.name} · ${font.subfamilyName || font.postScriptName || font.type}`;
      details.append(heading);
      const properties = document.createElement("dl");
      const addProperty = (label, value) => {
        if (value === undefined || value === null || value === "") return;
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = String(value);
        properties.append(term, description);
      };
      addProperty("Full font name", font.fullName);
      addProperty("PostScript name", font.postScriptName);
      addProperty("PDF font resource", font.fontResourceId || font.name);
      addProperty("PDF type / format", [font.type, font.extension].filter(Boolean).join(" / "));
      addProperty("Embedded subset", font.subset ? "Yes" : "No");
      addProperty("Embedding permission", font.fontEmbeddingPermissions?.embeddingStatus || "Unknown");
      addProperty("Weight / width class", [
        font.weightClass ? `${font.weightClass} weight` : "",
        font.widthClass ? `${font.widthClass} width` : ""
      ].filter(Boolean).join(" / "));
      addProperty("Style", font.italic === null ? "Unavailable" : font.italic ? "Italic" : "Upright");
      addProperty("Distinct Unicode glyphs", font.glyphCount);
      addProperty("Unicode ranges", (font.unicodeRanges ?? []).join(", "));
      addProperty("Font copyright", font.license?.copyright);
      addProperty("License metadata", font.license?.description);
      addProperty("License URL", font.license?.url);
      const profiles = (font.usageProfiles ?? []).map((profile) =>
        `Page${profile.pages?.length === 1 ? "" : "s"} ${profile.pages?.join(", ")}: `
        + `${profile.fontSizePoints} pt, ${profile.observedWeight} weight, ${profile.observedStyle}, `
        + `${profile.textRunCount} run${profile.textRunCount === 1 ? "" : "s"}`
      );
      addProperty("Observed PDF text styles", profiles.join("; "));
      details.append(properties);
      pdfWordReport.append(details);
    }
  }
  const warnings = document.createElement("ul");
  for (const warning of analysis.warnings ?? []) {
    const item = document.createElement("li");
    item.textContent = warning;
    warnings.append(item);
  }
  pdfWordReport.append(warnings);
  pdfWordReport.hidden = false;
}

async function startPdfWordEditor() {
  if (!pdfWordState.availability?.editorEnabled || !pdfWordState.file) return;
  pdfWordStart.disabled = true;
  try {
    const session = await ensurePdfWordSession();
    if (session.analysis.ocrNeeded) {
      pdfWordOcr.disabled = !pdfWordState.availability.processorEnabled;
      throw new Error("This PDF is scanned. Run the optional PaddleOCR service first, then open the reconstructed text in ONLYOFFICE.");
    }
    await openPdfWordEditor(session);
    setPdfWordStatus("Document editor is ready. Review the reconstruction report and source PDF as you edit.", "success");
  } catch (error) {
    setPdfWordStatus(error.message, "warning");
  } finally {
    pdfWordStart.disabled = !pdfWordState.availability?.editorEnabled;
  }
}

async function runPdfWordOcr() {
  if (!pdfWordState.availability?.processorEnabled || !pdfWordState.file) return;
  pdfWordOcr.disabled = true;
  try {
    await ensurePdfWordSession();
    if (!pdfWordState.session.analysis.ocrNeeded) {
      throw new Error("OCR is only needed when the PDF has no selectable text.");
    }
    setPdfWordStatus("Running PaddleOCR on the private processor. Scanned pages may take several minutes…");
    const result = await pdfWordRequest(
      `/api/document-edit/sessions/${encodeURIComponent(pdfWordState.session.id)}/ocr`,
      { method: "POST", body: "{}" }
    );
    pdfWordState.session = await pdfWordRequest(
      `/api/document-edit/sessions/${encodeURIComponent(pdfWordState.session.id)}`
    );
    renderPdfWordAnalysis(pdfWordState.session.analysis);
    pdfWordWordEditorEnable();
    setPdfWordStatus(`OCR produced ${result.recognizedLines} editable text lines. Original scanned page images remain in the PDF.js source reference and are not embedded into the reconstructed DOCX.`, "success");
    if (pdfWordState.availability?.editorEnabled) await openPdfWordEditor(pdfWordState.session);
  } catch (error) {
    setPdfWordStatus(error.message, "warning");
  } finally {
    pdfWordOcr.disabled = !pdfWordState.availability?.processorEnabled;
  }
}

function pdfWordWordEditorEnable() {
  pdfWordStart.disabled = !pdfWordState.availability?.editorEnabled;
}

async function loadOnlyOfficeApi(apiUrl) {
  if (window.DocsAPI?.DocEditor) return;
  const existing = document.querySelector('script[data-kai-onlyoffice-api="true"]');
  if (existing?.dataset.loaded === "true") return;
  await new Promise((resolve, reject) => {
    const script = existing ?? document.createElement("script");
    const timer = window.setTimeout(() => reject(new Error("ONLYOFFICE editor API did not load in time.")), 30_000);
    script.src = apiUrl;
    script.async = true;
    script.dataset.kaiOnlyofficeApi = "true";
    script.addEventListener("load", () => {
      window.clearTimeout(timer);
      script.dataset.loaded = "true";
      resolve();
    }, { once: true });
    script.addEventListener("error", () => {
      window.clearTimeout(timer);
      reject(new Error("Could not load the self-hosted ONLYOFFICE editor API."));
    }, { once: true });
    if (!existing) document.head.append(script);
  });
  if (!window.DocsAPI?.DocEditor) throw new Error("ONLYOFFICE editor API loaded without its editor constructor.");
}

async function openPdfWordEditor(session) {
  if (!pdfWordState.availability?.editorEnabled) throw new Error("ONLYOFFICE is not configured.");
  if (session.analysis.ocrNeeded) throw new Error("Run OCR before opening this scanned PDF.");
  const layout = await pdfWordRequest(
    `/api/document-edit/sessions/${encodeURIComponent(session.id)}/layout`,
    {
      method: "POST",
      body: JSON.stringify({
        paperSize: pdfWordPaperSize.value,
        orientation: pdfWordOrientation.value
      })
    }
  );
  const editorConfig = await pdfWordRequest(
    `/api/document-edit/sessions/${encodeURIComponent(session.id)}/editor-config`
  );
  renderPdfWordAnalysis(editorConfig.analysis);
  await loadOnlyOfficeApi(editorConfig.apiUrl);
  pdfWordState.editorKey = editorConfig.config.document.key;
  pdfWordEditor.hidden = false;
  pdfWordEditor.replaceChildren();
  pdfWordState.editor = new window.DocsAPI.DocEditor("pdf-word-editor", editorConfig.config);
  pdfWordExportDocx.disabled = false;
  pdfWordExportPdf.disabled = false;
  pdfWordPaperSize.disabled = true;
  pdfWordOrientation.disabled = true;
  if (layout.paperSize !== "original") {
    setPdfWordStatus(`Applied ${layout.paperSize.toUpperCase()} ${layout.orientation} layout. Inspect pagination in the editor.`, "warning");
  }
}

async function exportPdfWord(format) {
  if (!pdfWordState.session || !pdfWordState.editorKey) return;
  pdfWordExportDocx.disabled = true;
  pdfWordExportPdf.disabled = true;
  try {
    setPdfWordStatus(`Saving the latest ONLYOFFICE revision and preparing ${format.toUpperCase()}…`);
    const targetBytes = Number(pdfWordTargetSize.value);
    const response = await pdfWordRequest(
      `/api/document-edit/sessions/${encodeURIComponent(pdfWordState.session.id)}/export`,
      {
        method: "POST",
        body: JSON.stringify({
          format,
          filename: pdfWordState.file?.name || "edited-document",
          editorKey: pdfWordState.editorKey,
          targetBytes
        })
      }
    );
    const blob = await response.blob();
    if (!blob.size) throw new Error("The document service returned an empty export.");
    const filename = format === "pdf"
      ? `${safePdfOutputName(pdfWordState.file?.name, "edited-document")}-edited.pdf`
      : `${safePdfOutputName(pdfWordState.file?.name, "edited-document")}-edited.docx`;
    if (format === "docx") {
        setPdfWordDownload(pdfWordDocxDownload, blob, filename, "docxUrl");
      window.downloadDocumentBlob(blob, filename);
      setPdfWordStatus(`DOCX download is ready (${formatPdfToolBytes(blob.size)}).`, "success");
      return;
    }
    setPdfWordDownload(pdfWordPdfDownload, blob, filename, "pdfUrl");
    await renderPdfWordFinalPreview(blob);
    window.downloadDocumentBlob(blob, filename);
    const targetMet = response.headers.get("x-kai-target-met");
    setPdfWordStatus(
      `Final PDF preview ready: ${pdfWordState.finalDocument.numPages} pages, ${formatPdfToolBytes(blob.size)}. Lossless-only optimization; target size ${targetMet === "true" ? "met" : targetMet === "false" ? "not met without quality loss" : "not requested"}.`,
      targetMet === "false" ? "warning" : "success"
    );
  } catch (error) {
    setPdfWordStatus(error.message, "warning");
  } finally {
    pdfWordExportDocx.disabled = !pdfWordState.editor;
    pdfWordExportPdf.disabled = !pdfWordState.editor;
  }
}

function setPdfWordDownload(anchor, blob, filename, urlKey) {
  if (pdfWordState[urlKey]) URL.revokeObjectURL(pdfWordState[urlKey]);
  pdfWordState[urlKey] = URL.createObjectURL(blob);
  anchor.href = pdfWordState[urlKey];
  anchor.download = filename;
  anchor.hidden = false;
}

async function renderPdfWordFinalPreview(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const loadingTask = window.KaiPdfRuntime.pdfjs.getDocument({
    ...window.KaiPdfRuntime.documentOptions,
    data: bytes
  });
  pdfWordState.finalDocument?.destroy();
  pdfWordState.finalDocument = await loadingTask.promise;
  pdfWordFinalPage.replaceChildren();
  for (let page = 1; page <= pdfWordState.finalDocument.numPages; page += 1) {
    pdfWordFinalPage.add(new Option(`${page} of ${pdfWordState.finalDocument.numPages}`, String(page)));
  }
  pdfWordFinalWrap.hidden = false;
  await renderPdfWordPage(pdfWordState.finalDocument, pdfWordFinalCanvas, 1);
}

async function deletePdfWordSession() {
  if (pdfWordState.editor) {
    if (typeof pdfWordState.editor.destroyEditor === "function") {
      try {
        pdfWordState.editor.destroyEditor();
      } catch (error) {
        console.warn("ONLYOFFICE editor cleanup failed.", error);
      }
    }
    pdfWordState.editor = undefined;
  }
  pdfWordEditor.replaceChildren();
  pdfWordState.editorKey = "";
  if (!pdfWordState.session?.id) return;
  const sessionId = pdfWordState.session.id;
  pdfWordState.session = undefined;
  try {
    await pdfWordRequest(`/api/document-edit/sessions/${encodeURIComponent(sessionId)}`, { method: "DELETE" });
  } catch (error) {
    throw new Error(`The temporary document will expire automatically if it cannot be deleted. ${error.message}`);
  }
}
