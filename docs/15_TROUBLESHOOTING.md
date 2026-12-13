# 15 — Troubleshooting

| Symptom | Checks and response |
|---|---|
| App/API does not start | Confirm Node >=22.13, dependencies installed, `APP_ORIGIN` valid and database migrations applied. Native API uses configured host/port; Compose logs: `docker compose ... logs --tail=100 api`. |
| `npm` or dependency missing | Install Node/npm from an official distribution, then run `npm ci` in repository root. Do not install dependencies into tracked files or skip lockfile. |
| Port 8080 occupied | Inspect with `lsof -i :8080` on macOS/Linux; identify the owning process before stopping it. Or change `HTTP_PORT` in private Compose env and use that URL. |
| Frontend cannot reach backend | Workspace assumes same-origin `/api`; serve through `server.mjs`/Nginx, not by opening `file://`. Check proxy/API health and browser network errors. |
| Login/OAuth origin rejected | Ensure browser hostname/scheme equals `APP_ORIGIN`; verify `TRUST_PROXY` only when behind trusted Nginx; update Google redirect URI and restart service after domain change. |
| Email OTP/reset unavailable | Configure `OTP_SECRET` (>=32 bytes), SMTP URL secret and verified `SMTP_FROM`. Review API logs without exposing email codes/credentials. |
| PostgreSQL connection failure | Check DB health, host/database/user settings, secret-file readability and `pg_isready`; ensure migration succeeded. In Compose, use service DNS `db`, not host-published port. |
| Migration checksum error | An applied migration was changed. Restore its original content from source history and introduce a new numbered migration for intended changes; never bypass checksum verification. |
| Job remains queued | Verify `worker` container is running and connected to the same DB, then inspect worker logs and migrations. |
| Progress not updating | UI uses API polling; check `/api/jobs` access/session and API health. Worker must heartbeat/update its lease. It is not a WebSocket stream. |
| Job fails/OCR not available | Inspect worker logs, required Python/Pillow/Poppler/Tesseract English binaries, file format, PDF encryption, 100-page/25MP/16MiB bounds and timeout. Error response intentionally hides parser details. |
| Upload rejected | Confirm actual PDF/JPEG/PNG MIME and file signature, valid filename, nonempty file <=16 MiB and per-user storage quota. |
| Browser animation/loader missing | No dedicated processing popup/chase animation is implemented. Native progress bar/CSS transitions are current behavior; do not troubleshoot as a missing installed asset. |
| Browser OCR fails | Check CDN connectivity, Tesseract language data download, browser memory and supported secure-context settings. Local OCR is separate from server OCR. |
| Cloudflare AI endpoint unavailable | A static-only deployment returns 404 for `/api/ai/*`. Confirm Cloudflare deployed `functions/api/ai/[[path]].js` (Pages) or `cloudflare-worker.mjs` (Workers Static Assets), enabled the Workers AI binding named `AI`, and kept the custom domain attached to that deployment. |
| Cloudflare AI binding/model error | Verify the Workers AI binding is named `AI` in the same production project/service, review Cloudflare AI usage/availability, and configure edge rate limiting for the public endpoint. The app's in-memory per-IP limit is best effort. |
| Resume AI unavailable on self-hosted API | Resume analysis, suggestions, and proofreading use the Cloudflare Pages/Workers AI adapter. The Node/Python self-hosted API currently supports only PDF summarization and translation; use the public Cloudflare deployment or configure a compatible resume AI provider. |
| Self-hosted Python AI endpoint unavailable | The optional native/Compose setup uses the Node `/api/ai/*` proxy and private `ai` service. Check `docker compose ... ps ai api` and API/AI logs; this is separate from the public Cloudflare AI binding. |
| Python AI model does not load | Check outbound HTTPS to Hugging Face on first use, free disk in `ai-model-cache`, host memory (about 8 GiB recommended), model-download logs and the `AI_SERVICE_URL` setting. Model downloads are cached; CPU inference may take several minutes. |
| Python AI request times out | Check model download/inference duration, API logs and the Nginx upstream timeout (960 seconds). Cloudflare proxy/Worker response limits may be shorter; the current AI route is synchronous and needs an asynchronous job-and-poll design if the edge limit is exceeded. |
| Telugu translation unavailable | Ensure the AI service uses the pinned NLLB-200 model and includes the Telugu `tel_Telu` language mapping. This model is licensed CC-BY-NC-4.0 for non-commercial use only. |
| Cloudflare URL unavailable | For the Quick Tunnel, confirm `npm run preview` is listening on `127.0.0.1:8001`, verify it with `curl --fail http://127.0.0.1:8001/`, then keep `cloudflared tunnel --url http://127.0.0.1:8001 --no-autoupdate` running. Restarting creates a new ephemeral URL. |
| Backup fails | Confirm DB access, private backup volume/path permissions, enough disk and `pg_dump`; check backup logs. Do not delete the live DB to recover. |
| Git SSH/push rejected | Verify remote (`git remote -v`), SSH authentication, permission and branch protection; fetch/rebase or merge remote changes. Do not force push as a shortcut. |
| Memory/disk pressure | Large files are in PostgreSQL `bytea`; check host/container resources, file quotas, worker 1 GiB memory limit, AI 8 GiB limit and tempfs. Reduce concurrent work or input size; preserve database, backup and model-cache volumes. |

Commands should be run only after confirming the installation path and environment; secrets/log contents must not be copied into public support channels.
