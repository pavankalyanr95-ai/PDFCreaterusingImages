import contextlib
import json
import sys
import threading
import types
import urllib.error
import urllib.request
import unittest
from unittest.mock import patch

from backend import ai_service


class FakeTokenizer:
    src_lang = None

    def __call__(self, _text, **_kwargs):
        return {"input_ids": [1]}

    def convert_tokens_to_ids(self, code):
        return code

    def batch_decode(self, _generated, **_kwargs):
        return ["Translated result"]


class FakeModel:
    def generate(self, **kwargs):
        self.last_generation = kwargs
        return ["generated"]


class AiServiceTests(unittest.TestCase):
    def setUp(self):
        self.server = ai_service.BoundedHTTPServer(("127.0.0.1", 0), ai_service.Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base_url = f"http://127.0.0.1:{self.server.server_port}"

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=2)

    def test_health_is_available_and_busy_inference_is_rejected(self):
        with urllib.request.urlopen(f"{self.base_url}/health", timeout=2) as response:
            self.assertEqual(json.loads(response.read()), {"ok": True})

        payload = json.dumps({"text": "test"}).encode()
        request = urllib.request.Request(
            f"{self.base_url}/v1/ai/summarize",
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        ai_service._inference_lock.acquire()
        try:
            with self.assertRaises(urllib.error.HTTPError) as error:
                urllib.request.urlopen(request, timeout=2)
            self.assertEqual(error.exception.code, 503)
        finally:
            ai_service._inference_lock.release()

    def test_split_text_preserves_words_and_caps_chunks(self):
        source = "alpha beta gamma delta"
        chunks = ai_service.split_text(source, 10)
        self.assertTrue(all(len(chunk) <= 10 for chunk in chunks))
        self.assertEqual(" ".join(chunks), source)
        self.assertEqual(ai_service.split_text("", 10), [])

    def test_summary_is_chunked_and_combined(self):
        processed = []

        def fake_pipeline(text, **_kwargs):
            processed.append(text)
            return [{"summary_text": f"Summary {len(text)}"}]

        with patch.object(ai_service, "_get_summary_pipeline", return_value=fake_pipeline):
            result = ai_service.summarize("word " * 1_000)
        self.assertGreater(len(processed), 3)
        self.assertEqual(result.count("Summary"), 1)

    def test_translation_supports_telugu_and_uses_nllb_target_code(self):
        tokenizer = FakeTokenizer()
        model = FakeModel()
        torch_stub = types.SimpleNamespace(inference_mode=contextlib.nullcontext)
        with patch.dict(sys.modules, {"torch": torch_stub}), patch.object(
            ai_service, "_get_translation_model", return_value=(tokenizer, model)
        ):
            result = ai_service.translate("Hello there.", "en", "te")
        self.assertEqual(result, "Translated result")
        self.assertEqual(tokenizer.src_lang, "eng_Latn")
        self.assertEqual(model.last_generation["forced_bos_token_id"], "tel_Telu")

    def test_input_limits_and_language_pairs_are_checked(self):
        self.assertEqual(len(ai_service.NLLB_LANGUAGES), 38)
        with self.assertRaises(ValueError):
            ai_service.summarize(" ")
        with self.assertRaises(ValueError):
            ai_service.translate("Hello", "en", "en")
        with self.assertRaises(ValueError):
            ai_service.translate("Hello", "xx", "te")
        with self.assertRaises(ValueError):
            ai_service.handle_request("/v1/ai/unknown", {"text": "Hello"})


if __name__ == "__main__":
    unittest.main()
