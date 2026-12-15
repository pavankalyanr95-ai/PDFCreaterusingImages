window.downloadDocumentBlob = function downloadDocumentBlob(blob, filename) {
  if (!(blob instanceof Blob) || blob.size === 0) {
    throw new Error("The generated file is empty or unavailable.");
  }

  const safeFilename = String(filename ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .split(/[\\/]/)
    .pop()
    .trim();
  if (!safeFilename) throw new Error("A filename is required to download this file.");

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = safeFilename;
  link.rel = "noopener";
  document.body.append(link);
  try {
    link.click();
  } catch (error) {
    URL.revokeObjectURL(url);
    throw new Error("The browser could not start the file download.", { cause: error });
  } finally {
    link.remove();
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
};
