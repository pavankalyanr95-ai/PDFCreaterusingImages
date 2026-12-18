# 03 — Technology stack and dependencies

## Runtime and direct npm dependencies

Version ranges and Node engine requirement are from `package.json`; resolved versions are pinned by `package-lock.json`. Install with `npm ci` in the repository root.

| Dependency | Declared range | Purpose / use | License |
|---|---:|---|---|
| `bcryptjs` | `^3.0.3` (locked 3.0.3) | Hash/verify email passwords in `backend/email-auth.mjs` | BSD-3-Clause |
| `dotenv` | `^16.4.7` (locked 16.6.1) | Load local `.env` for database configuration | BSD-2-Clause |
| `express` | `^4.21.2` (locked 4.22.3) | API and static serving | MIT |
| `jose` | `^5.9.6` (locked 5.10.0) | OIDC ID-token verification and Apple client JWT | MIT |
| `nodemailer` | `^10.6.6` (locked 10.6.6) | SMTP verification/reset email | MIT-0 |
| `pg` | `^8.23.1` (locked 8.23.1) | PostgreSQL client/pool | MIT |
| `@babel/parser` | `^8.1.8` (locked 8.1.8) | Syntax-aware JavaScript/TypeScript source index generator (`scripts/update-project-index.mjs`) | MIT |
| `react` / `react-dom` | See `package.json` / lockfile | Page routing and tool launcher components | MIT |
| `vite` / `@vitejs/plugin-react` | See `package.json` / lockfile | Bundle the browser React entrypoint into `react-shell.js` | MIT |
| `typescript` / `@types/react` / `@types/react-dom` | See `package.json` / lockfile | Strict type checking for the migrated frontend components | Apache-2.0 / MIT |

Use the package lock as the authoritative source for resolved package metadata and licenses. No separate license audit was run.

Vite builds the React and TypeScript navigation for the tool and account pages. Browser JavaScript modules handle document conversions, PDF editing and account operations. Express serves the API and Python runs the conversion and AI workers.

The project index uses `@babel/parser` (rather than the repository's TypeScript 7 package, whose package surface does not expose the TypeScript compiler API) for JavaScript/TypeScript syntax trees. Python source declarations use the Python standard-library `ast` module. This is a development-only indexing dependency and is verified by `npm run docs:check`.

## Browser dependencies

Browser-facing conversion libraries are loaded lazily in `app.js`/`ocr.js`: Mammoth 1.9.0, docx 8.5.0, JSZip 3.10.1, Tesseract.js 6.0.1, Tesseract core 6.0.0, English trained data `@tesseract.js-data/eng@1.0.0/4.0.0_best_int`, Telugu/multilingual trained data from tessdata.projectnaptha.com, and UTIF.js 3.1.0 for TIFF decoding use configured external endpoints. UTIF.js is loaded only when a TIFF is selected; it decodes the first page locally in browser memory. UTIF.js is MIT-licensed; Tesseract.js is Apache-2.0, and language-data licensing/redistribution terms should be checked against each source package. No NPM runtime dependency or server component was added for this enhancement. Image OCR and TIFF decoding run in the browser; this feature does not send source files to the application backend. DOCX final preview parses the generated artifact with the existing Mammoth library; it does not reproduce Microsoft Word pagination exactly. PDF.js 4.10.38, pdf-lib 1.17.1 and fontkit 1.1.1 are bundled from npm packages for the PDF editor; the PDF.js worker, character maps and standard fonts ship as local static assets. `google-font-catalog.mjs` bundles the 1,961-family metadata snapshot for searchable, offline catalog access. Google Fonts CSS/font files are requested only for selected or automatically matched source families and needed Unicode subsets; document text is never included in requests. Run `npm run fonts:update` to refresh the snapshot from Google's public metadata before release.

## System software

| Software | Where needed | Evidence/configuration |
|---|---|---|
| Node.js >=22.13.0 / npm | Native API, worker, migration, tests | `package.json`, scripts |
| PostgreSQL 17 server/client | Compose deployment and native DB scripts | `compose.yaml`, `ops/local.sh` |
| Python 3, Pillow, Poppler (`pdfinfo`, `pdftotext`, `pdftoppm`), Tesseract English | Server worker conversions | `Dockerfile`, `backend/converter.py` |
| Docker Engine/Desktop + Compose plugin | Container deployment | `compose.yaml`, README |
| Git | Source control | Repository |
| Java | Only the separate `src/Main.java`; no Node integration | Java source |
| cloudflared | Optional named-tunnel Compose service; host CLI for Quick Tunnel | Compose image `cloudflare/cloudflared:2026.12.0` |

No Python virtual environment, Java build command, or Cloudflare host installation version is configured. The Java class has no Maven/Gradle project definition in the repository. Compatibility for running that standalone class depends on the local JDK and Java AWT/ImageIO environment.
