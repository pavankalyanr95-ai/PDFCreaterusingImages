const libraryPromises = new Map();
const imageQuality = 0.78;

export function optimizationLabel(filename, mimeType = "") {
  const extension = filename.split(".").pop()?.toLowerCase();
  if (mimeType === "application/pdf" || extension === "pdf") return "Optimize PDF and download";
  if (["jpg", "jpeg", "png", "webp"].includes(extension) || mimeType.startsWith("image/")) {
    return "Optimize image and download";
  }
  if (["docx", "xlsx", "pptx", "zip"].includes(extension) || mimeType.includes("officedocument") || mimeType === "application/zip") {
    return "Optimize package and download";
  }
  return "Compress to ZIP and download";
}

export function addFileOptimizationOption(statusElement, blob, filename) {
  if (!statusElement?.parentElement || !(blob instanceof Blob)) return;
  const parent = statusElement.parentElement;
  parent.querySelectorAll(":scope > .file-optimization-actions").forEach((item) => {
    const url = item.dataset.optimizedUrl;
    if (url) URL.revokeObjectURL(url);
    item.remove();
  });

  const actions = document.createElement("div");
  actions.className = "file-optimization-actions";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "signature-button";
  button.textContent = optimizationLabel(filename, blob.type);
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.textContent = `Optional: create a smaller copy. Original: ${formatBytes(blob.size)}. Files stay on this device.${["jpg", "jpeg"].includes(filename.split(".").pop()?.toLowerCase()) ? " JPEG re-encoding may reduce image quality." : ""}`;
  button.addEventListener("click", async () => {
    button.disabled = true;
    button.textContent = "Optimizing…";
    status.textContent = "Optimizing locally…";
    try {
      const result = await optimizeFile(blob, filename);
      if (!result.reduced) {
        status.textContent = `No smaller copy was produced; the original is unchanged (${formatBytes(blob.size)}).`;
        button.textContent = "No smaller copy found";
        return;
      }
      const reduction = Math.round((1 - result.blob.size / blob.size) * 100);
      const url = URL.createObjectURL(result.blob);
      actions.dataset.optimizedUrl = url;
      const download = document.createElement("a");
      download.className = "signature-button";
      download.href = url;
      download.download = result.filename;
      download.textContent = `Download optimized copy (${formatBytes(result.blob.size)})`;
      button.disabled = true;
      button.textContent = "Optimized copy ready";
      button.after(download);
      status.textContent = `Reduced from ${formatBytes(blob.size)} to ${formatBytes(result.blob.size)} (${reduction}%).`;
      window.setTimeout(() => {
        if (actions.dataset.optimizedUrl === url) {
          URL.revokeObjectURL(url);
          delete actions.dataset.optimizedUrl;
          download.remove();
          button.disabled = false;
          button.textContent = optimizationLabel(filename, blob.type);
          status.textContent = "The optimized download link expired; optimize again if needed.";
        }
      }, 60000);
    } catch (error) {
      status.textContent = error instanceof Error ? `Could not optimize this file: ${error.message}` : "Could not optimize this file.";
      button.disabled = false;
      button.textContent = optimizationLabel(filename, blob.type);
    }
  });
  actions.append(button, status);
  statusElement.insertAdjacentElement("afterend", actions);
}

export async function optimizeFile(blob, filename) {
  const extension = filename.split(".").pop()?.toLowerCase();
  let optimized;
  let outputName = filename;
  if (extension === "pdf" || blob.type === "application/pdf") {
    optimized = await optimizePdf(blob);
  } else if (["jpg", "jpeg", "png", "webp"].includes(extension) || blob.type.startsWith("image/")) {
    optimized = await optimizeImage(blob, extension);
  } else if (["docx", "xlsx", "pptx", "zip"].includes(extension) || blob.type.includes("officedocument") || blob.type === "application/zip") {
    optimized = await optimizeZipPackage(blob, extension);
  } else {
    const Zip = await loadLibrary("JSZip", "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js");
    const archive = new Zip();
    archive.file(filename, blob);
    optimized = await archive.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 9 } });
    outputName = `${filename}.zip`;
  }
  return { blob: optimized, filename: outputName, reduced: optimized.size < blob.size };
}

async function optimizePdf(blob) {
  const { PDFDocument } = await loadLibrary("PDFLib", "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js");
  const document = await PDFDocument.load(await blob.arrayBuffer(), { updateMetadata: false });
  const bytes = await document.save({ useObjectStreams: true });
  return new Blob([bytes], { type: "application/pdf" });
}

async function optimizeImage(blob, extension) {
  if (!["jpg", "jpeg", "png", "webp"].includes(extension)) {
    throw new Error("This image format cannot be safely re-encoded in the browser.");
  }
  const image = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d", { alpha: extension !== "jpg" && extension !== "jpeg" });
  if (!context) throw new Error("Could not create an image optimization canvas.");
  context.drawImage(image, 0, 0);
  image.close();
  const type = extension === "jpg" || extension === "jpeg" ? "image/jpeg"
    : extension === "webp" ? "image/webp" : "image/png";
  const result = await new Promise((resolve, reject) => {
    canvas.toBlob((encoded) => encoded ? resolve(encoded) : reject(new Error("Could not encode the optimized image.")),
      type, type === "image/png" ? undefined : imageQuality);
  });
  canvas.width = 0;
  canvas.height = 0;
  return result;
}

async function optimizeZipPackage(blob, extension) {
  const Zip = await loadLibrary("JSZip", "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js");
  const archive = await Zip.loadAsync(blob);
  return archive.generateAsync({
    type: "blob",
    mimeType: blob.type || (extension === "zip" ? "application/zip" : undefined),
    compression: "DEFLATE",
    compressionOptions: { level: 9 }
  });
}

async function loadLibrary(name, source) {
  if (window[name]) return window[name];
  if (!libraryPromises.has(name)) {
    libraryPromises.set(name, new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = source;
      script.onload = () => window[name] ? resolve(window[name]) : reject(new Error(`${name} did not initialize.`));
      script.onerror = () => reject(new Error(`Could not load ${name}. Check your internet connection and try again.`));
      document.head.append(script);
    }).catch((error) => {
      libraryPromises.delete(name);
      throw error;
    }));
  }
  return libraryPromises.get(name);
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(1)} ${units[unitIndex]}`;
}
