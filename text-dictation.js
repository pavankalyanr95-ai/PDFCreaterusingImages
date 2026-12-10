"use strict";

(function () {
  const panel = document.querySelector("#text-tools-panel");
  const source = document.querySelector("#text-source");
  const language = document.querySelector("#speech-language");
  const dictateButton = document.querySelector("#text-dictation-toggle");
  const dictateStatus = document.querySelector("#text-dictation-status");
  const interimText = document.querySelector("#text-dictation-interim");
  const recordButton = document.querySelector("#text-recording-toggle");
  const recordStatus = document.querySelector("#text-recording-status");
  const playback = document.querySelector("#text-recording-playback");
  const download = document.querySelector("#text-recording-download");
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recordingAvailable = window.isSecureContext && !!navigator.mediaDevices?.getUserMedia
    && typeof window.MediaRecorder === "function";
  const dictationAvailable = window.isSecureContext && typeof SpeechRecognition === "function";
  // Allow for container timing and browser delays before the 30-minute transcription limit.
  const recordingDurationLimit = (30 * 60 - 10) * 1000;

  const dictationErrors = {
    "aborted": "Dictation stopped.",
    "audio-capture": "The browser could not find or open a microphone.",
    "language-not-supported": "The browser’s speech service does not support the selected language.",
    "network": "Could not reach the browser’s speech service. Check your connection or record audio to transcribe it.",
    "no-speech": "No speech was detected. Try speaking closer to the microphone.",
    "not-allowed": "Allow microphone access in your browser to dictate.",
    "service-not-allowed": "Your browser has blocked its speech service. You can still record audio to transcribe it."
  };
  const recordingErrors = {
    NotAllowedError: "Allow microphone access in your browser to record audio.",
    NotFoundError: "No microphone was found.",
    NotReadableError: "The microphone is unavailable. It may be in use by another app."
  };

  let dictation;
  let recording;
  let recordingUrl;

  function updateButtons() {
    dictateButton.disabled = !dictationAvailable || !!recording || !!dictation?.stopping;
    dictateButton.textContent = dictation ? "Stop dictation" : "Start live dictation";
    recordButton.disabled = !recordingAvailable || !!dictation || !!recording?.stopping;
    recordButton.textContent = recording ? "Stop recording" : "Record audio";
  }

  function showInterim(text = "") {
    if (!interimText) return;
    interimText.textContent = text;
    interimText.hidden = !text;
  }

  function appendDictation(session, transcript) {
    const text = transcript.trim();
    if (!text) return;
    const start = source.value.length;
    const separator = start && !/\s$/.test(source.value) ? (session.inserted ? " " : "\n\n") : "";
    const remaining = source.maxLength < 0 ? Infinity : source.maxLength - start;
    const addition = text.slice(0, Math.max(0, remaining - separator.length)).replace(/[\uD800-\uDBFF]$/, "");
    if (addition) {
      source.setRangeText(separator + addition, start, start, "preserve");
      source.dispatchEvent(new Event("input", { bubbles: true }));
      session.inserted = true;
    }
    if (addition.length < text.length || addition.length + separator.length === remaining) {
      stopDictation("Text limit reached. Shorten your draft to dictate more.", true);
    }
  }

  function startDictation() {
    if (!dictationAvailable || recording || dictation) return;
    if (source.maxLength >= 0 && source.value.length >= source.maxLength) {
      dictateStatus.textContent = "Text limit reached. Shorten your draft to dictate more.";
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      const session = { recognition, nextResult: 0, inserted: false };
      dictation = session;
      recognition.lang = language.value || navigator.language || "en-US";
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onstart = () => {
        if (dictation !== session || session.stopping) return;
        session.started = true;
        dictateStatus.textContent = "Listening…";
      };
      recognition.onresult = (event) => {
        if (dictation !== session) return;
        const interim = [];
        for (let index = session.nextResult; index < event.results.length; index += 1) {
          const result = event.results[index];
          const transcript = result[0].transcript;
          if (result.isFinal) {
            session.nextResult = index + 1;
            appendDictation(session, transcript);
            if (dictation !== session) return;
          } else {
            interim.push(transcript.trim());
          }
        }
        showInterim(interim.join(" "));
      };
      recognition.onerror = (event) => {
        if (dictation !== session) return;
        stopDictation(dictationErrors[event.error] || "Could not recognize speech. Try dictating again.", true);
      };
      recognition.onend = () => {
        if (dictation !== session) return;
        finishDictation(session.inserted ? "Dictation added to your text." : "Dictation ended without text.");
      };
      dictateStatus.textContent = "Starting microphone…";
      updateButtons();
      recognition.start();
    } catch {
      finishDictation("Could not start dictation. Check your microphone settings and try again.");
    }
  }

  function finishDictation(message) {
    dictation = undefined;
    showInterim();
    dictateStatus.textContent = message;
    updateButtons();
  }

  function stopDictation(message, discardPending = false) {
    const session = dictation;
    if (!session) return;
    if (discardPending || !session.started) {
      finishDictation(message);
      try { session.recognition.abort(); } catch { /* The service may have ended. */ }
      return;
    }
    session.stopping = true;
    dictateStatus.textContent = "Finishing dictation…";
    updateButtons();
    try {
      session.recognition.stop();
    } catch {
      finishDictation(message);
    }
  }

  async function startRecording() {
    if (!recordingAvailable || recording || dictation) return;
    const session = { chunks: [] };
    recording = session;
    playback.pause();
    recordStatus.textContent = "Requesting microphone access…";
    updateButtons();
    try {
      session.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (recording !== session) {
        releaseMicrophone(session);
        return;
      }
      session.recorder = new MediaRecorder(session.stream);
      session.recorder.ondataavailable = (event) => {
        if (event.data.size) session.chunks.push(event.data);
      };
      session.recorder.onstop = () => finishRecording(session);
      session.recorder.onerror = () => failRecording(session, "The microphone stopped recording. Try again.");
      session.recorder.start();
      session.timer = window.setTimeout(stopRecording, recordingDurationLimit);
      recordStatus.textContent = "Recording…";
    } catch (error) {
      failRecording(session, recordingErrors[error.name] || "Could not record audio. Check your microphone and try again.");
    }
  }

  function releaseMicrophone(session) {
    window.clearTimeout(session.timer);
    session.stream?.getTracks().forEach((track) => track.stop());
  }

  function stopRecording() {
    const session = recording;
    if (!session || session.stopping) return;
    if (!session.recorder) {
      failRecording(session, "Microphone request canceled.");
      return;
    }
    session.stopping = true;
    recordStatus.textContent = "Saving recording…";
    updateButtons();
    try {
      if (session.recorder.state !== "inactive") session.recorder.stop();
      releaseMicrophone(session);
    } catch {
      failRecording(session, "Could not save this recording. Try again.");
    }
  }

  function failRecording(session, message) {
    releaseMicrophone(session);
    if (recording !== session) return;
    recording = undefined;
    recordStatus.textContent = message;
    updateButtons();
  }

  function finishRecording(session) {
    releaseMicrophone(session);
    if (recording !== session) return;
    recording = undefined;
    updateButtons();
    if (!session.chunks.length) {
      recordStatus.textContent = "The recording is empty. Try recording again.";
      return;
    }

    const type = session.recorder.mimeType || session.chunks[0].type;
    const extension = { mp4: "m4a", webm: "webm", ogg: "ogg", aac: "aac", wav: "wav" }[type.split(/[\/;]/)[1]] || "audio";
    const filename = `kai-recording-${new Date().toISOString().replace(/:/g, "-")}.${extension}`;
    const file = new File(session.chunks, filename, { type });
    if (recordingUrl) URL.revokeObjectURL(recordingUrl);
    recordingUrl = URL.createObjectURL(file);
    playback.src = recordingUrl;
    playback.hidden = false;
    download.href = recordingUrl;
    download.download = filename;
    download.hidden = false;
    const selected = window.KaiAudioTranscript?.setRecording(file);
    recordStatus.textContent = selected
      ? "Recording ready to play, download, or transcribe."
      : "Recording ready to play or download.";
  }

  function stopMicrophones() {
    stopDictation("Dictation stopped.", true);
    stopRecording();
  }

  dictateButton.addEventListener("click", () => {
    if (dictation) stopDictation("Dictation stopped.");
    else startDictation();
  });
  recordButton.addEventListener("click", () => {
    if (recording) stopRecording();
    else startRecording();
  });
  new MutationObserver(() => {
    if (panel.hidden) stopMicrophones();
  }).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopMicrophones();
  });
  window.addEventListener("pagehide", stopMicrophones);

  if (!dictationAvailable) dictateStatus.textContent = window.isSecureContext
    ? "Live dictation is unavailable in this browser. You can record or upload audio to transcribe."
    : "Live dictation requires HTTPS or localhost.";
  if (!recordingAvailable) recordStatus.textContent = window.isSecureContext
    ? "Recording is unavailable in this browser. You can upload a recording to transcribe."
    : "Microphone recording requires HTTPS or localhost.";
  updateButtons();
})();
