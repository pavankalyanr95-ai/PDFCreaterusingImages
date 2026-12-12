export const pdfAiModels = Object.freeze({
  summarize: Object.freeze({
    task: "summarization",
    model: "Xenova/distilbart-cnn-6-6",
    revision: "6b476295a3cf27d5b20e8c8b847a54ab8e5d0df9",
    maxCharacters: 60000,
    chunkCharacters: 2400
  }),
  translate: Object.freeze({
    task: "translation",
    model: "Xenova/m2m100_418M",
    revision: "9c374f0b7aca709787cea97b047bfbbd1559d177",
    maxCharacters: 30000,
    chunkCharacters: 1500
  })
});

export const pdfAiLanguages = Object.freeze([
  { code: "af", name: "Afrikaans" },
  { code: "ar", name: "Arabic" },
  { code: "bn", name: "Bengali" },
  { code: "bg", name: "Bulgarian" },
  { code: "ca", name: "Catalan" },
  { code: "zh", name: "Chinese" },
  { code: "hr", name: "Croatian" },
  { code: "cs", name: "Czech" },
  { code: "da", name: "Danish" },
  { code: "nl", name: "Dutch" },
  { code: "en", name: "English" },
  { code: "fi", name: "Finnish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "el", name: "Greek" },
  { code: "gu", name: "Gujarati" },
  { code: "he", name: "Hebrew" },
  { code: "hi", name: "Hindi" },
  { code: "hu", name: "Hungarian" },
  { code: "id", name: "Indonesian" },
  { code: "it", name: "Italian" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "fa", name: "Persian" },
  { code: "pl", name: "Polish" },
  { code: "pt", name: "Portuguese" },
  { code: "ro", name: "Romanian" },
  { code: "ru", name: "Russian" },
  { code: "es", name: "Spanish" },
  { code: "sw", name: "Swahili" },
  { code: "sv", name: "Swedish" },
  { code: "ta", name: "Tamil" },
  { code: "th", name: "Thai" },
  { code: "tr", name: "Turkish" },
  { code: "uk", name: "Ukrainian" },
  { code: "ur", name: "Urdu" },
  { code: "vi", name: "Vietnamese" }
]);

export function splitTextIntoChunks(text, maxCharacters) {
  if (!Number.isInteger(maxCharacters) || maxCharacters < 1) {
    throw new RangeError("Chunk size must be a positive integer.");
  }
  const words = String(text).match(/\S+/gu) ?? [];
  const chunks = [];
  let chunk = "";
  for (const word of words) {
    if (word.length > maxCharacters) {
      if (chunk) chunks.push(chunk);
      chunk = "";
      const characters = Array.from(word);
      for (let index = 0; index < characters.length; index += maxCharacters) {
        chunks.push(characters.slice(index, index + maxCharacters).join(""));
      }
      continue;
    }
    const candidate = chunk ? `${chunk} ${word}` : word;
    if (candidate.length > maxCharacters) {
      chunks.push(chunk);
      chunk = word;
    } else {
      chunk = candidate;
    }
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}
