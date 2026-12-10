import { env, pipeline } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js";

env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;

let transcriber;

self.addEventListener("message", async (event) => {
  if (!transcriber) {
    self.postMessage({ status: "progress", message: "Loading the speech model. The first download can take a few minutes…" });
    try {
      transcriber = await pipeline("automatic-speech-recognition", "onnx-community/whisper-tiny", {
        revision: "ff4177021cc41f7db950912b73ea4fdf7d01d8e7",
        device: "wasm",
        dtype: "q8"
      });
    } catch (error) {
      console.error(error);
      self.postMessage({ status: "error", message: "Could not load the speech model. Check your connection and try again." });
      return;
    }
  }

  const { samples, language } = event.data;
  self.postMessage({ status: "progress", message: "Transcribing on your device…" });
  try {
    const result = await transcriber(samples, {
      task: "transcribe",
      language: language || "en",
      chunk_length_s: 30,
      stride_length_s: 5
    });
    self.postMessage({ status: "done", text: result.text.trim() });
  } catch (error) {
    console.error(error);
    self.postMessage({ status: "error", message: "Could not transcribe the recording. Try a shorter or clearer recording." });
  }
});
