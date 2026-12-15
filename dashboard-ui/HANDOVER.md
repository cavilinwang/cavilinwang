# Handover to Hermes: CyberShield dashboard (Dashboard V22 style)

Branch: `claude/admiring-edison-7d51g4`, folder `dashboard-ui/`. Everything below is built and tested against fake data only. It has NOT been run on the real server.

## What is done
- React front end (liquid-glass, emerald, mobile-first) built to `dist/`. Sidebar on desktop, bottom tabs on phone: Overview, Incidents, Agents, Reports.
- `server/state_collector.py`: read-only `/api/state` data (stdlib only).
- `server/serve.py`: reference server (Basic auth on every route, GET/HEAD only, strict CSP, no path traversal).
- Tested locally: 401 without or with a wrong password, 200 with the right one, 404 unknown paths, 405 POST, security headers, hostile `<script>` / `<img onerror>` text shown as plain text, no console errors, no external hosts contacted.

## What Hermes must do (needs owner approval before replacing the live service)
1. Copy `dashboard-ui/dist` and `dashboard-ui/server` to `/home/hermes/cybershield/dashboard-ui/`.
2. Keep the old file: `cp bin/dashboard.py bin/dashboard.py.v1`.
3. Test run on a spare Tailscale-only port:
   `python3 server/serve.py --bind 100.88.140.87 --port 8091 --home /home/hermes --pw-file /home/hermes/cybershield/state/dashboard.pw`
4. Check the real data matches what the old dashboard shows (incident register shape, kanban columns, alerts.jsonl). Fix `state_collector.py` if a field name differs. It is untested on the real files.
5. Run the acceptance checks from the handoff: 401/200/404, not reachable on the public IP `69.48.206.70:8090`, page loads under 2 s on iPhone.
6. Show the owner on port 8091. Only after approval, switch `cybershield-dashboard.service` (keep `Restart=always`) and keep `dashboard.py.v1` for rollback.

## Do not
Change the bind address, open any public port, touch nginx/Plesk/firewall/DNS, add write endpoints, or read `dashboard.pw`/.env into the page.

## Open questions for the owner
- Screenshots or a recording of the reel, to match the look exactly (the layout here is based on the handoff notes only).
- Percentage deltas on stat cards were left out: the data files have no history to compare against.
