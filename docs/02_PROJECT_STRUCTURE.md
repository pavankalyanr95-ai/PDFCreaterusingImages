# 02 — Project structure

Repository tree (generated artifacts, local secrets, data and dependencies omitted):

```text
.
├── AGENTS.md
├── README.md
├── .env.example
├── .gitignore
├── .dockerignore
├── Dockerfile
├── compose.yaml
├── package.json
├── package-lock.json
├── vite.config.mjs             # React/TypeScript shell bundle
├── tsconfig.json               # Strict frontend type check
├── render.yaml
├── PDFCreaterUsingImages.iml
├── server.mjs                 # Express app/API route mounting
├── index.html                 # Browser tools entry point
├── studio.html                # Account workspace entry point
├── policies.html              # Privacy and terms
├── app.js                     # Browser tools orchestration
├── frontend/
│   ├── main.tsx                # React entrypoint for navigation and tool cards
│   ├── ToolCards.tsx           # Typed tool-card component
│   └── app-bridge.d.ts         # Legacy app navigation bridge types
├── font-manager.js            # Browser font catalog, local storage and export integration
├── font-manager-core.mjs      # Font metadata, signature and script-range helpers
├── google-font-catalog.mjs    # Bundled metadata for all 1,961 Google Font families
├── studio.js                  # Workspace/auth UI and API client
├── styles.css                 # Main tools layout and visual states
├── studio.css                 # Workspace/auth styling and themes
├── theme.js                   # Shared light/dark preference
├── pdf-tools.js               # PDF operations UI
├── pdf-advanced-tools.js      # Additional local PDF conversions and workflow
├── pdf-word-editor.js         # Reconstructed PDF editing via ONLYOFFICE
├── pdf-preview-editor.js      # Legacy editor; not loaded by the Edit PDF route
├── text-converter.js
├── text-to-word.js
├── ocr.js                     # Browser-side Tesseract loader/queue
├── signature-account.js
├── signature-config.js
├── speech-transcriber.js
├── speech-transcription-worker.js
├── audio-transcript.js
├── text-dictation.js
├── pwa.js
├── service-worker.js
├── backend/
│   ├── db.mjs                 # PostgreSQL pool, transaction and audit
│   ├── security.mjs           # Session, CSRF, origin, rate-limit helpers
│   ├── email-auth.mjs         # Registration, OTP, login and reset
│   ├── oauth.mjs              # Google/Apple OIDC
│   ├── signatures.mjs         # Owner-scoped saved signatures
│   ├── processing.mjs         # File/job API and validation
│   ├── worker.mjs             # Queue, leases, conversion lifecycle
│   ├── converter.py           # Isolated PDF/image/OCR converter
│   ├── migrate.mjs            # Ordered checksum-verified migrations
│   ├── set-admin.mjs          # Operator role promotion
│   └── import-sqlite.mjs      # Legacy SQLite account/signature import
├── docs/                      # Technical documentation package
├── icons/                     # App icons/mark
├── migrations/
│   ├── 001_identity.sql
│   └── 002_processing.sql
├── ops/
│   ├── build-static.mjs       # Allowlisted assets plus React bundle
│   ├── local.sh               # Native PostgreSQL/API/worker operations
│   ├── init-db.sh             # Fresh-cluster role setup
│   ├── init-secrets.mjs       # Non-overwriting local secret initialization
│   ├── backup.sh
│   ├── restore.sh
│   ├── scheduled-backup.sh
│   ├── local-defaults.mjs
│   └── nginx.conf
├── tests/
│   ├── identity.test.mjs
│   ├── identity.integration.test.mjs
│   └── processing.test.mjs
├── .github/
│   └── workflows/platform.yml
└── src/Main.java              # Separate Java image-folder-to-PDF CLI
```

Documentation lives in `docs/`. React handles page navigation and the tool chooser. The document tools use browser JavaScript modules. There is no conventional `controllers/` or `services/` folder; route modules combine request handling and domain operations. No separate animation asset directory exists. The loader/chase requested in earlier product ideas is not implemented.

Important boundaries: `server.mjs` controls static-file allowlisting and mounts backend modules; `backend/processing.mjs` enforces owner-scoped access; `backend/worker.mjs` runs untrusted document conversion out of process. `src/Main.java` is not wired into the Node/Compose application.
