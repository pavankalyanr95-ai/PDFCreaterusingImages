"use strict";

const resumeForm = document.querySelector("#resume-form");
const resumePdfFile = document.querySelector("#resume-pdf-file");
const resumePdfReview = document.querySelector("#resume-pdf-review");
const resumePdfText = document.querySelector("#resume-pdf-text");
const resumePdfSection = document.querySelector("#resume-pdf-section");
const resumePdfStatus = document.querySelector("#resume-pdf-status");
const resumePreview = document.querySelector("#resume-preview");
const resumeStatus = document.querySelector("#resume-status");
const resumePrintButton = document.querySelector("#resume-print");
const resumeWordButton = document.querySelector("#resume-word");
const resumeAiConsent = document.querySelector("#resume-ai-consent");
const resumeAiResult = document.querySelector("#resume-ai-result");
const resumeAiStatus = document.querySelector("#resume-ai-status");
const resumeAiApply = document.querySelector("#resume-ai-apply");
const resumeAiButtons = [
  ["analyze", document.querySelector("#resume-ai-analyze")],
  ["proofread", document.querySelector("#resume-ai-proofread")],
  ["suggest", document.querySelector("#resume-ai-suggest")]
];
let resumeExportBusy = false;
let resumeAiBusy = false;
let resumeAiVersion = 0;
let resumeProofreadField = "";
let resumeProofreadSource = "";
const resumeCorePromise = import("./resume-builder-core.mjs?v=2");
const resumeAiCorePromise = import("./pdf-ai-core.mjs");

resumePdfFile.addEventListener("change", () => void importResumePdf());
document.querySelector("#resume-pdf-add").addEventListener("click", () => void addResumePdfText());
resumeForm.addEventListener("input", updateResumePreview);
resumeForm.addEventListener("change", updateResumePreview);
resumeForm.addEventListener("submit", (event) => event.preventDefault());
resumePrintButton.addEventListener("click", printResume);
resumeWordButton.addEventListener("click", () => void downloadResumeWord());
resumeAiConsent.addEventListener("change", updateResumeAiControls);
resumeAiButtons.forEach(([operation, button]) => {
  button.addEventListener("click", () => void runResumeAi(operation));
});
resumeAiApply.addEventListener("click", applyResumeProofread);
resumeForm.addEventListener("input", () => {
  resumeAiVersion += 1;
  resumeAiResult.value = "";
  resumeAiApply.hidden = true;
  resumeAiStatus.textContent = "";
  updateResumeAiControls();
});
document.querySelector("#resume-ai-field").addEventListener("change", () => {
  resumeAiVersion += 1;
  resumeAiResult.value = "";
  resumeAiApply.hidden = true;
  updateResumeAiControls();
});
updateResumePreview();
updateResumeAiControls();

async function importResumePdf() {
  const file = resumePdfFile.files[0];
  if (!file) return;
  resumePdfFile.disabled = true;
  resumePdfReview.hidden = true;
  resumePdfText.value = "";
  try {
    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
      throw new Error("Choose a PDF file to import.");
    }
    if (file.size > maxAdvancedFileBytes) {
      throw new Error("Choose a PDF no larger than 100 MB.");
    }
    resumePdfStatus.textContent = `Reading ${file.name}…`;
    const pages = await readPdfPageTexts(file);
    const text = pages.join("\n\n").trim();
    if (!text) throw new Error("No selectable text found. Use the OCR tool to extract text from a scanned resume.");
    resumePdfText.value = text;
    resumePdfReview.hidden = false;
    resumePdfStatus.textContent = `Loaded text from ${file.name}. Review it before adding it to a section.`;
  } catch (error) {
    resumePdfStatus.textContent = error instanceof Error ? error.message : "Could not read this PDF.";
  } finally {
    resumePdfFile.disabled = false;
    resumePdfFile.value = "";
  }
}

async function addResumePdfText() {
  try {
    const {appendResumePassage} = await resumeCorePromise;
    const {value, selectionStart, selectionEnd} = resumePdfText;
    const passage = selectionStart === selectionEnd ? value : value.slice(selectionStart, selectionEnd);
    const field = resumeForm.elements.namedItem(resumePdfSection.value);
    field.value = appendResumePassage(field.value, passage, field.maxLength);
    field.dispatchEvent(new Event("input", {bubbles: true}));
    resumePdfStatus.textContent = `Text added to ${resumePdfSection.selectedOptions[0].textContent}.`;
  } catch (error) {
    resumePdfStatus.textContent = error instanceof Error ? error.message : "Could not add the selected text.";
  }
}

function resumeValues() {
  return Object.fromEntries(new FormData(resumeForm).entries());
}

function updateResumeAiControls() {
  const consented = resumeAiConsent.checked;
  const field = document.querySelector("#resume-ai-field").value;
  const fieldText = String(resumeForm.elements.namedItem(field)?.value ?? "").trim();
  const resumeText = getResumeAiText();
  for (const [operation, button] of resumeAiButtons) {
    button.disabled = resumeAiBusy || !consented || (operation === "proofread" ? !fieldText : !resumeText);
  }
}

function getResumeAiText(includeJobDescription = false) {
  const values = resumeValues();
  const sections = [
    ["Target role", values.role],
    ["Professional summary", values.summary],
    ["Experience", values.experience],
    ["Education", values.education],
    ["Skills", values.skills]
  ].filter(([, text]) => String(text ?? "").trim());
  if (includeJobDescription && String(values.jobDescription ?? "").trim()) {
    sections.push(["Target job description", values.jobDescription]);
  }
  return sections.map(([title, text]) => `${title}:\n${String(text).trim()}`).join("\n\n");
}

async function runResumeAi(operation) {
  if (!resumeAiConsent.checked || resumeAiBusy) return;
  const field = document.querySelector("#resume-ai-field").value;
  const source = operation === "proofread"
    ? String(resumeForm.elements.namedItem(field)?.value ?? "").trim()
    : getResumeAiText(operation === "analyze" || operation === "suggest");
  if (!source) {
    resumeAiStatus.textContent = operation === "proofread"
      ? "Add text to the selected section before proofreading."
      : "Add resume content before requesting AI feedback.";
    resumeAiStatus.classList.add("is-warning");
    return;
  }

  const requestVersion = ++resumeAiVersion;
  resumeAiBusy = true;
  resumeAiResult.value = "";
  resumeAiApply.hidden = true;
  resumeAiStatus.textContent = "Sending selected resume text to the configured AI service…";
  resumeAiStatus.classList.remove("is-success", "is-warning");
  updateResumeAiControls();
  try {
    const {resumeAiMaxCharacters} = await resumeAiCorePromise;
    if (source.length > resumeAiMaxCharacters) {
      throw new Error(`Keep the selected resume text under ${resumeAiMaxCharacters.toLocaleString()} characters.`);
    }
    const response = await fetch("/api/ai/resume", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({text: source, operation}),
      signal: AbortSignal.timeout(120_000)
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) throw new Error(result?.message || `Resume AI request failed (${response.status}).`);
    if (typeof result?.result !== "string" || !result.result.trim()) {
      throw new Error("Cloudflare AI returned no resume feedback. Try again.");
    }
    if (requestVersion !== resumeAiVersion) return;
    resumeAiResult.value = result.result;
    resumeProofreadField = operation === "proofread" ? field : "";
    resumeProofreadSource = operation === "proofread" ? source : "";
    resumeAiApply.hidden = operation !== "proofread";
    resumeAiStatus.textContent = operation === "proofread"
      ? "Review the corrected text, then apply it to the selected section if it is accurate."
      : "Review this feedback carefully. AI suggestions may be incomplete or incorrect.";
    resumeAiStatus.classList.add("is-success");
  } catch (error) {
    if (requestVersion !== resumeAiVersion) return;
    resumeAiStatus.textContent = error instanceof Error ? error.message : "The resume AI request failed.";
    resumeAiStatus.classList.add("is-warning");
  } finally {
    resumeAiBusy = false;
    updateResumeAiControls();
  }
}

function applyResumeProofread() {
  const field = resumeForm.elements.namedItem(resumeProofreadField);
  if (!field || !resumeAiResult.value || field.value.trim() !== resumeProofreadSource) {
    resumeAiStatus.textContent = "The selected resume text changed. Run grammar correction again before applying.";
    resumeAiStatus.classList.add("is-warning");
    resumeAiApply.hidden = true;
    return;
  }
  field.value = resumeAiResult.value;
  field.dispatchEvent(new Event("input", {bubbles: true}));
  resumeAiStatus.textContent = "Corrected text applied. Review it before exporting your resume.";
  resumeAiStatus.classList.add("is-success");
}

function updateResumePreview() {
  void resumeCorePromise.then(({prepareResume}) => {
    const data = prepareResume(resumeValues());
    resumePreview.dataset.resumeTemplate = data.template;
    resumePreview.replaceChildren();

    const header = document.createElement("header");
    header.className = "resume-preview-header";
    const name = document.createElement("h1");
    name.textContent = data.name || "Your name";
    header.append(name);
    if (data.role) {
      const role = document.createElement("p");
      role.className = "resume-preview-role";
      role.textContent = data.role;
      header.append(role);
    }
    if (data.contact) {
      const contact = document.createElement("p");
      contact.className = "resume-preview-contact";
      contact.textContent = data.contact;
      header.append(contact);
    }
    resumePreview.append(header);

    for (const section of data.sections) {
      const sectionNode = document.createElement("section");
      sectionNode.className = "resume-preview-section";
      const heading = document.createElement("h2");
      heading.textContent = section.title;
      sectionNode.append(heading);
      for (const entry of section.entries) {
        const paragraph = document.createElement("p");
        paragraph.className = "resume-preview-entry";
        paragraph.textContent = Array.isArray(entry) ? entry.join("\n") : entry;
        sectionNode.append(paragraph);
      }
      resumePreview.append(sectionNode);
    }
    resumePrintButton.disabled = !data.name || resumeExportBusy;
    resumeWordButton.disabled = !data.name || resumeExportBusy;
    resumeStatus.textContent = data.name ? "" : "Add your name to enable resume downloads.";
    resumeStatus.classList.remove("is-success", "is-warning");
  }).catch((error) => {
    resumeStatus.textContent = `Resume preview could not load. ${error.message}`;
    resumeStatus.classList.add("is-warning");
  });
}

function printResume() {
  if (resumePrintButton.disabled) return;
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    resumeStatus.textContent = "Allow pop-ups to open the print preview, then choose Save as PDF.";
    resumeStatus.classList.add("is-warning");
    return;
  }
  const title = resumeForm.elements.name.value.trim() || "Resume";
  printWindow.document.title = `${title} - Resume`;
  const style = printWindow.document.createElement("style");
  style.textContent = `
    @page { size: A4; margin: 18mm; }
    * { box-sizing: border-box; }
    body { margin: 0; color: #242334; font: 10pt/1.48 Arial, sans-serif; }
    .resume-preview { max-width: 760px; margin: 0 auto; padding: 28px; }
    .resume-preview-header { padding-bottom: 16px; border-bottom: 2px solid #6959c7; }
    .resume-preview-header h1 { margin: 0; color: #463798; font-size: 26pt; line-height: 1.15; }
    .resume-preview-role { margin: 5px 0 0; font-size: 12pt; font-weight: 600; }
    .resume-preview-contact { margin: 8px 0 0; color: #625f70; font-size: 9pt; }
    .resume-preview-section { margin-top: 18px; }
    .resume-preview-section h2 { margin: 0 0 7px; color: #463798; font-size: 11pt; text-transform: uppercase; letter-spacing: .08em; }
    .resume-preview-entry { margin: 0 0 8px; white-space: pre-line; }
    [data-resume-template="classic"] .resume-preview-header { text-align: center; border-bottom: 1px solid #777; }
    [data-resume-template="classic"] .resume-preview-header h1, [data-resume-template="classic"] .resume-preview-section h2 { color: #222; }
    [data-resume-template="classic"] .resume-preview-section h2 { border-bottom: 1px solid #aaa; padding-bottom: 4px; }
    [data-resume-template="compact"] .resume-preview-header { padding-bottom: 9px; }
    [data-resume-template="compact"] .resume-preview-section { margin-top: 11px; }
    [data-resume-template="compact"] .resume-preview-entry { margin-bottom: 4px; }
    @media print { .resume-preview { max-width: none; padding: 0; } }
  `;
  printWindow.document.head.append(style);
  printWindow.document.body.append(resumePreview.cloneNode(true));
  printWindow.focus();
  setTimeout(() => {
    if (!printWindow.closed) printWindow.print();
  }, 250);
}

async function downloadResumeWord() {
  if (resumeWordButton.disabled) return;
  resumeExportBusy = true;
  resumePrintButton.disabled = true;
  resumeWordButton.disabled = true;
  resumeStatus.textContent = "Creating your Word resume…";
  resumeStatus.classList.remove("is-success", "is-warning");
  try {
    const [{prepareResume}, docx] = await Promise.all([resumeCorePromise, loadDocumentLibrary("docx")]);
    const data = prepareResume(resumeValues());
    const accent = data.template === "classic" ? "242424" : "4B3AA5";
    const headingAlignment = data.template === "classic" ? docx.AlignmentType.CENTER : docx.AlignmentType.LEFT;
    const children = [
      new docx.Paragraph({
        alignment: headingAlignment,
        spacing: {after: 100},
        children: [new docx.TextRun({text: data.name, bold: true, color: accent, size: 44})]
      })
    ];
    if (data.role) children.push(new docx.Paragraph({
      alignment: headingAlignment,
      spacing: {after: 80},
      children: [new docx.TextRun({text: data.role, bold: true, size: 24})]
    }));
    if (data.contact) children.push(new docx.Paragraph({
      alignment: headingAlignment,
      spacing: {after: 240},
      children: [new docx.TextRun({text: data.contact, color: "646172", size: 18})]
    }));
    for (const section of data.sections) {
      children.push(new docx.Paragraph({
        spacing: {before: data.template === "compact" ? 120 : 220, after: 100},
        border: data.template === "classic"
          ? {bottom: {color: "888888", space: 4, style: docx.BorderStyle.SINGLE, size: 4}}
          : undefined,
        children: [new docx.TextRun({text: section.title.toUpperCase(), bold: true, color: accent, size: 20})]
      }));
      for (const entry of section.entries) {
        const lines = Array.isArray(entry) ? entry : [entry];
        children.push(new docx.Paragraph({
          spacing: {after: data.template === "compact" ? 50 : 90},
          children: lines.flatMap((line, index) => [
            ...(index ? [new docx.TextRun({break: 1})] : []),
            new docx.TextRun({text: line})
          ])
        }));
      }
    }
    const document = new docx.Document({
      title: `${data.name} - Resume`,
      styles: {default: {document: {run: {font: "Arial", size: 20, color: "242334"}}}},
      sections: [{
        properties: {page: {margin: {top: 720, right: 900, bottom: 720, left: 900}}},
        children
      }]
    });
    const filename = `${safePdfOutputName(data.name, "resume")}-resume.docx`;
    downloadBlob(await docx.Packer.toBlob(document), filename, resumeStatus);
    resumeStatus.textContent = `Downloaded ${filename}.`;
    resumeStatus.classList.add("is-success");
  } catch (error) {
    resumeStatus.textContent = `Could not create the Word resume. ${error.message}`;
    resumeStatus.classList.add("is-warning");
  } finally {
    resumeExportBusy = false;
    updateResumePreview();
  }
}
