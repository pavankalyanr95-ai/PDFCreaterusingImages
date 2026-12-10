# 00 — Application overview

## Identity and purpose

**KAI Studio** is a browser-based document productivity application with a static, on-device tools experience and an optional self-hosted account workspace. The package is `kai-studio` version `1.0.0` (`package.json`). It has no separate release/version file. The repository name is `pavankalyanr95-ai/PDFCreaterusingImages`.

The local tools process selected documents in the browser; explicit workspace uploads and server conversions are sent to the installation operator's server. The application is designed for private self-hosting, not as a multi-tenant managed SaaS service.

## Capabilities at a glance

- Image-to-PDF creation, camera capture, PDF editing/utilities, Word/PDF previews and export, text tools, browser OCR and browser speech features.
- Optional accounts: Google OIDC and email/password with emailed verification/reset codes; profile, private file library, saved signatures and account-backed PDF/image/OCR jobs.
- PostgreSQL migrations, a separately run worker, Nginx reverse proxy, Docker Compose, optional Cloudflare named Tunnel, and local backup/restore scripts.
- Responsive interface, light/dark theme, and an installable offline app shell for selected static browser assets.

See [implemented feature inventory](04_IMPLEMENTED_FEATURES.md) for per-module status and [roadmap](17_FUTURE_FEATURES.md) for work that is not shipped.

## Technology and supported environment

The application uses plain HTML/CSS/JavaScript, Node.js 22.13+, Express 4, PostgreSQL 17 in Compose, and Python 3 plus Pillow/Poppler/Tesseract for server conversions. Docker Compose is the documented complete deployment. Native setup scripts target macOS and Linux. Browser tools run in modern browsers; camera/microphone and service workers need secure context (HTTPS or localhost). Windows-native scripts are not provided; Windows users can use Docker Desktop/WSL2 subject to their own configuration.

## Integrations and limitations

Google OIDC, SMTP email, optional Apple sign-in, Cloudflare Tunnel and CDN-hosted browser libraries/data require operator or network configuration. AI, Data, Developer and Automation studios are navigation placeholders. Subscriptions are plan records without billing. Server conversions are limited to PDF text extraction, English OCR for PDF/image, image-to-PDF and JPEG/PNG-to-PNG. The account file store holds file bytes in PostgreSQL (16 MiB per file by default in schema; per-user quota configurable). A worker must be running for queued account conversions.

Cloudflare Quick Tunnel is not configured or started by the project. Compose contains an optional token-based named-tunnel service. See [Cloudflare setup](08_CLOUDFLARE_SETUP.md).

## Evidence and verification

This documentation is derived from repository source/configuration and available Git metadata. At documentation time, `node`, `npm`, `docker`, `cloudflared` and `psql` were unavailable in the environment. Tests, builds, Compose validation, tunnel connectivity, and a live database were therefore not executed. No historical terminal command history was available.
