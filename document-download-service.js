"use strict";

(() => {
  const mimeTypes = {
    pdf: "application/pdf",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  };
  const activeDownloads = new Set();

  async function prepare(blob, format, revision) {
    const mimeType = mimeTypes[format];
    if (!mimeType) throw new Error("Unsupported document download format.");
    if (!(blob instanceof Blob) || !blob.size) throw new Error("The generated document is empty.");
    if (blob.type !== mimeType) throw new Error("The generated document has an unexpected file type.");
    if (!Number.isSafeInteger(revision) || revision < 0) throw new Error("The document revision is invalid.");
    const bytes = new Uint8Array(await blob.slice(0, format === "pdf" ? 5 : 4).arrayBuffer());
    const signature = format === "pdf" ? "%PDF-" : "PK\u0003\u0004";
    if (new TextDecoder().decode(bytes) !== signature) {
      throw new Error(`The generated ${format.toUpperCase()} has an invalid file signature.`);
    }
    return Object.freeze({ blob, format, mimeType, revision, validated: true });
  }

  function download(artifact, filename) {
    if (!artifact?.validated || !mimeTypes[artifact.format] || artifact.mimeType !== mimeTypes[artifact.format]) {
      throw new Error("Only a validated document artifact can be downloaded.");
    }
    if (activeDownloads.has(artifact)) return false;
    const safeName = String(filename ?? "").replace(/[\\/:*?"<>|\u0000-\u001f]/gu, "-").trim();
    if (!safeName || safeName === "." || safeName === "..") throw new Error("A valid output filename is required.");
    activeDownloads.add(artifact);
    let url;
    try {
      url = URL.createObjectURL(artifact.blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = safeName;
      link.hidden = true;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      return true;
    } catch (error) {
      if (url) URL.revokeObjectURL(url);
      throw new Error(`The browser could not start the download. ${error.message}`);
    } finally {
      activeDownloads.delete(artifact);
    }
  }

  window.KaiDocumentDownloadService = Object.freeze({ prepare, download });
})();
