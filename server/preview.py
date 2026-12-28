"""Local preview with the same clean links as Caddy (/demo -> demo.html): python3 server/preview.py, then http://127.0.0.1:8765/"""
import http.server, os

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))


class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        file = super().translate_path(path)
        return file + ".html" if not os.path.exists(file) and os.path.exists(file + ".html") else file


http.server.ThreadingHTTPServer(("127.0.0.1", 8765), Handler).serve_forever()
