# KAI Studio — Document Tools

KAI is a lightweight, mobile-friendly document converter. It converts gallery images to PDF, Word documents (`.docx`) to PDF or edited Word documents, and PDF files to Word documents. All document processing happens in your browser; your files are never uploaded.

## Run

Serve this folder over HTTP and open it in a modern browser:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. Mobile devices can open the computer’s local network address on the same Wi-Fi. Conversion libraries load from jsDelivr, so an internet connection is needed the first time.

## Install on mobile

Deploy KAI over HTTPS (for example, Cloudflare Pages). On Android, open the site in Chrome and choose **Install app** or **Add to Home screen**. On iPhone or iPad, open the site in Safari, tap **Share**, then **Add to Home Screen**. The app shell is cached for reopening; document conversion libraries still require an internet connection.

## Conversions

- **Images to PDF:** select photos from a phone gallery or desktop, or use **Use camera / Take a photo** to capture images directly into the page list. Camera access is requested only after tapping the camera button and requires browser permission and HTTPS (or localhost); the stream stops after capture, closing the preview, or switching tools. If live camera access is unavailable, KAI opens the device's camera-capable image picker. Choose A3, A4, A5, Letter, or Legal pages and an optional 1, 2, 5, or 10 MB target. The target is best effort: optimization removes expendable JPEG metadata and losslessly compresses raster pixels, without downsampling or lowering image quality. JPEGs that need no cropping keep their original compressed image data. If a target cannot be reached without quality loss, KAI keeps full quality, creates the PDF, and reports that the target was exceeded.
- **Word to PDF:** choose a `.docx` file, edit the in-browser preview, optionally add a handwritten signature with a stylus, finger, or mouse, then drag to position and adjust width/height with sliders or exact pixel values; delete it if no longer needed. Named run fonts are retained, and embedded Word fonts are loaded locally for preview and printing where present. Use the browser print dialog’s **Save as PDF** option when ready. Formatting is converted to printable HTML and may differ from Microsoft Word.
- **Word to Word:** choose a `.docx` file, edit the in-browser preview with bold, italic, underline, headings, lists, font family, text size, text color, paragraph alignment, and find/replace. Named fonts are retained, and embedded fonts are copied into the edited document where present. Optionally add and position a handwritten signature, set its width and height with sliders or exact pixel values, or delete it, then download a new `.docx`. Paragraph indentation and editable table structure/column widths are retained where available; complex Word-specific formatting may differ.
- **PDF to Word:** choose editable text, full-page images, or OCR for scanned pages. OCR recognizes printed English text locally in the browser; review names, numbers, and layout before downloading because recognition can make mistakes. OCR engine and language data are downloaded on demand. All modes allow editing the preview and adding a handwritten signature before exporting to Word.
- **PDF Tools:** merge multiple PDFs in a chosen order; split page ranges into separate files (for example `1-3,5; 6-8`); reorder all pages (for example `3,1,2`); rotate, remove, or extract selected pages. The **PDF to PDF** tool also offers batch processing with best-effort compression, A4/Letter/Legal resizing, text watermarks, or image flattening with quality settings; successful outputs are bundled in a ZIP, and any failed files are reported. Compression may not shrink already optimized PDFs; flattening removes selectable text. Editing creates new files and leaves the originals unchanged. PDF processing happens locally in the browser; libraries load on demand.
