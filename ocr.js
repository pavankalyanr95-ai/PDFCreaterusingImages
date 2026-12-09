"use strict";

(function () {
  let tesseractPromise;
  let workerPromise;

  async function loadTesseract() {
    if (window.Tesseract) return window.Tesseract;
    if (!tesseractPromise) {
      tesseractPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
        script.onload = () => {
          if (window.Tesseract) resolve(window.Tesseract);
          else reject(new Error("The OCR library loaded without its API."));
        };
        script.onerror = () => reject(new Error("Could not load the OCR library. Check your internet connection and reload."));
        document.head.append(script);
      }).catch((error) => {
        tesseractPromise = undefined;
        throw error;
      });
    }
    return tesseractPromise;
  }

  async function getWorker(onProgress) {
    if (!workerPromise) {
      workerPromise = loadTesseract().then(({ createWorker }) => createWorker("eng", 1, {
        workerPath: "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js",
        corePath: "https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1",
        langPath: "https://tessdata.projectnaptha.com/4.0.0",
        logger: (progress) => onProgress?.(progress)
      })).catch((error) => {
        workerPromise = undefined;
        throw error;
      });
    }
    return workerPromise;
  }

  async function recognize(canvas, onProgress) {
    const worker = await getWorker(onProgress);
    return worker.recognize(canvas);
  }

  async function dispose() {
    if (!workerPromise) return;
    const worker = await workerPromise;
    workerPromise = undefined;
    await worker.terminate();
  }

  window.KaiOcr = { recognize, dispose };
})();
