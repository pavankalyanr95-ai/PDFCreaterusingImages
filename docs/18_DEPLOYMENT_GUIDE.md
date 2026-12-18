# 18 — Deployment guide

## Cloudflare Workers static site

The public site at `https://kalstudio.win` uses the browser tools. Public pages declare domain-specific canonical URLs and Open Graph metadata; `sitemap.xml` includes the home, guide and policies pages. The account workspace is marked `noindex` and omitted from the sitemap. The domain's existing Cloudflare-generated `robots.txt` carries content signals; preserve those when configuring sitemap discovery in Cloudflare or Search Console rather than replacing that response with a generic file. `wrangler.jsonc` explicitly configures the existing `kaistudio` Worker, runs `npm run build` before deploy, and sets its `cloudflare-worker.mjs` entrypoint, `dist/` asset binding, `/api/ai/*` routing and Workers AI binding. Its `previews.ai.binding` also configures the AI binding for Wrangler's local preview mode. This explicit config prevents Wrangler from treating the repository-root `functions/` directory as an auto-detected Pages project and ensures `dist/` exists when the existing `npx wrangler deploy` command runs. AI tools require the Worker route and AI binding; static asset hosting alone returns 404 for `/api/ai/*`. Use `npx wrangler deploy` to publish; `npx wrangler preview` is a local preview command, not the production deploy command.

1. Run `npm test` and `npm run preview`. Open `/tools/pdf/edit` directly, refresh it, and check `/guide`, `/policies#advertising` and `/ads.txt`. The build generates Cloudflare rewrite rules in `dist/_redirects` from `page-routes.mjs`. Include this file with the static assets. Use Wrangler's local Workers runtime to verify that the built page routes resolve and receive their expected response headers.
2. Keep the existing custom domain attached to the existing `kaistudio` Worker. The current deployment uses **Workers Static Assets**. The `build.command` in `wrangler.jsonc` makes even a bare `npx wrangler deploy` run `npm run build` first, creating `dist/`; the same config specifies the Worker entrypoint, `ASSETS` binding, `run_worker_first` route and `AI` binding. Keep Cloudflare Workers Builds' deploy command as `npx wrangler deploy` (or use `npm run deploy:cloudflare`) and leave its separate build command empty to avoid building twice. For a genuine Pages project instead, deploy the repository-root `functions/api/ai/[[path]].js` alongside the `dist/` output and add the `AI` binding in Pages project settings. Confirm the connected branch/build settings and whether a push triggers production before releasing. [Cloudflare static asset configuration](https://developers.cloudflare.com/workers/static-assets/binding/) · [Wrangler custom builds](https://developers.cloudflare.com/workers/wrangler/custom-builds/) · [Workers AI bindings](https://developers.cloudflare.com/workers-ai/configuration/bindings/)
3. Confirm the publisher ID against **Copy** in AdSense, review the local diff, then obtain approval before publishing to GitHub or Cloudflare. For a manual release using the existing Worker's verified Wrangler config, run `npx wrangler deploy --config "$KAI_WRANGLER_CONFIG" --assets "$PWD/dist" --dry-run` first. Set `KAI_WRANGLER_CONFIG` in that shell to the path to the verified config. Review the target and bindings before running the same command without `--dry-run`. A connected production build may already have deployed the approved push.
4. Verify the production HTML contains the expected publisher and the seller record is served as plain text. Confirm `POST /api/ai/summarize` reaches the Worker/Function (a request without valid JSON should receive a JSON 400, not a static 404), then run a small test PDF through each AI tool after consent. Confirm AI results work on the custom domain and account/policy pages retain their same-origin policies.

```sh
curl -fsSL https://kalstudio.win/ | rg 'google-adsense-account|adsbygoogle\.js'
curl -fsSL -D - https://kalstudio.win/ads.txt
curl -fsSIL https://kalstudio.win/studio.html
```

The expected `ads.txt` body is a single line ending in a newline.

```text
google.com, pub-7244618034069074, DIRECT, f08c47fec0942fa0
```

### Publish the reviewed Git changes

For a release from this checkout, the Git steps **after approval** are

```sh
git diff --check
git status --short
git add -- .dockerignore .gitignore Dockerfile README.md _headers ad-privacy.js ads.txt guide.html index.html policies.html studio.html studio.css styles.css service-worker.js public-assets.mjs package.json server.mjs ops/build-static.mjs ops/preview.mjs tests/adsense.test.mjs docs/04_IMPLEMENTED_FEATURES.md docs/06_COMMAND_REFERENCE.md docs/13_SECURITY_AND_PRIVACY.md docs/14_TESTING_GUIDE.md docs/17_FUTURE_FEATURES.md docs/18_DEPLOYMENT_GUIDE.md docs/19_CHANGELOG.md
git diff --cached --stat
git commit -m "Prepare AdSense verification for the KAI Studio static site"
git push origin main
```

### AdSense review and consent

Select **Meta tag** or **Ads.txt** in the AdSense site connection screen for `kalstudio.win`. Confirm placement, click **Verify**, then **Request review**. The snippet in the homepage and guide is staged inside an inert template. Matching its text with curl confirms packaging only. Keep Auto ads off in the dashboard. [Google's site verification instructions](https://support.google.com/adsense/answer/12169212)

Before enabling ads, publish the site's consent messages in **Privacy & messaging**. For personalized ads in the EEA, UK and Switzerland, use Google's certified CMP or another Google-certified TCF CMP. Configure consent, refusal and management choices, the real privacy URL and applicable regional opt-outs. Verify the publisher's message on the actual domain, including refusal, withdrawal and unavailable-CMP behavior. The current site's local blocking preference and Global Privacy Control support are separate from that process. [Certified CMP requirements](https://support.google.com/adsense/answer/13554116) · [Consent revocation](https://support.google.com/adsense/answer/10959060)

Live ad serving is a separate release. Scope any manual placement to the informational guide, with space between it and navigation, and honor both the local block and the CMP decision. Leave the interactive homepage, workspace, policies, downloads and generated documents free of live ad code. Introduce a fresh per-response nonce on the monetized route when implementing Google's strict CSP. A constant nonce in `_headers` provides no security. Keep account and tool policies scoped to their current needs. [Google's AdSense CSP guidance](https://support.google.com/adsense/answer/16283098) · [Workers static response headers](https://developers.cloudflare.com/workers/static-assets/headers/)

## Self-hosted Docker Compose (recommended)

Use the detailed secret and OAuth instructions in the repository [README](../README.md). Summary:

```sh
mkdir -p "$HOME/.config/kai-studio"
cp .env.example "$HOME/.config/kai-studio/compose.env"
node ops/init-secrets.mjs
docker compose --env-file "$HOME/.config/kai-studio/compose.env" up -d --build
docker compose --env-file "$HOME/.config/kai-studio/compose.env" ps
curl --fail http://localhost:8080/api/health
```

PostgreSQL and worker have no published ports; proxy binds to localhost. Compose uses persistent volumes `pgdata` and `archives`. The AI container defaults to `AI_CPUS=4`; lower this in `compose.env` when Docker has fewer CPUs available (CI sets it to 2). Production: set `NODE_ENV=production`, `APP_ORIGIN=https://<your-domain>`, keep `HTTP_PORT` loopback-bound, provision Cloudflare named tunnel hostname to `http://proxy:8081` and private token, then opt in with `--profile tunnel`. Configure DNS, Google redirect URI and SMTP separately. Use strong host controls, backups, security updates, disk monitoring and protected secrets. Self-hosted PDF summary/translation can use the optional private Python AI service; the resume AI assistant requires the Cloudflare Workers AI route/binding.

`compose.yaml` currently pins Postgres/Cloudflare image tags but uses `nginx:stable-alpine` and does not provide automatic production deployment. Review image update policy and test upgrades before production.

## Native macOS/Linux

Native installation supports OS-specific state paths using `ops/local.sh`. It is one host, local PostgreSQL and separate API/worker processes. No systemd/launchd service definitions are included. Operators must supply process supervision, TLS/reverse proxy and firewall controls if used publicly. Keep DB bound to loopback as configured.

## Optional Render blueprint

`render.yaml` provisions API-only Node web service and expects external PostgreSQL plus environment values. It does not provision worker, OCR binaries, SMTP, Cloudflare, or the Compose stack. Conversion jobs will remain queued without an independently deployed worker sharing the database. Review production secret/cookie/proxy settings before using it.

## CI and release images

`.github/workflows/platform.yml` runs tests with PostgreSQL/OCR dependencies, Compose smoke/backup-restore checks, and builds/pushes API/worker images to GHCR for `v*` tags. This is image publication, not host deployment or tunnel setup. Workflow credentials are GitHub-provided; no production OAuth/SMTP/tunnel credentials are configured.

## Migration/rollback

Before deploying, back up DB, review additive migrations, build/test images and preserve prior tag. Migrations are checksum-locked and should be forward-only; restoring to new DB is safer than overwriting. Plan rollback around schema compatibility and data writes. Test on a copy first. No automated rollback/cutover script exists.
