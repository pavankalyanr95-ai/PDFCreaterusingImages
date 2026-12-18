# 06 — Command reference

Commands below are confirmed by repository scripts/configuration unless marked **recommended/not verified**. Run from repository root unless stated. No shell history was accessible, so none of these are claims about commands previously executed. Node/npm, Docker and PostgreSQL commands could not be run in the documentation environment.

| Command | Purpose / prerequisites | Expected result and caveats |
|---|---|---|
| `npm ci` | Install exact lockfile dependencies; Node/npm | Creates ignored `node_modules`; network required |
| `npm run typecheck` | Type-check the React frontend | Runs strict TypeScript checking with `tsconfig.json` |
| `npm run build:react` | Bundle React navigation and tool cards with Vite | Writes `dist/react-shell.js` |
| `npm run build` | Type-check and build the static site for Cloudflare Workers | Replaces generated `dist/` with allowlisted assets, the React bundle, `_headers` and generated route rules in `_redirects` |
| `npm start` | Start Express API; configured DB and migrations | API listens at `HOST`/`PORT`; native defaults are set by `ops/local.sh` |
| `npm run migrate` | Apply pending checksummed SQL; DB owner credentials | Logs applied migrations; do not edit an applied migration |
| `npm run worker` | Start asynchronous worker; DB and Python converter tools | Polls/claims jobs until signal |
| `npm run docs:update` | Refresh generated source, symbol, import and dependency mappings in the project index and its feature-group indexes | Uses `@babel/parser` and Python `ast`; manually maintained explanations are preserved |
| `npm run docs:check` | Verify generated project index freshness | Exits non-zero if mappings are missing or stale |
| `ops/local.sh ai` | Start native Python AI service; activate AI virtualenv and install `requirements-ai.txt` plus CPU PyTorch first | Binds to `127.0.0.1:8001`; first request downloads pinned models to state cache |
| `npm run admin -- <user-uuid>` | Promote existing user; DB owner/app permissions | Revokes sessions; operator-only |
| `npm run import:sqlite -- <path>` | Import legacy SQLite users/signatures | Requires compatible source DB; transaction fails on conflicts; inspect source first |
| `npm test` | Run Node test runner suite | PG integration tests skip without `TEST_DATABASE_URL`; OCR cases skip if binaries missing |
| `npm run preview` | Build and start allowlisted browser-only preview on `127.0.0.1:8001` | Serves direct links to tool pages. Account operations require the self-hosted API. |
| `cloudflared --version` | Verify Cloudflare CLI installation | Requires Cloudflare `cloudflared` CLI |
| `cloudflared tunnel --url http://127.0.0.1:8001 --no-autoupdate` | Start temporary public Quick Tunnel to the safe preview | Keep foreground process running; stop with Ctrl-C; not production |
| `ops/local.sh init` | Initialize a new native database and secrets | Refuses existing cluster; macOS/Linux only |
| `ops/local.sh start-db` / `stop-db` | Start/stop native PostgreSQL cluster | Uses `KAI_STATE_DIR` or OS default outside repo |
| `ops/local.sh api` / `worker` / `ai` | Run native API, conversion worker, and optional AI service | Separate terminals; activate AI virtualenv before starting `ai` |
| `ops/local.sh migrate` | Apply DB migrations | Existing native connection required |
| `ops/local.sh psql` | Connect as configured DB owner | Treat terminal output as sensitive |
| `ops/local.sh backup` / `backup-loop` | Dump to private backup directory / repeat | Requires `pg_dump`; retention controlled by env |
| `ops/local.sh restore ARCHIVE NEW_DB` | Restore to a new database name | Does not switch active app DB or overwrite a target |
| `docker compose --env-file "$HOME/.config/kai-studio/compose.env" up -d --build` | Build/start full self-hosted stack | Requires initialized secret files and Docker; not executed here |
| `docker compose ... ps` | Inspect Compose service state/health | Substitute the same `--env-file` in every command |
| `docker compose ... logs --tail=100 api worker ai proxy` | View API/worker/AI/proxy logs | AI model downloads occur on first use; avoid sharing logs |
| `docker compose ... exec backup /ops/backup.sh` | Trigger Compose backup | Writes to `archives` volume |
| `docker compose ... exec backup /ops/restore.sh /backups/<archive>.dump kai_recovery` | Restore archive as new DB | Choose an unused safe name |
| `docker compose down` | Stop stack, retain named volumes | Required safe stop command |
| `docker compose down -v` | **Destructive:** remove volumes | Avoid unless database and archives are intentionally disposable |
| `curl --fail http://localhost:8080/api/health` | Check API through local proxy | Health requires migrations and DB |
| `lsof -i :8080` | **Recommended/not executed:** inspect macOS listener | May not be installed on other OSes; do not kill unknown processes |
| `git status --short --branch`, `git diff`, `git log --oneline` | Inspect worktree/history | Read-only |
| `git add <paths>`, `git commit -m "..."`, `git push origin HEAD` | Stage/commit/push changes | Only after review and explicit authorization; not run by docs task |

## Build, debug and maintenance commands

The static build runs through `npm run build`. Docker image builds are part of `docker compose up --build` and the GitHub release workflow. Additional checks include

```sh
node --version
npm --version
npm test
docker compose --env-file "$HOME/.config/kai-studio/compose.env" config -q
docker compose --env-file "$HOME/.config/kai-studio/compose.env" logs --tail=100 api worker ai proxy
```

Temporary worker scratch is cleaned by the worker after a job and periodically by age; `TEMP_TTL_HOURS` sets retention. Do not delete the configured PostgreSQL data directory or Compose volumes as generic cleanup.
