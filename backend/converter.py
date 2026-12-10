"""Convert one private file using an isolated worker directory."""
import os
import re
import resource
import subprocess
import sys
import warnings
from pathlib import Path

from PIL import Image, ImageOps, UnidentifiedImageError

MAX_BYTES = 16 * 1024 * 1024
MAX_PAGES = 100
Image.MAX_IMAGE_PIXELS = 25_000_000
warnings.simplefilter("error", Image.DecompressionBombWarning)


def progress(value):
    print(value, flush=True)


def command(*args):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE,
                          stderr=subprocess.DEVNULL, env={**os.environ, "LC_ALL": "C"}).stdout


def page_count(source):
    metadata = command("pdfinfo", str(source))
    match = re.search(rb"^Pages:\s*(\d+)\s*$", metadata, re.M)
    if not match or not 1 <= int(match.group(1)) <= MAX_PAGES:
        raise ValueError("PDF must contain between 1 and 100 pages.")
    return int(match.group(1))


def convert(kind, mime, source, dest):
    progress(5)
    if mime == "application/pdf":
        pages = page_count(source)
        progress(12)
        if kind == "pdf-text":
            command("pdftotext", "-enc", "UTF-8", str(source), str(dest))
        elif kind == "ocr-text":
            with dest.open("wb") as result:
                for page in range(1, pages + 1):
                    base = dest.parent / "page"
                    command("pdftoppm", "-f", str(page), "-l", str(page), "-singlefile",
                            "-scale-to", "2200", "-gray", "-png", str(source), str(base))
                    result.write(command("tesseract", str(base.with_suffix(".png")), "stdout", "-l", "eng"))
                    result.write(b"\n")
                    progress(12 + page * 80 // pages)
        else:
            raise ValueError("Unsupported PDF operation.")
    else:
        with Image.open(source, formats=["JPEG", "PNG"]) as image:
            if image.format != {"image/png": "PNG", "image/jpeg": "JPEG"}.get(mime):
                raise ValueError("Image content does not match its type.")
            oriented = ImageOps.exif_transpose(image)
            progress(35)
            if kind == "image-png":
                oriented.save(dest, format="PNG")
            elif kind == "image-pdf":
                rgba = oriented.convert("RGBA")
                canvas = Image.new("RGB", rgba.size, "white")
                canvas.paste(rgba, mask=rgba.getchannel("A"))
                canvas.save(dest, format="PDF", resolution=96, quality=95)
            elif kind == "ocr-text":
                raster = dest.parent / "page.png"
                oriented.thumbnail((3000, 3000))
                oriented.save(raster, format="PNG")
                progress(55)
                dest.write_bytes(command("tesseract", str(raster), "stdout", "-l", "eng"))
            else:
                raise ValueError("Unsupported image operation.")
    if dest.stat().st_size > MAX_BYTES:
        raise ValueError("Output exceeds the 16 MiB limit.")
    if kind in ("ocr-text", "pdf-text") and not dest.read_bytes().strip():
        raise ValueError("No readable text was found.")
    progress(95)


if __name__ == "__main__":
    os.umask(0o077)
    resource.setrlimit(resource.RLIMIT_FSIZE, (MAX_BYTES, MAX_BYTES))
    if sys.platform.startswith("linux"):
        resource.setrlimit(resource.RLIMIT_AS, (1024**3, 1024**3))
    try:
        convert(sys.argv[1], sys.argv[2], Path(sys.argv[3]), Path(sys.argv[4]))
    except FileNotFoundError:
        sys.exit("A required conversion tool is unavailable.")
    except (subprocess.CalledProcessError, UnidentifiedImageError, OSError):
        sys.exit("Conversion failed. Check the file format, size and encryption.")
    except (Image.DecompressionBombError, Image.DecompressionBombWarning):
        sys.exit("Image exceeds the 25 megapixel limit.")
    except ValueError as error:
        sys.exit(str(error))
