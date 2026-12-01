import json
import os
import secrets
import time
from collections import defaultdict
from functools import wraps
from pathlib import Path

from flask import Flask, abort, g, jsonify, make_response, render_template, request
from werkzeug.middleware.proxy_fix import ProxyFix

BASE_DIR = Path(__file__).resolve().parent
MANIFEST_PATH = BASE_DIR / "static" / "dist" / ".vite" / "manifest.json"

app = Flask(__name__, static_folder="static", template_folder="templates")
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)

app.config.update(
    SECRET_KEY=os.environ.get("FLASK_SECRET_KEY") or secrets.token_hex(32),
    MAX_CONTENT_LENGTH=32 * 1024,
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.environ.get("FLASK_ENV") == "production",
    JSON_SORT_KEYS=False,
)

_RATE_BUCKETS: dict[str, list[float]] = defaultdict(list)
RATE_LIMIT_MAX = 120
RATE_LIMIT_WINDOW = 60.0

ALLOWED_INSTRUMENTS = {
    "concave_mirror",
    "convex_mirror",
    "plane_mirror",
    "convex_lens",
    "concave_lens",
    "glass_block",
    "glass_prism",
    "water_droplet",
}
ALLOWED_SOURCES = {"laser_red", "laser_green", "sunlight"}
ALLOWED_MATERIALS = {"glass", "water", "diamond"}


def rate_limit(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        ip = request.remote_addr or "unknown"
        now = time.monotonic()
        bucket = [t for t in _RATE_BUCKETS[ip] if now - t < RATE_LIMIT_WINDOW]
        if len(bucket) >= RATE_LIMIT_MAX:
            return jsonify({"error": "Rate limit exceeded"}), 429
        bucket.append(now)
        _RATE_BUCKETS[ip] = bucket
        return fn(*args, **kwargs)
    return wrapper


def _load_vite_assets() -> tuple[str | None, list[str]]:
    if not MANIFEST_PATH.exists():
        return None, []
    try:
        manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        entry = manifest.get("index.html", {})
        return entry.get("file"), entry.get("css", [])
    except (json.JSONDecodeError, OSError):
        return None, []


@app.before_request
def generate_csp_nonce():
    g.csp_nonce = secrets.token_urlsafe(16)


@app.after_request
def apply_security_headers(response):
    nonce = getattr(g, "csp_nonce", "")
    csp = (
        f"default-src 'self'; "
        f"script-src 'self' 'nonce-{nonce}'; "
        f"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        f"img-src 'self' data: blob:; "
        f"font-src 'self' https://fonts.gstatic.com; "
        f"connect-src 'self'; "
        f"object-src 'none'; "
        f"base-uri 'self'; "
        f"frame-ancestors 'none'; "
        f"form-action 'self';"
    )
    response.headers["Content-Security-Policy"] = csp
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
    response.headers["Cross-Origin-Resource-Policy"] = "same-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), usb=()"
    if request.is_secure:
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
    return response


@app.get("/")
def index():
    js_file, css_files = _load_vite_assets()
    if not js_file:
        abort(503, description="Frontend bundle not built. Run 'npm run build' first.")
    resp = make_response(
        render_template(
            "index.html",
            csp_nonce=g.csp_nonce,
            js_file=js_file,
            css_files=css_files,
        )
    )
    resp.headers["Cache-Control"] = "no-store"
    return resp


@app.post("/api/validate-experiment")
@rate_limit
def validate_experiment():
    if not request.is_json:
        return jsonify({"error": "Content-Type must be application/json"}), 415
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload"}), 400

    instrument = data.get("instrument")
    source = data.get("source")
    material = data.get("material", "glass")
    if instrument not in ALLOWED_INSTRUMENTS or source not in ALLOWED_SOURCES or material not in ALLOWED_MATERIALS:
        return jsonify({"error": "Invalid optical parameter"}), 422

    try:
        size = max(0.5, min(1.7, float(data.get("size", 1.1))))
        inst_angle = max(-180.0, min(180.0, float(data.get("instAngle", 0.0))))
        beam_angle = max(-65.0, min(65.0, float(data.get("beamAngle", 0.0))))
    except (TypeError, ValueError):
        return jsonify({"error": "Numeric parameter out of bounds"}), 422

    return jsonify({
        "ok": True,
        "sanitized": {
            "instrument": instrument,
            "source": source,
            "material": material,
            "size": round(size, 3),
            "instAngle": round(inst_angle, 2),
            "beamAngle": round(beam_angle, 2),
        },
    })


@app.get("/healthz")
def healthz():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    is_dev = os.environ.get("FLASK_ENV") == "development"
    app.run(host="127.0.0.1", port=5000, debug=is_dev)