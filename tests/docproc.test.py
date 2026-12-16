import asyncio
import os
import sys
import tempfile
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

os.environ["KAI_DOC_PROCESSOR_TOKEN"] = "test-internal-token"

import fitz
from docx import Document
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from backend.docproc import app as processor


class InMemoryRequest:
    def __init__(self, data: bytes, headers: dict[str, str] | None = None):
        self.data = data
        self.headers = headers or {}

    async def stream(self):
        yield self.data


class DocumentProcessorTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        processor.DATA_DIR = Path(self.temp_dir.name)
        document = fitz.open()
        page = document.new_page(width=612, height=792)
        page.insert_text((72, 72), "Synthetic document paragraph for reconstruction.")
        page.insert_text((72, 96), "Additional text preserves line flow.")
        self.pdf_bytes = document.tobytes()
        document.close()
        self.session = processor.persist_session(self.pdf_bytes, "owner-test")

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_analysis_and_session_isolation(self):
        analysis = processor.analyze_pdf(self.pdf_bytes)
        self.assertEqual(analysis["pageCount"], 1)
        self.assertTrue(analysis["hasText"])
        self.assertEqual(self.session["analysis"]["reconstructionEngine"], "pdf2docx")
        with self.assertRaises(HTTPException) as error:
            processor.load_metadata(processor.session_dir(self.session["id"]), "different-owner")
        self.assertEqual(error.exception.status_code, 404)

    def test_layout_updates_docx_and_revision(self):
        result = asyncio.run(processor.set_layout(
            self.session["id"],
            processor.LayoutSettings(paper_size="a4", orientation="landscape"),
            "owner-test",
        ))
        self.assertEqual(result["revision"], 2)
        document = Document(processor.session_dir(self.session["id"]) / "document.docx")
        section = document.sections[0]
        self.assertGreater(section.page_width, section.page_height)
        self.assertAlmostEqual(section.page_width.inches, 11.69, delta=0.1)

    def test_lossless_optimizer_preserves_page_count_and_text(self):
        response = asyncio.run(processor.optimize_pdf_upload(InMemoryRequest(self.pdf_bytes)))
        self.assertEqual(response.headers["X-KAI-Page-Count"], "1")
        self.assertEqual(response.headers["X-KAI-Optimization"], "lossless-validated")
        with fitz.open(stream=response.body, filetype="pdf") as output:
            self.assertEqual(output.page_count, 1)
            self.assertIn("Synthetic document paragraph", output[0].get_text())

    def test_internal_token_is_required(self):
        good = HTTPAuthorizationCredentials(scheme="Bearer", credentials="test-internal-token")
        bad = HTTPAuthorizationCredentials(scheme="Bearer", credentials="wrong")
        asyncio.run(processor.require_internal_token(good))
        with self.assertRaises(HTTPException) as error:
            asyncio.run(processor.require_internal_token(bad))
        self.assertEqual(error.exception.status_code, 401)


if __name__ == "__main__":
    unittest.main()
