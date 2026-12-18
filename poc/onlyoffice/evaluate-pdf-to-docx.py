#!/usr/bin/env python3
"""Reconstruct a PDF to DOCX and report measurable, non-certifying diagnostics."""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

import fitz
from docx import Document
from pdf2docx import Converter


def tokens(value: str) -> Counter[str]:
    return Counter(re.findall(r"[\w.-]+", value.casefold()))


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("Usage: evaluate-pdf-to-docx.py INPUT.pdf OUTPUT.docx")

    source_path = Path(sys.argv[1])
    output_path = Path(sys.argv[2])
    converter = Converter(str(source_path))
    try:
        converter.convert(str(output_path))
    finally:
        converter.close()

    source = fitz.open(source_path)
    source_text = "\n".join(page.get_text(sort=True) for page in source)
    source_spans = [
        span
        for page in source
        for block in page.get_text("dict")["blocks"]
        if "lines" in block
        for line in block["lines"]
        for span in line["spans"]
    ]
    output = Document(output_path)
    output_text = "\n".join(
        [paragraph.text for paragraph in output.paragraphs]
        + [
            cell.text
            for table in output.tables
            for row in table.rows
            for cell in row.cells
        ]
    )
    source_tokens = tokens(source_text)
    output_tokens = tokens(output_text)
    source_token_count = sum(source_tokens.values())
    matched_token_count = sum((source_tokens & output_tokens).values())
    output_runs = [
        run
        for paragraph in output.paragraphs
        for run in paragraph.runs
    ] + [
        run
        for table in output.tables
        for row in table.rows
        for cell in row.cells
        for paragraph in cell.paragraphs
        for run in paragraph.runs
    ]
    section = output.sections[0] if output.sections else None

    report = {
        "source_pages": len(source),
        "source_page_sizes_points": [
            [round(page.rect.width, 2), round(page.rect.height, 2)]
            for page in source
        ],
        "source_font_names": sorted({span["font"] for span in source_spans}),
        "source_image_counts": [len(page.get_images(full=True)) for page in source],
        "source_vector_drawing_counts": [len(page.get_drawings()) for page in source],
        "docx_section_count": len(output.sections),
        "docx_first_section_size_inches": (
            [round(section.page_width.inches, 2), round(section.page_height.inches, 2)]
            if section else None
        ),
        "docx_paragraph_count": len(output.paragraphs),
        "docx_table_count": len(output.tables),
        "docx_inline_image_count": len(output.inline_shapes),
        "docx_font_families": sorted(
            {run.font.name for run in output_runs if run.font.name}
        ),
        "docx_bold_run_count": sum(run.bold is True for run in output_runs),
        "source_token_count": source_token_count,
        "matched_token_count": matched_token_count,
        "token_recall": (
            round(matched_token_count / source_token_count, 4)
            if source_token_count else 1.0
        ),
        "missing_source_tokens": list((source_tokens - output_tokens).elements()),
        "warning": (
            "Metrics do not prove visual fidelity. DOCX pagination and font rendering "
            "require an office engine; compare the exported PDF with the original."
        ),
    }
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
