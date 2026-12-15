"use strict";

const controls = document.querySelector("#document-size-controls");
const enabled = document.querySelector("#document-size-enabled");
const amount = document.querySelector("#document-size-amount");
const unit = document.querySelector("#document-size-unit");
const mode = document.querySelector("#document-size-mode");
const presets = document.querySelector("#document-size-presets");
const status = document.querySelector("#document-size-status");
const originalButton = document.querySelector("#document-size-download-original");
let lastOriginal;
let corePromise;

function loadCore() {
  corePromise ??= import("./document-size-core.mjs?v=1");
  return corePromise;
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

async function prepare(blob, filename) {
  const {optimizeDocumentBlob, parseSizeRequest} = await loadCore();
  const request = parseSizeRequest({
    enabled: enabled.checked,
    mode: mode.value,
    amount: amount.value,
    unit: unit.value
  });
  let JSZip;
  if (request.enabled && (/\.docx$/iu.test(filename) || blob.type.includes("wordprocessingml"))) {
    JSZip = await loadDocumentLibrary("JSZip");
  }
  const result = await optimizeDocumentBlob(blob, {filename, request, JSZip});
  lastOriginal = {blob, filename};
  originalButton.hidden = false;
  const targetText = request.enabled
    ? ` Requested ${formatSize(request.targetBytes)} (${mode.options[mode.selectedIndex].text}).`
    : "";
  const validationText = result.validation.packageContents === "passed"
    ? " DOCX package entries were verified byte-for-byte; visual rendering was not independently compared."
    : "";
  status.textContent = `${request.enabled
    ? result.achieved ? "Size requirement met." : "Closest quality-preserving result; target not achieved."
    : "Size settings disabled; original generated file retained."} ` +
    `Original ${formatSize(result.originalBytes)}; output ${formatSize(result.finalBytes)}.${targetText} ${result.reason}${validationText}`;
  status.classList.toggle("is-success", result.achieved);
  status.classList.toggle("is-warning", !result.achieved);
  return result;
}

async function download(blob, filename) {
  try {
    const result = await prepare(blob, filename);
    triggerDownload(result.blob, filename);
    return result;
  } catch (error) {
    status.textContent = `Size optimization could not run; the original generated file will be downloaded. ${error instanceof Error ? error.message : String(error)}`;
    status.classList.add("is-warning");
    triggerDownload(blob, filename);
    return {blob, originalBytes: blob.size, finalBytes: blob.size, achieved: false};
  }
}

enabled.addEventListener("change", () => {
  controls.dataset.enabled = String(enabled.checked);
});
presets.addEventListener("change", () => {
  if (!presets.value) return;
  const [presetAmount, presetUnit] = presets.value.split(":");
  amount.value = presetAmount;
  unit.value = presetUnit;
});
amount.addEventListener("input", () => { presets.value = ""; });
unit.addEventListener("change", () => { presets.value = ""; });
originalButton.addEventListener("click", () => {
  if (lastOriginal) triggerDownload(lastOriginal.blob, lastOriginal.filename);
});
window.KaiDocumentSize = Object.freeze({download, prepare});
