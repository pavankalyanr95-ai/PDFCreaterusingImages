"""Private Python inference service for PDF summarization and translation."""
import json
import os
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

MAX_SUMMARY_CHARACTERS = 60_000
MAX_TRANSLATION_CHARACTERS = 30_000
SUMMARY_CHUNK_CHARACTERS = 2_400
TRANSLATION_CHUNK_CHARACTERS = 600

NLLB_LANGUAGES = {
    "af": "afr_Latn", "ar": "arb_Arab", "bn": "ben_Beng", "bg": "bul_Cyrl",
    "ca": "cat_Latn", "zh": "zho_Hans", "hr": "hrv_Latn", "cs": "ces_Latn",
    "da": "dan_Latn", "nl": "nld_Latn", "en": "eng_Latn", "fi": "fin_Latn",
    "fr": "fra_Latn", "de": "deu_Latn", "el": "ell_Grek", "gu": "guj_Gujr",
    "he": "heb_Hebr", "hi": "hin_Deva", "hu": "hun_Latn", "id": "ind_Latn",
    "it": "ita_Latn", "ja": "jpn_Jpan", "ko": "kor_Hang", "fa": "pes_Arab",
    "pl": "pol_Latn", "pt": "por_Latn", "ro": "ron_Latn", "ru": "rus_Cyrl",
    "es": "spa_Latn", "sw": "swh_Latn", "sv": "swe_Latn", "ta": "tam_Taml",
    "te": "tel_Telu", "th": "tha_Thai", "tr": "tur_Latn", "uk": "ukr_Cyrl",
    "ur": "urd_Arab", "vi": "vie_Latn",
}

_summary_pipeline = None
_translation_model = None
_translation_tokenizer = None
_inference_lock = threading.Lock()

class BoundedHTTPServer(ThreadingHTTPServer):
    request_queue_size = 8

    def __init__(self, address, handler):
        self._thread_slots = threading.BoundedSemaphore(8)
        super().__init__(address, handler)

    def process_request(self, request, client_address):
        if not self._thread_slots.acquire(blocking=False):
            self.shutdown_request(request)
            return
        try:
            super().process_request(request, client_address)
        except Exception:
            self._thread_slots.release()
            raise

    def process_request_thread(self, request, client_address):
        try:
            super().process_request_thread(request, client_address)
        finally:
            self._thread_slots.release()


def split_text(text, limit):
    words = text.split()
    chunks = []
    current = ""
    for word in words:
        if len(word) > limit:
            if current:
                chunks.append(current)
                current = ""
            for offset in range(0, len(word), limit):
                chunks.append(word[offset:offset + limit])
            continue
        candidate = f"{current} {word}" if current else word
        if len(candidate) > limit:
            chunks.append(current)
            current = word
        else:
            current = candidate
    if current:
        chunks.append(current)
    return chunks


def _get_summary_pipeline():
    global _summary_pipeline
    if _summary_pipeline is None:
        from transformers import pipeline
        _summary_pipeline = pipeline(
            "summarization",
            model="sshleifer/distilbart-cnn-12-6",
            revision="a4f8f3ea906ed274767e9906dbaede7531d660ff",
            device=-1,
        )
    return _summary_pipeline


def _get_translation_model():
    global _translation_model, _translation_tokenizer
    if _translation_model is None:
        from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
        model_name = "facebook/nllb-200-distilled-600M"
        revision = "f8d333a098d19b4fd9a8b18f94170487ad3f821d"
        _translation_tokenizer = AutoTokenizer.from_pretrained(model_name, revision=revision)
        _translation_model = AutoModelForSeq2SeqLM.from_pretrained(model_name, revision=revision)
    return _translation_tokenizer, _translation_model


def summarize(text):
    if not isinstance(text, str) or not text.strip() or len(text) > MAX_SUMMARY_CHARACTERS:
        raise ValueError("Provide PDF text within the summarization limit.")
    pipeline = _get_summary_pipeline()
    pending = split_text(text, SUMMARY_CHUNK_CHARACTERS)
    for _ in range(6):
        summaries = []
        for chunk in pending:
            word_count = len(chunk.split())
            minimum = min(20, max(6, int(word_count * 0.12)))
            maximum = min(120, max(minimum + 20, int(word_count * 0.48)))
            result = pipeline(
                chunk, min_length=minimum, max_length=maximum,
                do_sample=False, truncation=True,
            )
            value = result[0].get("summary_text", "").strip() if result else ""
            if not value:
                raise RuntimeError("The summarization model returned no text.")
            summaries.append(value)
        combined = "\n\n".join(summaries)
        if len(summaries) == 1:
            return combined
        pending = split_text(combined, SUMMARY_CHUNK_CHARACTERS)
    return "\n\n".join(pending)


def translate(text, source, target):
    if not isinstance(text, str) or not text.strip() or len(text) > MAX_TRANSLATION_CHARACTERS:
        raise ValueError("Provide PDF text within the translation limit.")
    if source not in NLLB_LANGUAGES or target not in NLLB_LANGUAGES:
        raise ValueError("Choose a supported source and target language.")
    if source == target:
        raise ValueError("Choose two different languages.")

    import torch
    tokenizer, model = _get_translation_model()
    tokenizer.src_lang = NLLB_LANGUAGES[source]
    target_id = tokenizer.convert_tokens_to_ids(NLLB_LANGUAGES[target])
    translated = []
    for chunk in split_text(text, TRANSLATION_CHUNK_CHARACTERS):
        inputs = tokenizer(chunk, return_tensors="pt", truncation=True, max_length=512)
        with torch.inference_mode():
            generated = model.generate(
                **inputs, forced_bos_token_id=target_id,
                max_new_tokens=512, num_beams=2,
            )
        value = tokenizer.batch_decode(generated, skip_special_tokens=True)[0].strip()
        if not value:
            raise RuntimeError("The translation model returned no text.")
        translated.append(value)
    return "\n\n".join(translated)


def handle_request(path, body):
    if not isinstance(body, dict) or not isinstance(body.get("text"), str):
        raise ValueError("Provide text to process.")
    feature = path.rsplit("/", 1)[-1]
    if feature == "summarize":
        if len(body["text"]) > MAX_SUMMARY_CHARACTERS:
            raise ValueError("Text exceeds the summarization limit.")
        return summarize(body["text"])
    if feature == "translate":
        if len(body["text"]) > MAX_TRANSLATION_CHARACTERS:
            raise ValueError("Text exceeds the translation limit.")
        return translate(body["text"], body.get("sourceLanguage"), body.get("targetLanguage"))
    raise ValueError("Unsupported AI operation.")


class Handler(BaseHTTPRequestHandler):
    server_version = "KAI-AI"

    def log_message(self, _format, *_args):
        return

    def _send(self, status, payload):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path != "/health":
            self._send(404, {"message": "Not found."})
            return
        self._send(200, {"ok": True})

    def do_POST(self):
        if self.path not in ("/v1/ai/summarize", "/v1/ai/translate"):
            self._send(404, {"message": "Not found."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length < 1 or length > 512 * 1024:
                raise ValueError("Request body is too large.")
            body = json.loads(self.rfile.read(length))
            if not _inference_lock.acquire(blocking=False):
                self._send(503, {"message": "The Python AI service is busy. Retry shortly."})
                return
            try:
                result = handle_request(self.path, body)
            finally:
                _inference_lock.release()
            self._send(200, {"result": result})
        except (ValueError, json.JSONDecodeError) as error:
            self._send(400, {"message": str(error)})
        except Exception as error:
            print(f"AI inference failed: {type(error).__name__}", flush=True)
            self._send(503, {"message": "The Python AI model is unavailable. Try again later."})


def main():
    address = os.environ.get("AI_HOST", "127.0.0.1")
    port = int(os.environ.get("AI_PORT", "8001"))
    server = BoundedHTTPServer((address, port), Handler)
    server.daemon_threads = True
    server.serve_forever()


if __name__ == "__main__":
    main()
