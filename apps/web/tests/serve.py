"""Serves out/ for the browser tests, with the live site's headers from _headers."""
import functools
import http.server
import re
import sys
from pathlib import Path

ROOT = Path(__file__).parent.parent / "out"
BLOCK = re.search(r"^/\*\n((?:[ \t]+.+\n?)+)", (ROOT / "_headers").read_text(), re.M)
HEADERS = [line.strip().split(": ", 1) for line in BLOCK.group(1).splitlines()]


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        for name, value in HEADERS:
            self.send_header(name, value)
        super().end_headers()

    def log_message(self, *args):
        pass


handler = functools.partial(Handler, directory=str(ROOT))
http.server.ThreadingHTTPServer(("localhost", int(sys.argv[1])), handler).serve_forever()
