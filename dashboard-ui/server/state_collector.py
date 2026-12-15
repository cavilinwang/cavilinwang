"""Read-only collector for GET /api/state. Standard library only.

Reads the CyberShield registers/state files and returns one JSON-able dict.
Hard rules: never opens dashboard.pw / .env / tokens, never writes, never runs a shell,
only calls `systemctl is-active <fixed name>` (no user input reaches a command).
Everything returned is untrusted text: the UI renders it as text only.
"""
import json
import os
import shutil
import sqlite3
import subprocess
import time
from pathlib import Path

SERVICES = ["nginx", "apache2", "mariadb", "postfix", "dovecot", "fail2ban",
            "sw-cp-server", "named", "hermes-gateway", "cron"]
MAX_STR = 500
ALERT_TAIL_BYTES = 128 * 1024


def _clip(v):
    return v[:MAX_STR] if isinstance(v, str) else v


def _json(path):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def _pick(d, keys):
    return {k: _clip(d.get(k)) for k in keys} if isinstance(d, dict) else {}


def _listish(data, key):
    if isinstance(data, dict):
        data = data.get(key, list(data.values()))
    return data if isinstance(data, list) else []


def _incidents(base):
    items = _listish(_json(base / "registers/INCIDENT_REGISTER.json"), "incidents")
    keys = ["id", "severity", "status", "asset", "description", "assigned_agent", "verified"]
    return [_pick(i, keys) for i in items if isinstance(i, dict)][:500]


def _agents(base):
    items = _listish(_json(base / "registers/AGENT_REGISTRY.json"), "agents")
    out = []
    for a in items:
        if not isinstance(a, dict):
            continue
        t = a.get("scheduled_tasks") or []
        t = [_clip(x if isinstance(x, str) else (x.get("name") or x.get("schedule") or "") if isinstance(x, dict) else str(x)) for x in t] if isinstance(t, list) else []
        out.append({"name": _clip(a.get("name")), "status": _clip(a.get("status")), "scheduled_tasks": t[:10]})
    return out[:20]


def _alerts(base, limit=50):
    p = base / "scans/monitor/alerts.jsonl"
    try:
        with open(p, "rb") as f:
            f.seek(0, os.SEEK_END)
            size = f.tell()
            f.seek(max(0, size - ALERT_TAIL_BYTES))
            lines = f.read().decode("utf-8", "replace").splitlines()
    except OSError:
        return None
    out = []
    for line in reversed(lines):
        try:
            a = json.loads(line)
        except ValueError:
            continue
        if isinstance(a, dict):
            out.append(_pick(a, ["ts", "job", "severity", "asset", "text"]))
        if len(out) >= limit:
            break
    return out


def _tasks(home):
    db = home / ".hermes/kanban/boards/cybershield/kanban.db"
    if not db.exists():
        return None
    try:
        con = sqlite3.connect(f"file:{db}?mode=ro", uri=True, timeout=2)
        try:
            rows = con.execute("SELECT id, title, status, assignee FROM tasks ORDER BY rowid DESC LIMIT 20").fetchall()
        finally:
            con.close()
        return [{"id": _clip(str(r[0])), "title": _clip(r[1]), "status": _clip(r[2]), "assignee": _clip(r[3])} for r in rows]
    except sqlite3.Error:
        return None


def _services():
    out = {}
    for name in SERVICES:
        try:
            r = subprocess.run(["systemctl", "is-active", name], capture_output=True, text=True, timeout=3)
            out[name] = (r.stdout.strip() or "unknown")[:20]
        except (OSError, subprocess.SubprocessError):
            out[name] = "unknown"
    return out


def _reports(base):
    out = {}
    for kind in ("daily", "weekly", "monthly"):
        try:
            names = sorted((n for n in os.listdir(base / "reports" / kind) if n.endswith(".md")), reverse=True)
        except OSError:
            names = []
        out[kind] = names[:10]
    return out


def _system():
    try:
        l1, l5, l15 = os.getloadavg()
        du = shutil.disk_usage("/")
        return {"disk_pct": round(du.used / du.total * 100), "load1": round(l1, 2), "load5": round(l5, 2),
                "load15": round(l15, 2), "cpus": os.cpu_count()}
    except OSError:
        return {}


def collect_state(home=None, with_services=True):
    home = Path(home or Path.home())
    base = home / "cybershield"
    cur = _json(base / "state/uptime_current.json")
    return {
        "generated_at": int(time.time()),
        "incidents": _incidents(base),
        "agents": _agents(base),
        "heartbeat": _json(base / "state/heartbeat.json"),
        "uptime": {"current": cur, "baseline": _json(base / "state/uptime_baseline.json") or {}} if isinstance(cur, dict) else None,
        "alerts": _alerts(base),
        "tasks": _tasks(home),
        "services": _services() if with_services else None,
        "system": _system(),
        "reports": _reports(base),
    }
