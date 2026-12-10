"use strict";

(() => {
  const workerUrl = new URL("speech-transcription-worker.js", document.currentScript.src);
  const sampleRate = 16000;
  let worker;
  let activeJob;

  async function transcribe(file, { language, onProgress, signal } = {}) {
    signal?.throwIfAborted();
    if (activeJob && !activeJob.signal?.aborted) throw new Error("A recording is already being transcribed.");
    if (!file.size) throw new Error("The recording is empty.");
    if (file.size > 100 * 1024 * 1024) throw new Error("Choose a recording up to 100 MB.");

    const job = { signal };
    activeJob = job;
    try {
      onProgress?.("Reading the recording…");
      const samples = await decodeAudio(file, signal);
      signal?.throwIfAborted();
      if (!samples.some((sample) => Math.abs(sample) > 0.00001)) return "";
      onProgress?.("Preparing speech recognition…");
      return await recognize(samples, language, onProgress, signal);
    } finally {
      if (activeJob === job) activeJob = undefined;
    }
  }

  async function decodeAudio(file, signal) {
    const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineContext) throw new Error("This browser cannot read audio recordings.");

    let audio;
    try {
      const bytes = await file.arrayBuffer();
      signal?.throwIfAborted();
      audio = await new OfflineContext(1, 1, sampleRate).decodeAudioData(bytes);
    } catch (error) {
      signal?.throwIfAborted();
      throw new Error("Could not read this recording. Try a supported MP3, WAV, M4A, Ogg, or WebM file.", { cause: error });
    }
    signal?.throwIfAborted();
    if (audio.duration > 30 * 60) throw new Error("Choose a recording up to 30 minutes long.");

    const samples = new Float32Array(audio.length);
    if (audio.numberOfChannels === 1) {
      audio.copyFromChannel(samples, 0);
    } else {
      for (let channel = 0; channel < audio.numberOfChannels; channel++) {
        const data = audio.getChannelData(channel);
        for (let index = 0; index < samples.length; index++) {
          samples[index] += data[index] / audio.numberOfChannels;
        }
      }
    }
    return samples;
  }

  function recognize(samples, language, onProgress, signal) {
    return new Promise((resolve, reject) => {
      signal?.throwIfAborted();
      worker ??= new Worker(workerUrl, { type: "module" });
      const activeWorker = worker;

      function cleanUp() {
        activeWorker.removeEventListener("message", onMessage);
        activeWorker.removeEventListener("error", onError);
        signal?.removeEventListener("abort", onAbort);
      }

      function fail(error) {
        cleanUp();
        activeWorker.terminate();
        worker = undefined;
        reject(error);
      }

      function onMessage(event) {
        const { status, text, message } = event.data;
        if (status === "progress") {
          onProgress?.(message);
        } else if (status === "done") {
          cleanUp();
          resolve(text);
        } else if (status === "error") {
          fail(new Error(message));
        }
      }

      function onError() {
        fail(new Error("The speech recognition engine could not start. Check your internet connection and try again."));
      }

      function onAbort() {
        fail(signal.reason);
      }

      activeWorker.addEventListener("message", onMessage);
      activeWorker.addEventListener("error", onError);
      signal?.addEventListener("abort", onAbort, { once: true });
      try {
        activeWorker.postMessage({ samples, language }, [samples.buffer]);
      } catch (error) {
        fail(error);
      }
    });
  }

  window.KaiTranscription = { transcribe };
})();
