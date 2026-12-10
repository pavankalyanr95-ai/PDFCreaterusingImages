"use strict";

const CACHE_NAME = "kai-app-shell-v19";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css?v=18",
  "./app.js?v=19",
  "./signature-account.js",
  "./pdf-tools.js?v=19",
  "./pdf-preview-editor.js",
  "./text-converter.js?v=19",
  "./text-to-word.js?v=19",
  "./speech-transcriber.js",
  "./speech-transcription-worker.js",
  "./audio-transcript.js?v=19",
  "./text-dictation.js",
  "./ocr.js?v=19",
  "./pwa.js",
  "./manifest.webmanifest",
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

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || request.cache === "no-store") return;
  if (url.pathname === "/signature-config.js") return;
  if (url.pathname === "/api" || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
        return response;
      })
      .catch(async () => (await caches.match(request)) ?? caches.match("./index.html")));
    return;
  }

  event.respondWith(caches.match(request).then((cached) =>
    cached ?? fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    })));
});
