from __future__ import annotations

import hmac
import asyncio
import json
import logging
import os
import re
import shutil
import subprocess
import time
import zipfile
from io import BytesIO
from functools import lru_cache
from pathlib import Path
from typing import Annotated
from uuid import UUID, uuid4

import fitz
import fontTools.ttLib
import pikepdf
from docx import Document
from docx.shared import Mm
from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI, Header, HTTPException, Request, Response
from pydantic import BaseModel, Field
from fastapi.responses import FileResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pdf2docx import Converter
from starlette.concurrency import run_in_threadpool

MAX_UPLOAD_BYTES = 100 * 1024 * 1024
MAX_PAGES = 100
SESSION_TTL_SECONDS = 24 * 60 * 60
DATA_DIR = Path(os.environ.get("DOC_PROCESSOR_DATA", "/data"))
TOKEN_FILE = os.environ.get("KAI_DOC_PROCESSOR_TOKEN_FILE", "/run/secrets/docproc_token")
bearer = HTTPBearer(auto_error=False)
logger = logging.getLogger("kai.docproc")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    task = asyncio.create_task(expiry_sweep())
    try:
        yield
    finally:
        task.cancel()
        try:
            await task
        except asyncio.CancelledError:
            pass


app = FastAPI(title="KAI document processor", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)
PAGE_SIZES_MM = {
    "original": None,
    "a3": (297, 420),
    "a4": (210, 297),
    "a5": (148, 210),
    "letter": (215.9, 279.4),
    "legal": (215.9, 355.6),
}


@lru_cache(maxsize=1)
def installed_font_families() -> set[str]:
    try:
        result = subprocess.run(
            ["fc-list", "--format", "%{family}\\n"],
            check=False,
            capture_output=True,
            text=True,
            timeout=3,
        )
    except (OSError, subprocess.TimeoutExpired):
        return set()
    return {
        family.strip().casefold()
        for line in result.stdout.splitlines()
        for family in line.split(",")
        if family.strip()
    }


def internal_token() -> str:
    try:
        return Path(TOKEN_FILE).read_text(encoding="utf-8").strip()
    except OSError:
        return os.environ.get("KAI_DOC_PROCESSOR_TOKEN", "").strip()


async def read_bounded_body(request: Request, limit: int, label: str) -> bytes:
    content_length = request.headers.get("content-length")
    if content_length:
        try:
            declared_length = int(content_length)
        except ValueError as error:
            raise HTTPException(status_code=400, detail="Invalid request content length.") from error
        if declared_length < 0 or declared_length > limit:
            raise HTTPException(status_code=413, detail=f"{label} exceeds the {limit // (1024 * 1024)} MiB processing limit.")
    chunks = []
    total = 0
    async for chunk in request.stream():
        total += len(chunk)
        if total > limit:
            raise HTTPException(status_code=413, detail=f"{label} exceeds the {limit // (1024 * 1024)} MiB processing limit.")
        chunks.append(chunk)
    return b"".join(chunks)


async def require_internal_token(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> None:
    expected = internal_token()
    supplied = credentials.credentials if credentials else ""
    if not expected or not hmac.compare_digest(supplied, expected):
        raise HTTPException(status_code=401, detail="Invalid internal service token.")


def session_dir(session_id: str) -> Path:
    try:
        valid_id = str(UUID(session_id))
    except ValueError as error:
        raise HTTPException(status_code=404, detail="Document session not found.") from error
    directory = (DATA_DIR / valid_id).resolve()
    if directory.parent != DATA_DIR.resolve() or not (directory / "session.json").is_file():
        raise HTTPException(status_code=404, detail="Document session not found.")
    return directory


def load_metadata(directory: Path, owner_id: str) -> dict:
    metadata = json.loads((directory / "session.json").read_text(encoding="utf-8"))
    if not hmac.compare_digest(str(metadata["owner_id"]), owner_id):
        raise HTTPException(status_code=404, detail="Document session not found.")
    if time.time() - metadata["created_at"] > SESSION_TTL_SECONDS:
        shutil.rmtree(directory, ignore_errors=True)
        raise HTTPException(status_code=410, detail="Document session expired.")
    return metadata


def analyze_pdf(data: bytes) -> dict:
    try:
        document = fitz.open(stream=data, filetype="pdf")
    except Exception as error:
        raise HTTPException(status_code=400, detail="The uploaded file is not a readable PDF.") from error
    try:
        if document.is_encrypted:
            raise HTTPException(status_code=422, detail="Password-protected PDFs are not supported for reconstruction.")
        if not 1 <= document.page_count <= MAX_PAGES:
            raise HTTPException(status_code=413, detail=f"PDF must contain between 1 and {MAX_PAGES} pages.")
        pages = []
        fonts: dict[str, dict] = {}
        for page_number, page in enumerate(document, start=1):
            page_fonts = page.get_fonts(full=True)
            for item in page_fonts:
                xref, ext, font_type, base_name = item[:4]
                name = str(base_name)
                extracted = document.extract_font(xref) if xref else ("", "", "", b"")
                font_data = extracted[3]
                permissions = None
                if font_data:
                    try:
                        font_file = fontTools.ttLib.TTFont(BytesIO(font_data), lazy=True)
                        fs_type = int(font_file["OS/2"].fsType)
                        permissions = {
                            "restrictedEmbedding": bool(fs_type & 0x0002),
                            "previewAndPrintEmbedding": bool(fs_type & 0x0004),
                            "editableEmbedding": bool(fs_type & 0x0008),
                            "noSubsetting": bool(fs_type & 0x0100),
                            "bitmapOnly": bool(fs_type & 0x0200),
                        }
                        font_file.close()
                    except (KeyError, OSError, ValueError):
                        permissions = {"metadataAvailable": False}
                family_present = name.casefold() in installed_font_families()
                fonts.setdefault(name, {
                    "name": name,
                    "type": str(font_type),
                    "extension": str(ext),
                    "embeddedInPdf": bool(font_data),
                    "subset": bool(re.match(r"^[A-Z]{6}\+", name)),
                    "fontEmbeddingPermissions": permissions,
                    "exactFamilyInstalledInEditorImage": family_present,
                })
            text = page.get_text("dict", sort=True)
            spans = [
                span
                for block in text["blocks"] if "lines" in block
                for line in block["lines"] for span in line["spans"]
            ]
            pages.append({
                "page": page_number,
                "widthPoints": round(page.rect.width, 2),
                "heightPoints": round(page.rect.height, 2),
                "rotation": page.rotation,
                "textCharacters": sum(len(span["text"]) for span in spans),
                "imageCount": len(page.get_images(full=True)),
                "vectorDrawingCount": len(page.get_drawings()),
                "fontNames": sorted({span["font"] for span in spans}),
            })
        return {
            "pageCount": document.page_count,
            "pages": pages,
            "fonts": list(fonts.values()),
            "hasText": any(page["textCharacters"] for page in pages),
            "reconstructionEngine": "pdf2docx",
            "warnings": [
                "PDF-to-DOCX reconstruction is heuristic; verify text order, tables, graphics, font availability and pagination before accepting edits.",
                "Embedded PDF font data is not automatically equivalent to an installable DOCX font. Font names and subset availability are reported, not guaranteed.",
            ],
        }
    finally:
        document.close()


def create_docx(source_path: Path, output_path: Path) -> None:
    converter = Converter(str(source_path))
    try:
        converter.convert(str(output_path))
    finally:
        converter.close()
    if not zipfile.is_zipfile(output_path):
        raise RuntimeError("The PDF reconstruction engine did not create a valid DOCX package.")
    Document(output_path)


def persist_session(raw_pdf: bytes, owner_id: str) -> dict:
    if len(raw_pdf) < 8 or not raw_pdf.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="Upload a valid PDF.")
    if len(raw_pdf) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="PDF exceeds the 100 MiB processing limit.")
    analysis = analyze_pdf(raw_pdf)
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    session_id = str(uuid4())
    directory = DATA_DIR / session_id
    directory.mkdir(mode=0o700)
    source_path = directory / "source.pdf"
    docx_path = directory / "document.docx"
    source_path.write_bytes(raw_pdf)
    try:
        if analysis["hasText"]:
            create_docx(source_path, docx_path)
        else:
            analysis["ocrNeeded"] = True
            analysis["warnings"].append(
                "No selectable text was found. Run the optional PaddleOCR service to create a text-only editable reconstruction; scanned page backgrounds remain in the original PDF."
            )
        metadata = {
            "id": session_id,
            "owner_id": owner_id,
            "created_at": time.time(),
            "revision": 1,
            "analysis": analysis,
        }
        (directory / "session.json").write_text(json.dumps(metadata), encoding="utf-8")
        return public_metadata(metadata)
    except Exception:
        shutil.rmtree(directory, ignore_errors=True)
        raise


def public_metadata(metadata: dict) -> dict:
    return {
        "id": metadata["id"],
        "revision": metadata["revision"],
        "createdAt": int(metadata["created_at"]),
        "analysis": metadata["analysis"],
    }


async def cleanup_expired() -> None:
    if not DATA_DIR.exists():
        return
    cutoff = time.time() - SESSION_TTL_SECONDS
    for path in DATA_DIR.iterdir():
        if path.is_dir() and path.name != "lost+found":
            try:
                metadata = json.loads((path / "session.json").read_text(encoding="utf-8"))
                if metadata.get("created_at", 0) < cutoff:
                    shutil.rmtree(path)
            except (OSError, ValueError):
                try:
                    if time.time() - path.stat().st_mtime > SESSION_TTL_SECONDS:
                        shutil.rmtree(path, ignore_errors=True)
                except OSError:
                    logger.exception("Could not inspect an expired document session.")


async def expiry_sweep() -> None:
    while True:
        try:
            await cleanup_expired()
        except Exception:
            logger.exception("Document session expiry sweep failed.")
        await asyncio.sleep(3600)


@app.get("/health")
async def health() -> dict:
    return {"ok": bool(internal_token()), "engine": "pdf2docx", "ocr": "optional-paddleocr"}


@app.post("/internal/sessions", dependencies=[Depends(require_internal_token)])
async def create_session(
    request: Request,
    x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)],
) -> dict:
    raw_pdf = await read_bounded_body(request, MAX_UPLOAD_BYTES, "PDF")
    await cleanup_expired()
    return await run_in_threadpool(persist_session, raw_pdf, x_kai_owner_id)


@app.get("/internal/sessions/{session_id}", dependencies=[Depends(require_internal_token)])
async def get_session(
    session_id: str,
    x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)],
) -> dict:
    metadata = load_metadata(session_dir(session_id), x_kai_owner_id)
    return public_metadata(metadata)


class EditorKey(BaseModel):
    key: str = Field(min_length=37, max_length=128)


@app.put("/internal/sessions/{session_id}/editor-key", dependencies=[Depends(require_internal_token)])
async def set_editor_key(
    session_id: str,
    editor_key: EditorKey,
    x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)],
) -> dict:
    directory = session_dir(session_id)
    metadata = load_metadata(directory, x_kai_owner_id)
    if not editor_key.key.startswith(f"{session_id}-") or not re.fullmatch(r"[a-zA-Z0-9-]+", editor_key.key):
        raise HTTPException(status_code=400, detail="Invalid active editor key.")
    metadata["editor_key"] = editor_key.key
    (directory / "session.json").write_text(json.dumps(metadata), encoding="utf-8")
    return {"ok": True}


@app.get("/internal/sessions/{session_id}/editor-key", dependencies=[Depends(require_internal_token)])
async def get_editor_key(
    session_id: str,
    x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)],
) -> dict:
    metadata = load_metadata(session_dir(session_id), x_kai_owner_id)
    if not metadata.get("editor_key"):
        raise HTTPException(status_code=409, detail="Open the document editor before exporting.")
    return {"key": metadata["editor_key"]}


@app.get("/internal/sessions/{session_id}/source", dependencies=[Depends(require_internal_token)])
async def get_source(
    session_id: str,
    x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)],
) -> FileResponse:
    directory = session_dir(session_id)
    load_metadata(directory, x_kai_owner_id)
    return FileResponse(directory / "source.pdf", media_type="application/pdf", filename="source.pdf")


@app.get("/internal/sessions/{session_id}/docx", dependencies=[Depends(require_internal_token)])
async def get_docx(
    session_id: str,
    x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)],
) -> FileResponse:
    directory = session_dir(session_id)
    load_metadata(directory, x_kai_owner_id)
    if not (directory / "document.docx").is_file():
        raise HTTPException(status_code=409, detail="Run OCR before opening this scanned PDF in the editor.")
    return FileResponse(
        directory / "document.docx",
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        filename="editable-document.docx",
    )


@app.put("/internal/sessions/{session_id}/docx", dependencies=[Depends(require_internal_token)])
async def save_docx(
    session_id: str,
    request: Request,
    x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)],
) -> dict:
    directory = session_dir(session_id)
    metadata = load_metadata(directory, x_kai_owner_id)
    data = await read_bounded_body(request, MAX_UPLOAD_BYTES, "Edited DOCX")
    if len(data) < 4 or len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="Edited DOCX is empty or too large.")
    temp_path = directory / "document.next.docx"
    temp_path.write_bytes(data)
    try:
        if not zipfile.is_zipfile(temp_path):
            raise HTTPException(status_code=400, detail="ONLYOFFICE returned an invalid DOCX package.")
        Document(temp_path)
        os.replace(temp_path, directory / "document.docx")
    except Exception:
        temp_path.unlink(missing_ok=True)
        raise
    metadata["revision"] += 1
    (directory / "session.json").write_text(json.dumps(metadata), encoding="utf-8")
    return {"revision": metadata["revision"]}


class LayoutSettings(BaseModel):
    paper_size: str = Field(pattern=r"^(original|a3|a4|a5|letter|legal)$")
    orientation: str = Field(pattern=r"^(portrait|landscape)$")


@app.post("/internal/sessions/{session_id}/layout", dependencies=[Depends(require_internal_token)])
async def set_layout(
    session_id: str,
    settings: LayoutSettings,
    x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)],
) -> dict:
    directory = session_dir(session_id)
    metadata = load_metadata(directory, x_kai_owner_id)
    paper_dimensions = PAGE_SIZES_MM[settings.paper_size]
    if paper_dimensions is None:
        return {"revision": metadata["revision"], "paperSize": "original", "orientation": settings.orientation}

    docx_path = directory / "document.docx"
    temp_path = directory / "document.layout.docx"

    def update_layout() -> None:
        document = Document(docx_path)
        width_mm, height_mm = paper_dimensions
        if settings.orientation == "landscape":
            width_mm, height_mm = height_mm, width_mm
        for section in document.sections:
            section.page_width = Mm(width_mm)
            section.page_height = Mm(height_mm)
        document.save(temp_path)
        Document(temp_path)
        os.replace(temp_path, docx_path)

    try:
        await run_in_threadpool(update_layout)
    except Exception:
        temp_path.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail="Could not apply the requested page layout.")
    metadata["revision"] += 1
    metadata["paper_size"] = settings.paper_size
    metadata["orientation"] = settings.orientation
    (directory / "session.json").write_text(json.dumps(metadata), encoding="utf-8")
    return {"revision": metadata["revision"], "paperSize": settings.paper_size, "orientation": settings.orientation}


@app.delete("/internal/sessions/{session_id}", dependencies=[Depends(require_internal_token)])
async def delete_session(
    session_id: str,
    x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)],
) -> Response:
    directory = session_dir(session_id)
    load_metadata(directory, x_kai_owner_id)
    shutil.rmtree(directory)
    return Response(status_code=204)


@app.post("/internal/sessions/{session_id}/ocr", dependencies=[Depends(require_internal_token)])
async def ocr_session(
    session_id: str,
    x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)],
) -> dict:
    directory = session_dir(session_id)
    load_metadata(directory, x_kai_owner_id)
    try:
        from paddleocr import PaddleOCR
    except ImportError as error:
        raise HTTPException(status_code=503, detail="PaddleOCR is not installed in this document processor image.") from error

    def run_ocr() -> dict:
        import numpy
        from PIL import Image
        from io import BytesIO as ImageBytesIO

        engine = PaddleOCR(use_doc_orientation_classify=True, use_doc_unwarping=False, use_textline_orientation=True)
        document = fitz.open(directory / "source.pdf")
        pages = []
        try:
            for number, page in enumerate(document):
                scale = min(2, 3000 / max(page.rect.width, page.rect.height))
                pixmap = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
                image = numpy.asarray(Image.open(ImageBytesIO(pixmap.tobytes("png"))).convert("RGB"))
                result = engine.predict(image)
                lines = []
                for prediction in result or []:
                    data = getattr(prediction, "json", None)
                    if callable(data):
                        data = data()
                    if isinstance(data, dict):
                        data = data.get("res", data)
                    if isinstance(data, dict):
                        texts = data.get("rec_texts", [])
                        scores = data.get("rec_scores", [])
                        boxes = data.get("rec_polys", data.get("dt_polys", []))
                        lines.extend({
                            "text": str(text),
                            "confidence": float(scores[index]) if index < len(scores) else None,
                            "box": boxes[index].tolist() if index < len(boxes) and hasattr(boxes[index], "tolist")
                            else boxes[index] if index < len(boxes) else None,
                        } for index, text in enumerate(texts))
                lines.sort(key=lambda line: (
                    sum(point[1] for point in line["box"]) / len(line["box"])
                    if line["box"] else float("inf"),
                    min(point[0] for point in line["box"]) if line["box"] else float("inf")
                ))
                pages.append({"page": number + 1, "lines": lines})
        finally:
            document.close()
        return {"pages": pages}

    result = await run_in_threadpool(run_ocr)
    document = Document()
    all_lines = 0
    for page_index, page in enumerate(result["pages"]):
        if page_index:
            document.add_page_break()
        document.add_heading(f"Page {page['page']} OCR", level=2)
        for line in page["lines"]:
            document.add_paragraph(line["text"])
            all_lines += 1
    if not all_lines:
        raise HTTPException(status_code=422, detail="OCR did not recognize any text in this PDF.")
    docx_path = directory / "document.ocr.docx"
    await run_in_threadpool(document.save, docx_path)
    Document(docx_path)
    os.replace(docx_path, directory / "document.docx")
    metadata = load_metadata(directory, x_kai_owner_id)
    metadata["revision"] += 1
    metadata["analysis"]["ocrNeeded"] = False
    metadata["analysis"]["ocrApplied"] = True
    metadata["analysis"]["warnings"].append(
        "PaddleOCR text was reconstructed in reading order as editable paragraphs. Original scanned page backgrounds are not in the DOCX; compare the source PDF before accepting edits."
    )
    (directory / "session.json").write_text(json.dumps(metadata), encoding="utf-8")
    return {
        "revision": metadata["revision"],
        "recognizedLines": all_lines,
        "pageCount": len(result["pages"]),
    }


@app.post("/internal/optimize", dependencies=[Depends(require_internal_token)])
async def optimize_pdf_upload(request: Request) -> Response:
    data = await read_bounded_body(request, MAX_UPLOAD_BYTES, "PDF")
    if len(data) < 8 or len(data) > MAX_UPLOAD_BYTES or not data.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="Provide a valid PDF within the 100 MiB processing limit.")
    source_path = DATA_DIR / f"{uuid4()}.source.pdf"
    optimized_path = source_path.with_suffix(".optimized.pdf")
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    def optimize() -> tuple[bytes, int, bool]:
        try:
            with fitz.open(stream=data, filetype="pdf") as source:
                page_count = source.page_count
                source_text = [" ".join(page.get_text(sort=True).split()) for page in source]
                if not 1 <= page_count <= MAX_PAGES:
                    raise HTTPException(status_code=413, detail=f"PDF must contain between 1 and {MAX_PAGES} pages.")
            source_path.write_bytes(data)
            with pikepdf.open(source_path) as document:
                document.save(
                    optimized_path,
                    compress_streams=True,
                    recompress_flate=True,
                    object_stream_mode=pikepdf.ObjectStreamMode.generate,
                )
            with pikepdf.open(optimized_path) as optimized:
                if len(optimized.pages) != page_count:
                    raise RuntimeError("Lossless optimization changed the page count.")
            with fitz.open(optimized_path) as optimized_pdf:
                output_text = [" ".join(page.get_text(sort=True).split()) for page in optimized_pdf]
            if source_text != output_text:
                raise RuntimeError("Lossless optimization changed extracted PDF text.")
            optimized_bytes = optimized_path.read_bytes()
            used_optimized = len(optimized_bytes) < len(data)
            return (optimized_bytes if used_optimized else data), page_count, used_optimized
        finally:
            source_path.unlink(missing_ok=True)
            optimized_path.unlink(missing_ok=True)

    optimized, page_count, used_optimized = await run_in_threadpool(optimize)
    target_bytes = request.headers.get("x-kai-target-bytes")
    if target_bytes and not target_bytes.isdecimal():
        raise HTTPException(status_code=400, detail="Target PDF size must be a positive number of bytes.")
    target_value = int(target_bytes) if target_bytes else 0
    if target_value > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="Target PDF size cannot exceed 100 MiB.")
    return Response(
        optimized,
        media_type="application/pdf",
        headers={
            "X-KAI-Original-Bytes": str(len(data)),
            "X-KAI-Optimized-Bytes": str(len(optimized)),
            "X-KAI-Page-Count": str(page_count),
            "X-KAI-Optimization": "lossless-validated",
            "X-KAI-Optimization-Reduced": str(used_optimized).lower(),
            "X-KAI-Target-Met": str(bool(target_value and len(optimized) <= target_value)).lower()
            if target_value else "not-requested",
        },
    )


@app.post("/internal/sessions/{session_id}/optimize", dependencies=[Depends(require_internal_token)])
async def optimize_pdf(
    session_id: str,
    x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)],
) -> FileResponse:
    directory = session_dir(session_id)
    load_metadata(directory, x_kai_owner_id)
    source_path = directory / "source.pdf"
    optimized_path = directory / "optimized.pdf"

    def optimize() -> None:
        with pikepdf.open(source_path) as document:
            page_count = len(document.pages)
            document.save(
                optimized_path,
                compress_streams=True,
                recompress_flate=True,
                object_stream_mode=pikepdf.ObjectStreamMode.generate,
            )
        with pikepdf.open(optimized_path) as optimized:
            if len(optimized.pages) != page_count:
                raise RuntimeError("Lossless optimization changed the page count.")
        with fitz.open(optimized_path) as optimized_pdf:
            output_text = [" ".join(page.get_text(sort=True).split()) for page in optimized_pdf]
        with fitz.open(source_path) as source_pdf:
            source_text = [" ".join(page.get_text(sort=True).split()) for page in source_pdf]
        if source_text != output_text:
            optimized_path.unlink(missing_ok=True)
            raise RuntimeError("Lossless optimization changed extracted PDF text.")

    await run_in_threadpool(optimize)
    return FileResponse(optimized_path, media_type="application/pdf", filename="optimized.pdf")
