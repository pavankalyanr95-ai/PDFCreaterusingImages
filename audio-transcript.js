"use strict";

(() => {
  const fileInput = document.querySelector("#audio-transcript-file");
  const language = document.querySelector("#speech-language");
  const selected = document.querySelector("#audio-transcript-selected");
  const start = document.querySelector("#audio-transcript-start");
  const cancel = document.querySelector("#audio-transcript-cancel");
  const status = document.querySelector("#audio-transcript-status");
  const resultWrap = document.querySelector("#audio-transcript-result-wrap");
  const result = document.querySelector("#audio-transcript-result");
  const insert = document.querySelector("#audio-transcript-insert");
  const download = document.querySelector("#audio-transcript-download");
  const editor = document.querySelector("#text-source");

  let audio;
  let activeJob;

  function setStatus(message, state) {
    status.textContent = message;
    status.classList.toggle("is-warning", state === "warning");
    status.classList.toggle("is-success", state === "success");
  }

  function updateTranscriptionControls() {
    start.disabled = Boolean(activeJob) || !audio;
    cancel.hidden = !activeJob;
  }

  function updateTranscriptActions() {
    const disabled = !result.value.trim();
    insert.disabled = disabled;
    download.disabled = disabled;
  }

  function clearTranscript() {
    resultWrap.hidden = true;
    result.value = "";
    updateTranscriptActions();
  }

  function abortTranscription() {
    const job = activeJob;
    activeJob = undefined;
    job?.abort();
  }

  function selectAudio(file, fromMicrophone = false) {
    abortTranscription();
    audio = file?.size ? file : undefined;
    selected.textContent = audio && fromMicrophone ? `Selected recording: ${audio.name}` : "";
    clearTranscript();
    if (!audio && file) setStatus("This audio file is empty. Choose another recording.", "warning");
    else setStatus(audio ? "Ready to transcribe." : "");
    updateTranscriptionControls();
    return Boolean(audio);
  }

  async function transcribeAudio() {
    if (!audio || activeJob) return;
    const job = new AbortController();
    activeJob = job;
    clearTranscript();
    updateTranscriptionControls();
    setStatus("Preparing audio…");

    try {
      const engine = window.KaiTranscription;
      if (!engine) throw new Error("Reload the page to load the transcription tool.");
      const transcript = await engine.transcribe(audio, {
        language: language.value.split("-")[0] || undefined,
        signal: job.signal,
        onProgress: (message) => {
          if (activeJob === job) setStatus(message);
        }
      });
      if (activeJob !== job) return;
      if (!transcript.trim()) {
        setStatus("No speech was recognized in this audio.", "warning");
        return;
      }
      result.value = transcript.trim();
      resultWrap.hidden = false;
      updateTranscriptActions();
      setStatus("Transcript ready. Review it before adding it to your text.", "success");
    } catch (error) {
      if (activeJob !== job) return;
      if (error?.name === "AbortError") setStatus("Transcription stopped.");
      else setStatus(error?.message || "Could not transcribe this audio. Please try again.", "warning");
    } finally {
      if (activeJob === job) {
        activeJob = undefined;
        updateTranscriptionControls();
      }
    }
  }

  function insertTranscript() {
    const text = result.value.trim();
    if (!text) return;
    const draft = editor.value;
    const separator = !draft || draft.endsWith("\n\n") ? "" : draft.endsWith("\n") ? "\n" : "\n\n";
    const updated = draft + separator + text;
    if (editor.maxLength >= 0 && updated.length > editor.maxLength) {
      setStatus("The transcript is too long to fit. Shorten it or make room in Your text.", "warning");
      return;
    }
    editor.value = updated;
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    insert.disabled = true;
    setStatus("Transcript added to your text.", "success");
    if (editor.hidden) setTextPreviewEditing(true);
    else editor.focus();
    editor.setSelectionRange(updated.length, updated.length);
  }

  function downloadTranscript() {
    const text = result.value;
    if (!audio || !text.trim()) return;
    const name = safePdfOutputName(audio.name.replace(/\.[^.]+$/, ""), "");
    const filename = name ? `${name}-transcript.txt` : "transcript.txt";
    downloadBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), filename, status);
    setStatus(`Downloaded ${filename}.`, "success");
  }

  fileInput.addEventListener("change", () => {
    selectAudio(fileInput.files?.[0]);
  });
  start.addEventListener("click", transcribeAudio);
  cancel.addEventListener("click", () => {
    abortTranscription();
    updateTranscriptionControls();
    setStatus("Transcription stopped.");
    start.focus();
  });
  result.addEventListener("input", updateTranscriptActions);
  insert.addEventListener("click", insertTranscript);
  download.addEventListener("click", downloadTranscript);

  window.KaiAudioTranscript = {
    setRecording(file) {
      fileInput.value = "";
      return selectAudio(file, true);
    }
  };
})();
