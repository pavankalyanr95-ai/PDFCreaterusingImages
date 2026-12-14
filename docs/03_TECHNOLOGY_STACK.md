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
| `@pdf-lib/fontkit` | `^1.1.1` | Embed supported source/custom fonts during PDF editing | MIT |
| `react` / `react-dom` | See `package.json` / lockfile | Typed component UI for the tool launcher | MIT |
| `vite` / `@vitejs/plugin-react` | See `package.json` / lockfile | Bundle the browser React entrypoint into `react-shell.js` | MIT |
| `typescript` / `@types/react` / `@types/react-dom` | See `package.json` / lockfile | Strict type checking for the migrated frontend components | Apache-2.0 / MIT |

Use the package lock as the authoritative source for resolved package metadata and licenses. No separate license audit was run.

The React migration is incremental: the homepage tool-card launcher is currently React + TypeScript, built with Vite. Existing conversion modules, PDF editors, and account UI remain JavaScript; Express remains the API and Python remains the conversion/AI worker language.

## Browser dependencies

The PDF editor and shared PDF tools package PDF.js 4.10.38, pdf-lib 1.17.1 and fontkit 1.1.1 from npm development dependencies into `dist/pdf-runtime/`, together with the PDF.js worker, character maps and standard fonts. Editor PDF parsing, font embedding and exports are served same-origin; their PDF engine does not depend on third-party CDNs. Other browser-facing conversion libraries remain lazy-loaded from their existing jsDelivr URLs in `app.js`/`ocr.js`, including Mammoth 1.9.0, docx 8.5.0, JSZip 3.10.1, Tesseract.js 6.0.1, Tesseract core 6.0.0 and English trained data `@tesseract.js-data/eng@1.0.0/4.0.0_best_int`. `google-font-catalog.mjs` bundles the 1,961-family metadata snapshot for searchable, offline catalog access. Google Fonts CSS/font files are requested only for selected or automatically matched source families and needed Unicode subsets; document text is never included in requests. Run `npm run fonts:update` to refresh the snapshot from Google's public metadata before release.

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
