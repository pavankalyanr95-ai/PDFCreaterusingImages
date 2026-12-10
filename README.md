# KAI Studio — Document Tools

KAI is a lightweight, mobile-friendly document converter for images, PDFs, Word documents (`.docx`), and plain text. All document processing happens in your browser, and your files stay on your device.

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
- **Edit PDF in preview:** in **PDF Tools → PDF to PDF**, select **Edit PDF in preview** and open one PDF. Switch between pages to add, edit, drag, or remove text boxes and fill supported PDF text fields. Download a new PDF with your edits. Existing static page content stays as the background.
- **Text to PDF and Word:** open **Text tools** and type directly in **Editable preview**. Choose a page size, font, alignment, and line spacing, then select **View PDF pages** to check the final layout. Click the page or select **Edit text** to return to the draft. Both downloads use the edited text. Word lays out the text when it opens the `.docx` and supports characters outside the built-in PDF fonts.
- **Voice to text:** in **Text tools**, choose an audio file or record from the microphone, then select **Transcribe recording**. Edit the transcript, download it as `.txt`, or add it to the document for PDF or Word export. File formats depend on your browser. Recordings up to 30 minutes and 100 MiB are processed locally after a first-use speech model download of about 60 MB. Choose **Start live dictation** to put speech directly into the document. Live dictation requires a supported browser and can use its online speech service. Microphone access requires permission and HTTPS or localhost.

## Account-backed signature library

The repo now includes a Node.js API that serves KAI and supports Google/Apple OAuth, secure sessions, and saved-signature storage. It deliberately enables only providers whose credentials are configured. Until credentials are added and the backend is deployed, the signature library correctly remains unavailable and local document signing continues to work.

### Deploy a free Render test service

The included `render.yaml` creates a free Node service. In Render, choose **New → Blueprint**, connect this repository, and deploy. Confirm the service URL and set `APP_ORIGIN` to that exact HTTPS origin in the Render environment settings, then redeploy. The free instance may sleep when idle and its database is ephemeral; signatures can disappear after restarts or redeploys. Use this only to test sign-in and sync, not for important saved signatures.

### Run the backend

Use Node.js 20 or later. Copy `.env.example` to `.env`, add the provider settings below, then run:

```sh
npm install
npm start
```

Open `http://localhost:8000`. Configure an `APP_ORIGIN` matching the exact browser origin in use (including port), and keep `.env` private. In production, set `NODE_ENV=production`, use an HTTPS `APP_ORIGIN`, and set `TRUST_PROXY=true` only when the app is behind a trusted single reverse proxy. Set `DB_PATH` to durable storage; ephemeral container filesystems will lose accounts and saved signatures on redeploy. The service worker does not cache API or provider-configuration responses.

### Configure Google and Apple

Create OAuth apps in the Google Cloud Console and Apple Developer portal, then set the credentials in Render's environment settings—not in source control or chat.

- Google: set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Register `${APP_ORIGIN}/api/auth/google/callback` as an authorized redirect URI.
- Apple: set `APPLE_CLIENT_ID` to the Sign in with Apple Services ID, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, and `APPLE_PRIVATE_KEY` to the contents of the Apple `.p8` key. Register `${APP_ORIGIN}/api/auth/apple/callback` as the return URL for the Services ID and enable Sign in with Apple for its primary App ID. Apple requires a verified HTTPS domain; local HTTP development cannot complete Apple sign-in.

After redeploying, the app reads provider availability from `/signature-config.js`; configured providers become clickable automatically. The server validates OAuth state and nonce for both providers, PKCE for Google, and provider identity tokens; it uses `HttpOnly`/`SameSite=Lax` session cookies (`Secure` in production), enforces same-origin and CSRF checks for writes, and stores signatures in SQLite scoped to the signed-in account. Keep the database on encrypted durable storage and protect backups. No OAuth tokens are stored in browser storage.

The API provides `GET /api/auth/session`, `GET /api/auth/{google,apple}`, their OAuth callbacks, `POST /api/auth/logout`, and authenticated `GET/POST /api/signatures` plus `DELETE /api/signatures/{id}`. Account-saved signatures are reusable image signatures, not identity verification or certificate-backed PDF digital signatures.
