import asyncio
import os
import sys
import tempfile
import unittest
from io import BytesIO
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

os.environ["KAI_DOC_PROCESSOR_TOKEN"] = "test-internal-token"

import fitz
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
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
        self.assertTrue(analysis["fonts"])
        font = analysis["fonts"][0]
        self.assertTrue(font["fontResourceId"])
        self.assertIn("familyName", font)
        self.assertIn("fontEmbeddingPermissions", font)
        self.assertTrue(font["usageProfiles"])
        self.assertNotIn("Synthetic document paragraph", str(font))
        with self.assertRaises(HTTPException) as error:
            processor.load_metadata(processor.session_dir(self.session["id"]), "different-owner")
        self.assertEqual(error.exception.status_code, 404)

    def test_subset_font_names_are_normalized_without_losing_pdf_identity(self):
        source_name = "ABCDEF+TimesNewRomanPSMT"
        inspected = processor.inspect_embedded_font(b"", source_name)

        self.assertEqual(inspected["familyName"], "TimesNewRomanPSMT")
        self.assertEqual(inspected["postScriptName"], "TimesNewRomanPSMT")
        self.assertEqual(processor.normalized_pdf_font_name(source_name), "TimesNewRomanPSMT")

    def test_embedded_font_inspection_reads_identity_metrics_glyphs_and_permissions(self):
        builder = FontBuilder(1000, isTTF=True)
        glyph_order = [".notdef", "space", "A", "B"]
        builder.setupGlyphOrder(glyph_order)
        builder.setupCharacterMap({32: "space", 65: "A", 66: "B"})
        glyphs = {}
        for glyph_name in glyph_order:
            glyphs[glyph_name] = TTGlyphPen(None).glyph()
        builder.setupGlyf(glyphs)
        builder.setupHorizontalMetrics({glyph_name: (600, 0) for glyph_name in glyph_order})
        builder.setupHorizontalHeader(ascent=800, descent=-200)
        builder.setupNameTable({
            "familyName": "KAI Test Sans",
            "styleName": "Bold Italic",
            "uniqueFontIdentifier": "KAI Test Sans Bold Italic",
            "fullName": "KAI Test Sans Bold Italic",
            "psName": "KAITestSans-BoldItalic",
            "version": "Version 1.0",
        })
        builder.setupOS2(
            sTypoAscender=800,
            sTypoDescender=-200,
            usWinAscent=800,
            usWinDescent=200,
            usWeightClass=700,
            usWidthClass=5,
            fsSelection=0x21,
            fsType=0x0002,
            sCapHeight=700,
            sxHeight=500,
        )
        builder.setupPost(italicAngle=-12)
        builder.setupMaxp()
        builder.setupHead()
        builder.font["head"].macStyle = 3
        font_buffer = BytesIO()
        builder.font.save(font_buffer)

        inspected = processor.inspect_embedded_font(font_buffer.getvalue(), "ABCDEF+SubsetAlias")

        self.assertEqual(inspected["familyName"], "KAI Test Sans")
        self.assertEqual(inspected["fullName"], "KAI Test Sans Bold Italic")
        self.assertEqual(inspected["postScriptName"], "KAITestSans-BoldItalic")
        self.assertEqual(inspected["weightClass"], 700)
        self.assertTrue(inspected["italic"])
        self.assertEqual(inspected["metrics"]["unitsPerEm"], 1000)
        self.assertEqual(inspected["glyphCount"], 3)
        self.assertIn("U+0041-U+0042", inspected["unicodeRanges"])
        self.assertEqual(inspected["fontEmbeddingPermissions"]["embeddingStatus"], "restricted")

    def test_analysis_reports_mixed_font_sizes_and_styles_without_document_text(self):
        pdf = fitz.open()
        page = pdf.new_page()
        page.insert_text((72, 72), "Regular line", fontname="helv", fontsize=12)
        page.insert_text((72, 96), "Bold line", fontname="hebo", fontsize=16)
        analysis = processor.analyze_pdf(pdf.tobytes())
        pdf.close()

        profiles = [
            profile
            for font in analysis["fonts"]
            for profile in font["usageProfiles"]
        ]
        self.assertIn((12.0, 400, "normal"), {
            (profile["fontSizePoints"], profile["observedWeight"], profile["observedStyle"])
            for profile in profiles
        })
        self.assertIn((16.0, 700, "normal"), {
            (profile["fontSizePoints"], profile["observedWeight"], profile["observedStyle"])
            for profile in profiles
        })
        self.assertNotIn("Regular line", str(analysis["fonts"]))
        self.assertNotIn("Bold line", str(analysis["fonts"]))

    def test_analysis_limits_font_inventory_and_usage_profiles_with_warnings(self):
        pdf = fitz.open()
        page = pdf.new_page()
        page.insert_text((72, 72), "Regular line", fontname="helv", fontsize=12)
        page.insert_text((72, 96), "Larger regular line", fontname="helv", fontsize=16)
        page.insert_text((72, 120), "Bold line", fontname="hebo", fontsize=14)
        pdf_bytes = pdf.tobytes()
        pdf.close()

        original_resource_limit = processor.MAX_FONT_RESOURCES
        original_profile_limit = processor.MAX_FONT_USAGE_PROFILES
        processor.MAX_FONT_RESOURCES = 1
        processor.MAX_FONT_USAGE_PROFILES = 1
        try:
            analysis = processor.analyze_pdf(pdf_bytes)
        finally:
            processor.MAX_FONT_RESOURCES = original_resource_limit
            processor.MAX_FONT_USAGE_PROFILES = original_profile_limit

        self.assertTrue(analysis["fontInventoryTruncated"])
        self.assertTrue(analysis["fontUsageProfilesTruncated"])
        self.assertTrue(any("font inventory reached" in warning.lower() for warning in analysis["warnings"]))
        self.assertTrue(any("usage profiles reached" in warning.lower() for warning in analysis["warnings"]))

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
