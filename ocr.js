"use strict";

(function () {
  const engineVersion = "6.0.1";
  const engineUrl = `https://cdn.jsdelivr.net/npm/tesseract.js@${engineVersion}/dist`;
  const englishData = "https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int";
  let tesseractPromise;
  let workerPromise;
  let releaseTimer;
  let pendingJobs = 0;
  let queue = Promise.resolve();
  let reportProgress;

  async function loadTesseract() {
    if (window.Tesseract) return window.Tesseract;
    if (!tesseractPromise) {
      tesseractPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = `${engineUrl}/tesseract.min.js`;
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

  function getWorker() {
    if (!workerPromise) {
      workerPromise = loadTesseract().then(({ createWorker }) => new Promise((resolve, reject) => {
        createWorker("eng", 1, {
          workerPath: `${engineUrl}/worker.min.js`,
          corePath: "https://cdn.jsdelivr.net/npm/tesseract.js-core@6.0.0",
          langPath: englishData,
          cachePath: "kai-english-lstm",
          logger: (progress) => reportProgress?.(progress),
          errorHandler: (error) => reject(error)
        }).then(resolve, reject);
      })).catch((error) => {
        workerPromise = undefined;
        throw error instanceof Error ? error : new Error(String(error));
      });
    }
    return workerPromise;
  }

  function releaseWhenIdle() {
    clearTimeout(releaseTimer);
    if (!workerPromise || pendingJobs) return;
    const idleWorker = workerPromise;
    idleWorker.then((worker) => {
      if (workerPromise !== idleWorker || pendingJobs) return;
      clearTimeout(releaseTimer);
      releaseTimer = setTimeout(() => {
        workerPromise = undefined;
        worker.terminate();
      }, 60000);
    }, () => {});
  }

  async function prepare() {
    await getWorker();
    releaseWhenIdle();
  }

  function recognize(canvas, onProgress, output) {
    clearTimeout(releaseTimer);
    pendingJobs += 1;
    const job = queue.then(async () => {
      reportProgress = onProgress;
      try {
        const [worker, image] = await Promise.all([
          getWorker(),
          new Promise((resolve, reject) => {
            canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not prepare the page image for OCR.")));
          })
        ]);
        return await worker.recognize(image, {}, output);
      } catch (error) {
        throw error instanceof Error ? error : new Error(String(error));
      } finally {
        reportProgress = undefined;
        pendingJobs -= 1;
        releaseWhenIdle();
      }
    });
    queue = job.catch(() => {});
    return job;
  }

  window.KaiOcr = { prepare, recognize };
})();
