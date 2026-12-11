# 08 — Cloudflare temporary preview

## Tested setup

This guide covers the temporary Cloudflare Quick Tunnel used for the browser-only app. `cloudflared` 2026.12.0 was verified. The preview does not need a Cloudflare account, token, Docker, or custom domain.

Do not tunnel the repository-root Python server: it serves repository files, including `.git` metadata. Use `npm run preview`, which listens only on `127.0.0.1:8001` and allowlists browser assets. It rejects repository metadata, arbitrary files, and `/api` routes.

## Start the temporary URL

Run the preview server in one terminal:

```sh
npm run preview
```

In a second terminal, check the local origin and start the Quick Tunnel:

```sh
curl --fail http://127.0.0.1:8001/
cloudflared --version
cloudflared tunnel --url http://127.0.0.1:8001 --no-autoupdate
```

Use the `https://<random>.trycloudflare.com` URL printed by `cloudflared`. Keep both terminal processes running; stop each with Ctrl-C. The URL is public to anyone who has it and stops working when the tunnel process exits. Do not upload private documents or use real accounts.

## Scope and limitations

The temporary preview serves browser-side tools only. Account sign-in, API routes, and server-side conversions are unavailable. It is not a production deployment and does not configure a custom domain, OAuth callback, or persistent tunnel.

The repository separately contains a named-tunnel profile in `compose.yaml` for the full self-hosted stack. That option needs Docker Compose, a Cloudflare hostname route, a private tunnel token, and production `APP_ORIGIN` configuration; it is not part of this Quick Tunnel procedure. Docker was unavailable in the environment where the temporary URL was verified.

## Troubleshooting

- If `npm run preview` reports that port 8001 is in use, stop the process using that port or resolve the conflict before retrying; do not kill an unidentified process.
- If the local `curl` check fails, the preview server is not ready; resolve that before starting `cloudflared`.
- If no URL appears, confirm `cloudflared --version` works and check outbound network connectivity. Keep the foreground tunnel process running while using the URL.
- Cloudflare Quick Tunnel availability and lifetime are not guaranteed. Restarting it creates a different URL.
