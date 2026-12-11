import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { extname, resolve } from "node:path";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const port = 8001;
const publicFiles = new Set([
  "index.html",
  "policies.html",
  "studio.html",
  "studio.css",
  "studio.js",
  "styles.css",
  "theme.js",
  "font-manager.js",
  "font-manager-core.mjs",
  "signature-config.js",
  "app.js",
  "signature-account.js",
  "pdf-tools.js",
  "pdf-preview-editor.js",
  "text-converter.js",
  "text-to-word.js",
  "speech-transcriber.js",
  "speech-transcription-worker.js",
  "audio-transcript.js",
  "text-dictation.js",
  "code-tools.js",
  "code-tools-core.mjs",
  "document-crop-core.mjs",
  "pdf-to-word-core.mjs",
  "ocr.js",
  "pwa.js",
  "service-worker.js",
  "manifest.webmanifest",
  "icons/kai-mark.svg",
  "icons/kai-180.png",
  "icons/kai-192.png",
  "icons/kai-512.png",
  "icons/kai-maskable-512.png"
]);
const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".webmanifest", "application/manifest+json"]
]);

const server = createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  let relativePath;
  try {
    relativePath = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname).replace(/^\/+/, "");
  } catch {
    response.writeHead(400).end();
    return;
  }
  if (!relativePath) relativePath = "index.html";
  if (relativePath.includes("\\") || relativePath.split("/").some((part) => part.startsWith(".")) || !publicFiles.has(relativePath)) {
    response.writeHead(404).end();
    return;
  }

  const filePath = resolve(root, relativePath);
  let size;
  try {
    const stats = statSync(filePath);
    if (!stats.isFile()) throw new Error("Not a public file.");
    size = stats.size;
  } catch {
    response.writeHead(404).end();
    return;
  }

  response.writeHead(200, {
    "Cache-Control": "no-store",
    "Content-Length": size,
    "Content-Type": contentTypes.get(extname(filePath)) || "application/octet-stream",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff"
  });
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  createReadStream(filePath).pipe(response);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Safe browser preview listening at http://127.0.0.1:${port}`);
});
