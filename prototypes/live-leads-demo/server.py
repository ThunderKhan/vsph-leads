"""Isolated, opt-in live discovery demo. No database, no production integration."""
import argparse
import browser_discovery as discovery
import groq_search
import research_agent
import json
import os
import secrets
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

PORT = 8877
HOST = f"127.0.0.1:{PORT}"
ORIGIN = f"http://{HOST}"
MAX_CALLS = 12
PAGE = Path(__file__).with_name("index.html")
TOKEN = secrets.token_urlsafe(32)


class Handler(BaseHTTPRequestHandler):
    # Sequential local server; explicit search action only.
    searches = 0

    def reply(self, status, data, mime="application/json"):
        body = data if isinstance(data, bytes) else json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.headers.get("Host") != HOST or self.path != "/":
            return self.reply(404, {"error": "Not found"})
        return self.reply(200, PAGE.read_bytes().replace(b"__LOCAL_TOKEN__", TOKEN.encode()), "text/html; charset=utf-8")

    def do_POST(self):
        if self.headers.get("Host") != HOST or self.path != "/api/search":
            return self.reply(404, {"error": "Not found"})
        if (self.headers.get("Origin") != ORIGIN or
                not secrets.compare_digest(self.headers.get("X-Demo-Token", ""), TOKEN)):
            return self.reply(403, {"error": "Local session required."})
        if self.headers.get("Content-Type", "").split(";")[0] != "application/json":
            return self.reply(415, {"error": "JSON required."})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 4096:
                raise ValueError()
            query = json.loads(self.rfile.read(length))["query"]
            if not isinstance(query, str) or not 3 <= len(query.strip()) <= 240:
                raise ValueError()
            query = " ".join(query.split())
        except (ValueError, KeyError, TypeError):
            return self.reply(400, {"error": "Enter a search between 3 and 240 characters."})
        if os.environ.get("VSPH_GROQ_FREE_PLAN_CONFIRMED") != "1":
            return self.reply(503, {"error": "Confirm Free plan in Groq Console and set VSPH_GROQ_FREE_PLAN_CONFIRMED=1 in .env."})
        key = os.environ.get("GROQ_API_KEY")
        if not key:
            return self.reply(503, {"error": "Set GROQ_API_KEY in .env."})
        if Handler.searches >= MAX_CALLS:
            return self.reply(429, {"error": "Demo request limit reached. Check Groq quota before continuing."})
        Handler.searches += 1
        try:
            content, _, usage = groq_search.search(query, key, research=True)
            businesses = research_agent.parse_report(content)
            inspected, skipped = 0, 0
            note = " · Search-reported candidates; review source evidence."
            if businesses and os.environ.get("VSPH_DEMO_WEBSITE_RESEARCH") == "1":
                try:
                    inspected, skipped = research_agent.enrich_candidates(businesses)
                except Exception:
                    note += " Website inspection unavailable."
            return self.reply(200, {"businesses": businesses, "inspected": inspected, "skipped": skipped,
                                    "note": note, "usage": usage,
                                    "searched_at": datetime.now(timezone.utc).isoformat()})
        except groq_search.SearchError as exc:
            return self.reply(429 if "HTTP 429" in str(exc) else 502, {"error": str(exc)})
        except research_agent.ReportError as exc:
            return self.reply(502, {"error": str(exc)})



if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        discovery.self_test()
        groq_search.self_test()
        research_agent.self_test()
    else:
        print(f"Open {ORIGIN} — live searches use Groq hosted browser search; website inspection is optional.")
        print("Local demo only; at most 12 searches per process; no storage or outreach.")
        with HTTPServer(("127.0.0.1", PORT), Handler) as server:
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
