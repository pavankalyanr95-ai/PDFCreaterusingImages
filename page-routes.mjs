export const toolPaths = Object.freeze({
  "tab-images": "/tools/image-to-document",
  "tab-word": "/tools/word-to-pdf",
  "tab-pdf": "/tools/pdf-to-word",
  "tab-word-word": "/tools/edit-word",
  "tab-pdf-tools": "/tools/pdf",
  "tab-text-tools": "/tools/text",
  "tab-json-compare": "/tools/json-compare",
  "tab-resume": "/tools/resume"
});

export const pdfFeatures = Object.freeze([
  "merge", "split", "reorder", "rotate", "remove", "extract",
  "edit", "compress", "resize", "watermark", "flatten", "pdf-to-pptx",
  "pdf-to-excel", "pptx-to-pdf", "xlsx-to-pdf", "pdf-to-jpg", "sign",
  "html-to-pdf", "unlock", "pdfa", "repair", "page-numbers", "ocr",
  "compare", "crop", "forms", "summarize", "translate", "markdown", "workflow"
]);

const workspaceViews = [
  "dashboard", "conversions", "history", "files", "profile", "admin",
  "login", "register", "verify", "forgot", "reset"
];
const conversionKinds = ["pdf-text", "image-pdf", "image-png", "ocr-text"];

export const pageRoutes = new Map([
  ["/", "index.html"],
  ["/tools/images-to-pdf", "index.html"],
  ...Object.values(toolPaths).map(path => [path, "index.html"]),
  ...pdfFeatures.map(feature => [`${toolPaths["tab-pdf-tools"]}/${feature}`, "index.html"]),
  ["/workspace", "studio.html"],
  ...workspaceViews.map(view => [`/workspace/${view}`, "studio.html"]),
  ...conversionKinds.map(kind => [`/workspace/conversions/${kind}`, "studio.html"]),
  ["/studio", "studio.html"],
  ["/guide", "guide.html"],
  ["/policies", "policies.html"]
]);
