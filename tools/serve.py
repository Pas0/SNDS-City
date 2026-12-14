#!/usr/bin/env python3
"""Sert le dépôt sur http://localhost:8000 — dist/ par défaut.

   Les deux jeux fonctionnent aussi en double-clic (file://) ;
   le serveur sert surtout à tester sur un téléphone du même réseau.
"""
import http.server, os, socketserver, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def log_message(self, fmt, *a):
        pass

socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("", PORT), H) as s:
    print(f"  dist      http://localhost:{PORT}/dist/")
    print(f"  grimoire  http://localhost:{PORT}/dist/grimoire.html")
    print(f"  city      http://localhost:{PORT}/dist/city.html")
    print(f"  sources   http://localhost:{PORT}/src/city/index.html")
    print("\nCtrl+C pour arrêter.")
    try:
        s.serve_forever()
    except KeyboardInterrupt:
        print()
