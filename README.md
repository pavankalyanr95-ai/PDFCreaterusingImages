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

## Account-backed signature library (backend scaffold)

The **Signature library** dialog keeps the existing local signing workflow available. Google/Apple sign-in and cross-device signature sync are intentionally disabled until your backend is deployed; this static application does not include OAuth credentials or a signature-storage service. To enable the UI, configure the same-origin API before `signature-account.js` loads:

```html
<script>
  window.KAI_SIGNATURE_CONFIG = { enabled: true, apiBaseUrl: "/api" };
</script>
<script src="signature-account.js" defer></script>
```

The backend owns the OAuth provider flows and secure sessions. The frontend expects these same-origin routes:

| Route | Contract |
| --- | --- |
| `GET /api/auth/session` | `200` with `{ "user": { "id": "...", "name": "...", "email": "..." }, "csrfToken": "..." }`; return `401` when signed out. |
| `GET /api/auth/google`, `GET /api/auth/apple` | Begin the provider flow, validate OAuth state/nonce (and PKCE where supported), then redirect back to KAI with `?signature_auth=connected` or `?signature_auth=error`. Validate `return_to` against an allowlist; never redirect to an arbitrary URL. |
| `POST /api/auth/logout` | End the server session; require the `X-CSRF-Token` header and return `204` or JSON. |
| `GET /api/signatures` | Return `{ "signatures": [{ "id": "...", "name": "...", "dataUrl": "data:image/png;base64,..." }] }` for the authenticated user. |
| `POST /api/signatures` | Accept `{ "name": "...", "dataUrl": "data:image/png;base64,..." }`, enforce ownership, size/type limits, and CSRF validation, then persist and return success JSON or `204`. |
| `DELETE /api/signatures/{id}` | Delete only a signature owned by the authenticated user; require CSRF validation and return `204` or JSON. |

Use `HttpOnly`, `Secure`, `SameSite=Lax` session cookies, rotate sessions after authentication, and protect state-changing routes against CSRF. Do not put access or refresh tokens in browser storage. Validate payloads and authorization server-side; apply rate limits and data-retention controls, and encrypt stored signature images at rest. The service worker deliberately does not cache `/api` responses. Account-saved signatures are reusable image signatures, not identity verification or certificate-backed PDF digital signatures.
