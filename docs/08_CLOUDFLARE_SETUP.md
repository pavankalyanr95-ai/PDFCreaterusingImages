# 08 — Cloudflare connectivity

## What exists

`compose.yaml` has an optional `tunnel` profile using image `cloudflare/cloudflared:2026.12.0`, command `tunnel --no-autoupdate run --token-file /run/secrets/tunnel_token`. It connects over the `front` Docker network to Nginx. Configure the Cloudflare dashboard named tunnel hostname's origin as `http://proxy:8081`. The token is read from the private secret file `tunnel_token`; do not print or commit it.

Nginx host mapping defaults to `127.0.0.1:8080`; internal 8081 is intended for cloudflared. `APP_ORIGIN` must equal the public HTTPS origin for browser-origin/CSRF checks and OAuth callback URL. Google callback: `https://your-domain.example/api/auth/google/callback`. Use `NODE_ENV=production` for Secure cookies and HTTPS-origin enforcement.

Start with local services first, then configure the tunnel in Cloudflare, provision the token securely and explicitly opt into the profile:

```sh
docker compose --env-file "$HOME/.config/kai-studio/compose.env" up -d --build
curl --fail http://localhost:8080/api/health
# After Cloudflare hostname/origin and private tunnel_token are configured:
docker compose --env-file "$HOME/.config/kai-studio/compose.env" --profile tunnel up -d
docker compose --env-file "$HOME/.config/kai-studio/compose.env" logs --tail=100 tunnel proxy
```

The docs task did not start or configure a tunnel. No exact account-specific public hostname or token can be documented. Cloudflare versions installed on the host are unknown; only the Compose image tag is configured.

For a host-installed `cloudflared` CLI, use Cloudflare's official installation instructions for the host OS and verify the installed version with `cloudflared --version`. No host installer/package manager or CLI version is pinned by this repository, so an exact installation command cannot be confirmed here.

## Quick Tunnel (temporary URL)

The illustrative host command `cloudflared tunnel --url http://localhost:8080` is **not configured or used by this application** and requires an installed `cloudflared` binary. Cloudflare normally prints an ephemeral `https://<random>.trycloudflare.com` hostname; availability and lifetime are not guaranteed, and Quick Tunnels are for testing, not production. Do not run without the operator's explicit approval because it exposes the local service publicly.

If intentionally testing a Quick Tunnel, verify the local origin first (`curl http://localhost:8080`), run it in a foreground terminal and use the printed URL only while the process remains active; stop with Ctrl-C. The KAI API's `APP_ORIGIN` must match that URL for browser writes and OIDC behavior, which means reconfiguring/restarting the API may be necessary. A tunnel alone is not sufficient production security.

## Named tunnel vs Quick Tunnel

| | Quick Tunnel | Named tunnel in Compose |
|---|---|---|
| Domain | Ephemeral trycloudflare.com URL | Operator's configured hostname/domain |
| Credentials/config | No repository config; host CLI | Private token file; Cloudflare dashboard routing |
| Persistence | Temporary test route | Restartable service/profile |
| Production suitability | Not recommended | Supports deployment when domain, HTTPS, origin, operations and security are configured |

## Troubleshooting

Check `tunnel` and `proxy` logs, service health, token-file availability, configured hostname route and API `APP_ORIGIN`. Verify Nginx resolves API on the Compose network. Do not publish PostgreSQL/worker ports or paste tokens into logs. If OAuth returns to an old domain, update Google authorized redirect URI and restart API with matching configuration. Tunnel availability and edge behavior are external and unverified here.
