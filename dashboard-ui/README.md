# Cavil CyberShield dashboard (Dashboard V22 style, liquid glass)

Private, **read-only** React front end. Stack: React + Tailwind + framer-motion + lucide-react, built to static files in `dist/` (no CDN, no fonts or analytics, works offline).

## Layout
- `src/` React app. `src/mock.js` is dev-only sample data and is not in the production bundle.
- `dist/` built output (committed, so the server does not need Node).
- `server/state_collector.py` read-only collector for `GET /api/state` (stdlib only).
- `server/serve.py` reference server: Basic auth on every route, GET/HEAD only, strict CSP, path-traversal safe.

## Build
    npm install && npm run build        # on a dev machine, not at runtime
    npm run dev                          # preview with sample data at http://localhost:5173

## Test it on port 8091 (Tailscale IP only)
    python3 server/serve.py --bind 100.88.140.87 --port 8091 \
        --home /home/hermes --pw-file /home/hermes/cybershield/state/dashboard.pw
Basic auth user is `cavil`. The password is read from the file, never passed on the command line.
Keep `bin/dashboard.py` as the live service and keep a copy as `dashboard.py.v1` until the owner approves; then
either point `cybershield-dashboard.service` at `serve.py` (port 8090) or import `collect_state()` into `dashboard.py`.

## /api/state contract
`generated_at, incidents[], agents[], heartbeat{}, uptime{current,baseline}|null, alerts[]|null, tasks[]|null,
services{}, system{disk_pct,load1,load5,load15,cpus}, reports{daily,weekly,monthly}`.
Missing data is `null`/absent and the UI shows "not scanned" or "n/a". Strings are untrusted and only rendered as text.

## Security notes
React text rendering only (no `dangerouslySetInnerHTML`). CSP is `default-src 'none'` plus same-origin script, style, img, font and connect.
Also `X-Frame-Options: DENY`, `nosniff`, `no-store`. The collector never opens `dashboard.pw`, `.env` or tokens, never writes,
and only runs `systemctl is-active <fixed name>`. Do not change the bind address.
