import { pageRoutes } from "./page-routes.mjs";

const CACHE_NAME = "kai-app-shell-v108";
const APP_SHELL = [
  "./",
  "./index.html",
  "./page-routes.mjs",
  "./react-shell.js?v=2",
  "./pdf-runtime.js?v=1",
  "./pdf-runtime/pdf.worker.min.mjs",
  "./pdf-runtime/fontkit.umd.min.js",
  "./file-optimizer.mjs",
  "./styles.css?v=65",
  "./font-manager.js?v=4",
  "./font-manager-core.mjs",
  "./google-font-catalog.mjs",
  "./app.js?v=38",
  "./pdf-to-word-core.mjs",
  "./image-ocr-word-core.mjs",
  "./document-crop-core.mjs",
  "./signature-account.js",
  "./pdf-tools.js?v=28",
  "./pdf-advanced-tools.js?v=6",
  "./pdf-ai-core.mjs",
  "./resume-builder.js?v=4",
  "./resume-builder-core.mjs?v=3",
  "./pdf-preview-editor.js?v=37",
  "./document-download-service.js?v=1",
  "./document-editor.js",
  "./pdf-document-model.mjs",
  "./pdf-word-editor.js?v=2",
  "./text-converter.js?v=21",
  "./text-to-word.js?v=21",
  "./speech-transcriber.js",
  "./speech-transcription-worker.js",
  "./audio-transcript.js?v=19",
  "./text-dictation.js",
  "./code-tools.js",
  "./code-tools-core.mjs",
  "./ocr.js?v=20",
  "./pwa.js?v=2",
  "./theme.js",
  "./icons/kai-mark.svg",
  "./icons/kai-180.png",
  "./icons/kai-192.png",
  "./icons/kai-512.png",
  "./icons/kai-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then((cache) => cache.addAll(APP_SHELL))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys
      .filter((key) => key.startsWith("kai-app-shell-") && key !== CACHE_NAME)
      .map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

const publicShell = new Set(APP_SHELL.map((path) => new URL(path, self.registration.scope).href));
const indexUrl = new URL("./index.html", self.registration.scope);
const homeUrl = new URL("./", self.registration.scope);

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || request.cache === "no-store") return;
  if (request.mode === "navigate") {
    if (url.pathname !== indexUrl.pathname && pageRoutes.get(url.pathname) !== "index.html") return;
    // Static hosting can redirect /index.html to /. Navigations need the unredirected response.
    event.respondWith(fetch(request).catch(() => caches.match(homeUrl.href)));
    return;
  }
  if (!publicShell.has(url.href)) return;
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
});
