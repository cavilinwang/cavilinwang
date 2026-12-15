"""Reference read-only server for the built UI (dist/) + /api/state. Standard library only.

Use it as-is (python3 serve.py --bind 100.88.140.87 --port 8091) or copy `handle()` ideas into
bin/dashboard.py. Basic auth on EVERY route, GET/HEAD only, strict CSP, no directory listing.
The bind address is the real protection: use the Tailscale IP, never 0.0.0.0.
"""
import argparse
import base64
import hmac
import json
import mimetypes
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from state_collector import collect_state  # noqa: E402

CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; "
       "connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
HEADERS = {
    "Content-Security-Policy": CSP, "X-Frame-Options": "DENY", "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "Cross-Origin-Resource-Policy": "same-origin",
}


def make_handler(dist, user, password, home):
    dist = Path(dist).resolve()
    expected = base64.b64encode(f"{user}:{password}".encode()).decode()

    class H(BaseHTTPRequestHandler):
        server_version = "CyberShield"
        sys_version = ""

        def log_message(self, fmt, *args):  # never log headers/credentials
            sys.stderr.write("%s %s\n" % (self.address_string(), fmt % args))

        def _send(self, code, body=b"", ctype="text/plain; charset=utf-8", extra=None, head=False):
            self.send_response(code)
            for k, v in {**HEADERS, **(extra or {})}.items():
                self.send_header(k, v)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if not head:
                self.wfile.write(body)

        def _authed(self):
            h = self.headers.get("Authorization", "")
            return h.startswith("Basic ") and hmac.compare_digest(h[6:].strip().encode(), expected.encode())

        def _handle(self, head=False):
            if not self._authed():  # auth first, on every path including 404s and /api/*
                return self._send(401, b"Unauthorized", extra={"WWW-Authenticate": 'Basic realm="CyberShield", charset="UTF-8"'}, head=head)
            path = self.path.split("?", 1)[0].split("#", 1)[0]
            if path == "/api/state":
                return self._send(200, json.dumps(collect_state(home)).encode(), "application/json", head=head)
            rel = "index.html" if path in ("/", "") else path.lstrip("/")
            f = (dist / rel).resolve()
            if dist not in f.parents or not f.is_file():  # blocks ../ traversal, dirs, symlink escapes
                return self._send(404, b"Not found", head=head)
            ctype = mimetypes.guess_type(f.name)[0] or "application/octet-stream"
            if ctype.startswith("text/") or ctype in ("application/javascript", "application/json"):
                ctype += "; charset=utf-8" if "charset" not in ctype else ""
            self._send(200, f.read_bytes(), ctype, head=head)

        def do_GET(self): self._handle()
        def do_HEAD(self): self._handle(head=True)
        def _deny(self): self._send(405, b"Read-only", extra={"Allow": "GET, HEAD"})
        do_POST = do_PUT = do_DELETE = do_PATCH = do_OPTIONS = _deny

    return H


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--bind", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=8091)
    ap.add_argument("--dist", default=str(Path(__file__).resolve().parent.parent / "dist"))
    ap.add_argument("--home", default=None, help="home dir holding cybershield/ (default: current user)")
    ap.add_argument("--user", default="cavil")
    ap.add_argument("--pw-file", required=True, help="file holding the password (mode 600); never passed on the command line")
    a = ap.parse_args()
    pw = Path(a.pw_file).read_text().strip()
    ThreadingHTTPServer((a.bind, a.port), make_handler(a.dist, a.user, pw, a.home)).serve_forever()
