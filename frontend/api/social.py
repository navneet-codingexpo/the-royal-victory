import json
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

from _feed import load, media_for


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        code = (parse_qs(urlparse(self.path).query).get("media") or [None])[0]
        if code:
            image = media_for(code)
            if not image:
                self.send_response(404)
                self.end_headers()
                return
            content_type = "image/jpeg"
            if image.startswith(b"\x89PNG"):
                content_type = "image/png"
            elif image.startswith(b"RIFF"):
                content_type = "image/webp"
            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Cache-Control", "public, max-age=3600")
            self.end_headers()
            self.wfile.write(image)
            return

        body = json.dumps(load()).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "public, max-age=300")
        self.end_headers()
        self.wfile.write(body)
