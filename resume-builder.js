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
const resumeTemplateSearch = document.querySelector("#resume-template-search");
const resumeTemplateGallery = document.querySelector("#resume-template-gallery");
const resumeImportMode = document.querySelector("#resume-import-mode");
const resumeImportMapping = document.querySelector("#resume-import-mapping");
const resumeImportAnalyze = document.querySelector("#resume-import-analyze");
const resumeImportApply = document.querySelector("#resume-import-apply");
const resumePhotoFile = document.querySelector("#resume-photo-file");
const resumePhotoRemove = document.querySelector("#resume-photo-remove");
const resumeSaveDraft = document.querySelector("#resume-save-draft");
const resumeLoadDraft = document.querySelector("#resume-load-draft");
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
let resumeParsedImport;
let resumePhotoData = "";
let resumePhotoObjectUrl = "";
let resumeDraftTimer;
let resumeCore;
const resumeCorePromise = import("./resume-builder-core.mjs?v=3");
const resumeAiCorePromise = import("./pdf-ai-core.mjs");

resumePdfFile.addEventListener("change", () => void importResumePdf());
document.querySelector("#resume-pdf-add").addEventListener("click", () => void addResumePdfText());
resumeImportAnalyze.addEventListener("click", () => analyzeResumeImport());
resumeImportApply.addEventListener("click", () => applyResumeImport());
resumeTemplateSearch.addEventListener("input", renderResumeTemplateGallery);
resumeForm.elements.template.addEventListener("change", () => {
  const template = resumeCore?.resumeTemplates.find(({id}) => id === resumeForm.elements.template.value);
  if (template && !document.querySelector("#resume-accent").dataset.customized) {
    document.querySelector("#resume-accent").value = template.accent;
  }
});
document.querySelector("#resume-accent").addEventListener("input", (event) => {
  event.currentTarget.dataset.customized = "true";
  updateResumePreview();
});
resumePhotoFile.addEventListener("change", () => void setResumePhoto());
resumePhotoRemove.addEventListener("click", removeResumePhoto);
for (const control of [document.querySelector("#resume-photo-shape"), document.querySelector("#resume-photo-zoom"), document.querySelector("#resume-photo-rotation")]) {
  control.addEventListener("input", updateResumePreview);
}
resumeSaveDraft.addEventListener("click", () => saveResumeDraft(true));
resumeLoadDraft.addEventListener("click", () => restoreResumeDraft(true));
resumeForm.addEventListener("input", (event) => {
  updateResumePreview();
  if (event.target === resumeForm || ["name", "role"].includes(event.target.name)) renderResumeTemplateGallery();
});
resumeForm.addEventListener("change", (event) => {
  updateResumePreview();
  if (event.target.name === "template") renderResumeTemplateGallery();
});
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
void initializeResumeBuilder();

async function importResumePdf() {
  const file = resumePdfFile.files[0];
  if (!file) return;
  resumePdfFile.disabled = true;
  resumePdfReview.hidden = true;
  resumePdfText.value = "";
  try {
    resumePdfStatus.textContent = `Extracting text from ${file.name} locally…`;
    const text = await extractResumeImportText(file);
    if (!text.trim()) throw new Error("No text could be extracted. Confirm the file is readable or try a clearer image.");
    resumePdfText.value = text;
    resumePdfReview.hidden = false;
    analyzeResumeImport();
    resumePdfStatus.textContent = `Extracted text from ${file.name}. Review the detected fields before applying them.`;
  } catch (error) {
    resumePdfStatus.textContent = error instanceof Error ? error.message : "Could not read this PDF.";
  } finally {
    resumePdfFile.disabled = false;
    resumePdfFile.value = "";
  }
}

async function extractResumeImportText(file) {
  const maxBytes = /\.(?:pdf)$/iu.test(file.name) ? maxAdvancedFileBytes : 20 * 1024 * 1024;
  if (file.size > maxBytes) throw new Error(`Choose a file smaller than ${Math.round(maxBytes / 1024 / 1024)} MB.`);
  if (/\.pdf$/iu.test(file.name) || file.type === "application/pdf") {
    const pages = await readPdfPageTexts(file);
    const text = pages.join("\n\n").trim();
    if (!text) throw new Error("No selectable text found in this PDF. OCR scanned PDF pages first, then import the extracted text.");
    return text;
  }
  if (/\.docx$/iu.test(file.name) || file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const mammoth = await loadDocumentLibrary("mammoth");
    const result = await mammoth.extractRawText({arrayBuffer: await file.arrayBuffer()});
    return result.value ?? "";
  }
  if (/\.txt$/iu.test(file.name) || file.type === "text/plain") return file.text();
  if (/^(?:image\/(?:jpeg|png|webp))$/iu.test(file.type) || /\.(?:jpe?g|png|webp)$/iu.test(file.name)) {
    if (!window.KaiOcr) throw new Error("The OCR module could not load. Reload the page and try again.");
    const imageUrl = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = imageUrl;
      await image.decode();
      const scale = Math.min(2, 3000 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d", {alpha: false});
      if (!context) throw new Error("Your browser could not prepare the image for OCR.");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const result = await window.KaiOcr.recognize(canvas, undefined, {language: "eng"});
      return result.data?.text ?? (result.data?.lines ?? []).map(({text: line}) => line).join("\n");
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  }
  throw new Error("Choose a PDF, DOCX, TXT, JPG, PNG or WebP resume file.");
}

function analyzeResumeImport() {
  void resumeCorePromise.then(({parseResumeText}) => {
    resumeParsedImport = parseResumeText(resumePdfText.value);
    renderResumeImportMapping();
    resumeImportApply.disabled = !Object.values(resumeParsedImport.fields).some(Boolean);
    resumePdfStatus.textContent = resumeImportApply.disabled
      ? "No supported fields were detected. You can still add selected text to a section."
      : "Review the detected values and choose whether to fill blank fields or replace existing values.";
  }).catch((error) => {
    resumePdfStatus.textContent = `Could not map resume fields. ${error.message}`;
  });
}

function renderResumeImportMapping() {
  resumeImportMapping.replaceChildren();
  if (!resumeParsedImport) return;
  const fieldLabels = {
    name: "Full name", role: "Job title", email: "Email", phone: "Phone", location: "Location",
    linkedIn: "LinkedIn", github: "GitHub", summary: "Summary", experience: "Experience",
    education: "Education", skills: "Skills", certifications: "Certifications",
    projects: "Projects", languages: "Languages", achievements: "Achievements"
  };
  for (const [field, label] of Object.entries(fieldLabels)) {
    const value = resumeParsedImport.fields[field];
    if (!value) continue;
    const row = document.createElement("p");
    row.className = "resume-import-field";
    const key = document.createElement("strong");
    key.textContent = label;
    const preview = document.createElement("span");
    preview.textContent = `${value.slice(0, 180)}${value.length > 180 ? "…" : ""}`;
    const confidence = document.createElement("small");
    confidence.textContent = resumeParsedImport.confidence[field] === "high" ? "Detected" : "Check";
    row.append(key, preview, confidence);
    resumeImportMapping.append(row);
  }
}

async function applyResumeImport() {
  if (!resumeParsedImport) return;
  const replace = resumeImportMode.value === "replace";
  if (replace && !window.confirm("Replace existing resume field values with the reviewed imported values? This cannot be undone.")) return;
  for (const [name, value] of Object.entries(resumeParsedImport.fields)) {
    if (!value) continue;
    const field = resumeForm.elements.namedItem(name);
    if (!field || (!replace && String(field.value).trim())) continue;
    field.value = value;
  }
  resumeForm.dispatchEvent(new Event("input", {bubbles: true}));
  renderResumeTemplateGallery();
  resumePdfStatus.textContent = replace
    ? "Reviewed fields replaced the current values."
    : "Reviewed fields were added to blank fields; existing values were kept.";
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
  return {
    ...Object.fromEntries(new FormData(resumeForm).entries()),
    photoData: resumePhotoData
  };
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

async function initializeResumeBuilder() {
  try {
    resumeCore = await resumeCorePromise;
    renderResumeTemplateGallery();
    resumeLoadDraft.hidden = !localStorage.getItem("kai-resume-draft-v1");
    resumeForm.elements.template.value = resumeCore.normalizeResumeTemplate(resumeForm.elements.template.value);
    await restoreResumeDraft(false);
    updateResumePreview();
  } catch (error) {
    resumeStatus.textContent = `Resume builder could not initialize. ${error.message}`;
    resumeStatus.classList.add("is-warning");
  }
}

function renderResumeTemplateGallery() {
  if (!resumeCore) return;
  const search = resumeTemplateSearch.value.trim().toLocaleLowerCase();
  const favorites = readResumeFavorites();
  resumeTemplateGallery.replaceChildren();
  for (const template of resumeCore.resumeTemplates) {
    if (search && !`${template.name} ${template.category} ${template.description}`.toLocaleLowerCase().includes(search)) continue;
    const card = document.createElement("article");
    card.className = "resume-template-card";
    card.dataset.selected = String(resumeForm.elements.template.value === template.id);
    const select = document.createElement("button");
    select.type = "button";
    select.className = "resume-template-select";
    select.dataset.resumeTemplateChoice = template.id;
    select.setAttribute("aria-pressed", String(resumeForm.elements.template.value === template.id));
    select.addEventListener("click", () => {
      resumeForm.elements.template.value = template.id;
      resumeForm.elements.template.dispatchEvent(new Event("change", {bubbles: true}));
    });
    const thumbnail = document.createElement("span");
    thumbnail.className = `resume-template-thumbnail resume-template-${template.id}`;
    thumbnail.style.setProperty("--resume-accent", template.accent);
    const title = document.createElement("strong");
    title.textContent = resumeForm.elements.name.value.trim() || "Your name";
    const role = document.createElement("small");
    role.textContent = resumeForm.elements.role.value.trim() || template.category;
    const lines = document.createElement("span");
    lines.className = "resume-template-lines";
    lines.setAttribute("aria-hidden", "true");
    thumbnail.append(title, role, lines);
    const label = document.createElement("span");
    label.className = "resume-template-label";
    label.textContent = template.name;
    const description = document.createElement("small");
    description.textContent = template.description;
    select.append(thumbnail, label, description);
    const favorite = document.createElement("button");
    favorite.type = "button";
    favorite.className = "resume-template-favorite";
    favorite.dataset.resumeFavorite = template.id;
    favorite.setAttribute("aria-label", `${favorites.has(template.id) ? "Remove" : "Add"} ${template.name} ${favorites.has(template.id) ? "from" : "to"} favorites`);
    favorite.setAttribute("aria-pressed", String(favorites.has(template.id)));
    favorite.textContent = favorites.has(template.id) ? "★" : "☆";
    favorite.addEventListener("click", () => toggleResumeFavorite(template.id));
    card.append(select, favorite);
    resumeTemplateGallery.append(card);
  }
  if (!resumeTemplateGallery.childElementCount) {
    const empty = document.createElement("p");
    empty.textContent = "No templates match this search.";
    resumeTemplateGallery.append(empty);
  }
}

function readResumeFavorites() {
  try {
    const value = JSON.parse(localStorage.getItem("kai-resume-template-favorites-v1") ?? "[]");
    return new Set(Array.isArray(value) ? value.filter((id) => resumeCore.resumeTemplates.some((template) => template.id === id)) : []);
  } catch {
    return new Set();
  }
}

function toggleResumeFavorite(templateId) {
  const favorites = readResumeFavorites();
  if (favorites.has(templateId)) favorites.delete(templateId);
  else favorites.add(templateId);
  localStorage.setItem("kai-resume-template-favorites-v1", JSON.stringify([...favorites]));
  renderResumeTemplateGallery();
}

async function setResumePhoto() {
  const file = resumePhotoFile.files?.[0];
  if (!file) return;
  if (!/^image\/(?:jpeg|png|webp)$/iu.test(file.type) || file.size > 2 * 1024 * 1024) {
    resumeStatus.textContent = "Choose a JPG, PNG or WebP profile photo no larger than 2 MB.";
    resumeStatus.classList.add("is-warning");
    resumePhotoFile.value = "";
    return;
  }
  try {
    resumePhotoData = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the selected photo."));
      reader.onerror = () => reject(new Error("Could not read the selected photo."));
      reader.readAsDataURL(file);
    });
    resumePhotoRemove.hidden = false;
    updateResumePreview();
    resumeStatus.textContent = "Profile photo added. Adjust shape, zoom and rotation in the design controls.";
  } catch (error) {
    resumeStatus.textContent = error.message;
    resumeStatus.classList.add("is-warning");
  }
}

function removeResumePhoto() {
  resumePhotoData = "";
  resumePhotoFile.value = "";
  resumePhotoRemove.hidden = true;
  updateResumePreview();
}

function saveResumeDraft(showStatus = false) {
  try {
    const values = resumeValues();
    localStorage.setItem("kai-resume-draft-v1", JSON.stringify({
      version: 1,
      savedAt: new Date().toISOString(),
      values
    }));
    resumeLoadDraft.hidden = false;
    if (showStatus) {
      resumeStatus.textContent = "Resume draft saved on this device only.";
      resumeStatus.classList.add("is-success");
      resumeStatus.classList.remove("is-warning");
    }
  } catch (error) {
    if (showStatus) {
      resumeStatus.textContent = `Could not save this draft in browser storage. ${error.message}`;
      resumeStatus.classList.add("is-warning");
    }
  }
}

async function restoreResumeDraft(showStatus = true) {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem("kai-resume-draft-v1") ?? "null");
  } catch {
    if (showStatus) resumeStatus.textContent = "The saved draft could not be read.";
    return;
  }
  if (!saved?.values || saved.version !== 1) return;
  if (showStatus && !window.confirm("Restore the draft saved on this device? Current form values will be replaced.")) return;
  for (const [name, value] of Object.entries(saved.values)) {
    const field = resumeForm.elements.namedItem(name);
    if (field && typeof value === "string") field.value = value;
  }
  resumePhotoData = typeof saved.values.photoData === "string" ? saved.values.photoData : "";
  resumePhotoRemove.hidden = !resumePhotoData;
  resumeForm.dispatchEvent(new Event("input", {bubbles: true}));
  if (showStatus) {
    resumeStatus.textContent = `Restored the local draft saved ${new Date(saved.savedAt).toLocaleString()}.`;
    resumeStatus.classList.add("is-success");
  }
}

function queueResumeDraftSave() {
  clearTimeout(resumeDraftTimer);
  resumeDraftTimer = setTimeout(() => saveResumeDraft(false), 700);
}

function updateResumePreview() {
  void resumeCorePromise.then(({prepareResume}) => {
    const data = prepareResume(resumeValues());
    resumePreview.dataset.resumeTemplate = data.template;
    const template = resumeCore?.resumeTemplates.find(({id}) => id === data.template);
    resumePreview.dataset.layout = template?.layout ?? "single";
    resumePreview.style.setProperty("--resume-accent", data.accent || template?.accent || "#167d67");
    resumePreview.replaceChildren();

    const layout = document.createElement("div");
    layout.className = "resume-preview-layout";
    const sidebar = document.createElement("aside");
    sidebar.className = "resume-preview-sidebar";
    const content = document.createElement("div");
    content.className = "resume-preview-content";
    const header = document.createElement("header");
    header.className = "resume-preview-header";
    if (resumePhotoData && !["sidebar"].includes(template?.layout)) header.append(createResumePhoto(data.name));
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
    if (template?.layout === "sidebar") {
      if (resumePhotoData) sidebar.append(createResumePhoto(data.name));
      const sideName = document.createElement("h2");
      sideName.className = "resume-preview-sidebar-name";
      sideName.textContent = data.name || "Your name";
      sidebar.append(sideName);
      if (data.role) {
        const sideRole = document.createElement("p");
        sideRole.className = "resume-preview-sidebar-role";
        sideRole.textContent = data.role;
        sidebar.append(sideRole);
      }
      if (data.contact) {
        const sideContact = document.createElement("p");
        sideContact.className = "resume-preview-sidebar-contact";
        sideContact.textContent = data.contact;
        sidebar.append(sideContact);
      }
    } else {
      content.append(header);
    }

    for (const section of data.sections) {
      const sectionNode = createResumeSection(section, template?.id);
      if (template?.layout === "sidebar" && ["skills", "languages"].includes(section.id)) sidebar.append(sectionNode);
      else content.append(sectionNode);
    }
    if (template?.layout === "sidebar") {
      if (template.id === "modern-emerald") {
        const title = document.createElement("h1");
        title.className = "resume-preview-main-title";
        title.textContent = data.name || "Your name";
        content.prepend(title);
        if (data.role) {
          const role = document.createElement("p");
          role.className = "resume-preview-role";
          role.textContent = data.role;
          content.insertBefore(role, content.children[1] ?? null);
        }
      }
      layout.classList.add("has-sidebar");
      layout.append(sidebar, content);
    } else if (["technical", "creative", "infographic"].includes(template?.layout)) {
      const sections = Array.from(content.querySelectorAll(".resume-preview-section"));
      const columns = document.createElement("div");
      columns.className = "resume-preview-columns";
      sections.forEach((section) => columns.append(section));
      content.append(columns);
      layout.append(content);
    } else {
      layout.append(content);
    }
    resumePreview.append(layout);
    resumePrintButton.disabled = !data.name || resumeExportBusy;
    resumeWordButton.disabled = !data.name || resumeExportBusy;
    resumeStatus.textContent = data.name ? "" : "Add your name to enable resume downloads.";
    resumeStatus.classList.remove("is-success", "is-warning");
    queueResumeDraftSave();
  }).catch((error) => {
    resumeStatus.textContent = `Resume preview could not load. ${error.message}`;
    resumeStatus.classList.add("is-warning");
  });
}

function createResumePhoto(name) {
  const image = document.createElement("img");
  image.className = "resume-preview-photo";
  image.src = resumePhotoData;
  image.alt = name ? `Profile photo for ${name}` : "Resume profile photo";
  image.dataset.shape = document.querySelector("#resume-photo-shape").value;
  image.style.setProperty("--resume-photo-zoom", String(Number(document.querySelector("#resume-photo-zoom").value) / 100));
  image.style.setProperty("--resume-photo-rotation", `${document.querySelector("#resume-photo-rotation").value}deg`);
  return image;
}

function createResumeSection(section, templateId) {
  const sectionNode = document.createElement("section");
  sectionNode.className = `resume-preview-section resume-section-${section.id}`;
  sectionNode.dataset.section = section.id;
  const heading = document.createElement("h2");
  heading.textContent = section.title;
  sectionNode.append(heading);
  for (const entry of section.entries) {
    const paragraph = document.createElement("p");
    paragraph.className = "resume-preview-entry";
    paragraph.textContent = Array.isArray(entry) ? entry.join("\n") : entry;
    if (section.id === "skills" && ["modern-emerald", "creative-portfolio", "executive-infographic"].includes(templateId)) {
      paragraph.classList.add("resume-preview-badges");
      paragraph.replaceChildren(...String(paragraph.textContent).split(/[,\n;]/u).map((skill) => {
        const badge = document.createElement("span");
        badge.textContent = skill.trim();
        return badge;
      }).filter((badge) => badge.textContent));
    }
    sectionNode.append(paragraph);
  }
  return sectionNode;
}

async function loadDocxResumePhoto(photoData) {
  const image = new Image();
  image.src = photoData;
  await image.decode();
  const scale = Math.min(1, 120 / Math.max(image.naturalWidth, image.naturalHeight));
  const response = await fetch(photoData);
  if (!response.ok) throw new Error("Could not prepare the profile photo for Word export.");
  return new window.docx.ImageRun({
    data: new Uint8Array(await response.arrayBuffer()),
    transformation: {
      width: Math.max(1, Math.round(image.naturalWidth * scale)),
      height: Math.max(1, Math.round(image.naturalHeight * scale))
    }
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
  const accent = resumeForm.elements.accent.value;
  printWindow.document.title = `${title} - Resume`;
  printWindow.document.documentElement.dataset.resumePrint = "true";
  const stylesheet = printWindow.document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = `${window.location.origin}/styles.css?v=54`;
  printWindow.document.head.append(stylesheet);
  const style = printWindow.document.createElement("style");
  style.textContent = `
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    html, body { margin: 0; background: #fff !important; color: #242334; }
    body { padding: 0; font: 10pt/1.45 Arial, sans-serif; }
    .resume-preview { --resume-accent: ${accent}; width: 100%; max-width: none; min-height: 0; margin: 0; padding: 0; border: 0; border-radius: 0; box-shadow: none; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    .resume-preview-layout { min-height: 0; }
    .resume-preview-content { min-width: 0; }
    .resume-preview-sidebar { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    .resume-preview-section, .resume-preview-entry { break-inside: avoid; }
    [data-resume-print="true"] body > * { display: none; }
    [data-resume-print="true"] body > #resume-print-root { display: block; }
  `;
  printWindow.document.head.append(style);
  const printRoot = printWindow.document.createElement("main");
  printRoot.id = "resume-print-root";
  printRoot.append(resumePreview.cloneNode(true));
  printWindow.document.body.append(printRoot);
  printWindow.focus();
  const printWhenReady = () => {
    if (!printWindow.closed) printWindow.print();
  };
  if (stylesheet.sheet) setTimeout(printWhenReady, 100);
  else stylesheet.addEventListener("load", printWhenReady, {once: true});
  stylesheet.addEventListener("error", printWhenReady, {once: true});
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
    const accent = (data.accent || resumeCore.resumeTemplates.find(({id}) => id === data.template)?.accent || "#167d67").replace("#", "").toUpperCase();
    const headingAlignment = data.template === "classic-professional" ? docx.AlignmentType.CENTER : docx.AlignmentType.LEFT;
    const children = [
      new docx.Paragraph({
        alignment: headingAlignment,
        spacing: {after: 100},
        children: [new docx.TextRun({text: data.name, bold: true, color: accent, size: 44})]
      })
    ];
    if (data.photoData) {
      const photo = await loadDocxResumePhoto(data.photoData);
      if (photo) children.unshift(new docx.Paragraph({
        alignment: headingAlignment,
        spacing: {after: 100},
        children: [photo]
      }));
    }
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
        spacing: {before: data.template === "minimal-blue" ? 120 : 220, after: 100},
        border: data.template === "classic-professional"
          ? {bottom: {color: "888888", space: 4, style: docx.BorderStyle.SINGLE, size: 4}}
          : undefined,
        children: [new docx.TextRun({text: section.title.toUpperCase(), bold: true, color: accent, size: 20})]
      }));
      for (const entry of section.entries) {
        const lines = Array.isArray(entry) ? entry : [entry];
        children.push(new docx.Paragraph({
          spacing: {after: data.template === "minimal-blue" ? 50 : 90},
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
    await downloadBlob(await docx.Packer.toBlob(document), filename, resumeStatus);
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
