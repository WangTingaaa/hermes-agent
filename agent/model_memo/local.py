"""Isolated, read-only extractor for the Wenjing native confirmation dialog.

Launched with -I by the paired host. Never evaluate interpolation, consult the
environment, import Hermes config, read a login store, or initialize plugins.
The confirming read is conditional on the exact preview and returns one row.
"""
from __future__ import annotations

import hashlib
import hmac
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

from ruamel.yaml import YAML
from ruamel.yaml.events import AliasEvent

_MAX_BYTES = 1024 * 1024


def _read_document(text):
    # Raw, single-file preview. Importing the normal config store here would
    # expand environment references and consult the operator's other profiles.
    reader = YAML(typ="safe", pure=True)
    reader.version = (1, 1)
    reader.allow_duplicate_keys = False
    if any(isinstance(event, AliasEvent) for event in reader.parse(text)):
        raise ValueError
    return reader.load(text)  # config-reader: ok — isolated source selected by the user


def _endpoint(value):
    if not isinstance(value, str) or not re.fullmatch(r"https://[^\s\\?#@]{4,2040}", value):
        return None
    try:
        parsed = urlsplit(value)
        domain = parsed.hostname or ""
        if not re.fullmatch(r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*", domain):
            return None
        if domain.endswith((".local", ".internal", ".lan", ".home", ".onion", ".localhost")) or parsed.port == 0:
            return None
        if re.search(r"%(?:00|0a|0d|2e|2f|5c)|/\.{1,2}(?:/|$)", value, re.IGNORECASE):
            return None
        return domain + (f":{parsed.port}" if parsed.port and parsed.port != 443 else "")
    except ValueError:
        return None


def _entries(data):
    custom = data.get("custom_providers")
    if isinstance(custom, list):
        for row in custom:
            if isinstance(row, dict):
                yield row.get("name"), row
    model = data.get("model")
    if isinstance(model, dict) and model.get("provider") == "custom":
        yield "Mira", model


def _eligible(row):
    allowed = {"name", "provider", "model", "models", "default", "api_key", "base_url", "api_mode",
               "context_length", "models_discovered", "max_tokens", "description"}
    return (set(row).issubset(allowed) and row.get("api_mode", "chat_completions") == "chat_completions"
            and row.get("provider", "custom") == "custom")


def _static_key(key):
    return (isinstance(key, str) and 8 <= len(key) <= 4096 and key.isascii()
            and not re.search(r"[\s*$<>{}\x00-\x1f\x7f]", key)
            and "..." not in key and "xxxx" not in key.lower()
            and not key.lower().startswith(("env:", "oauth", "bearer", "proxy_managed", "masked", "redacted",
                                            "sk-ant-oat", "no-key", "your-api", "your_api", "placeholder"))
            and not re.fullmatch(r"[A-Z][A-Z0-9_]*(KEY|TOKEN|SECRET)", key))


def extract(request):
    path = Path(request["home"]) / "config.yaml"
    if (request.get("version") != 1 or request.get("action") not in ("preview", "confirm")
            or not path.is_absolute() or path.is_symlink() or not path.is_file()  # config-reader: ok — explicit local import, never the active profile layer
            or not re.fullmatch("[0-9a-f]{64}", request["namespace"])):
        raise ValueError
    with path.open("rb") as f:  # config-reader: ok — confirmation requires the exact local bytes, before interpolation
        raw = f.read(_MAX_BYTES + 1)
    if len(raw) > _MAX_BYTES:
        raise ValueError
    config = _read_document(raw.decode("utf-8"))
    if not isinstance(config, dict):
        raise ValueError
    secret = bytes.fromhex(request["namespace"])
    stamp = hmac.new(secret, hashlib.sha256(raw).digest(), hashlib.sha256)
    rows = []
    for index, (name, row) in enumerate(_entries(config)):
        if index >= 100:
            raise ValueError
        endpoint, key = row.get("base_url"), row.get("api_key")
        domain = _endpoint(endpoint)
        if (not domain or not _eligible(row) or not isinstance(name, str) or not name.strip()
                or not name.isprintable() or len(name) > 64
                or isinstance(key, str) and key and (key in name or key in endpoint)):
            continue
        mac = stamp.copy()
        mac.update(str(index).encode("ascii"))
        revision = mac.hexdigest()
        summary = {"displayName": name, "endpointLabel": domain, "revision": revision, "complete": _static_key(key)}
        if request["action"] == "preview":
            rows.append(summary)
        elif summary["complete"] and hmac.compare_digest(revision, request["revision"]):
            return [{**summary, "endpoint": endpoint.rstrip("/"), "apiKey": key}]
    if request["action"] == "confirm":
        raise ValueError
    return rows


def main():
    try:
        request = json.loads(sys.stdin.buffer.read(8193))
        output = {"version": 1, "items": extract(request)}
    except Exception:  # health: allow BLE001 -- never expose parser diagnostics containing credentials to the host
        # Parser exceptions include the offending YAML line.
        output = {"version": 1, "error": "CHANGED"}
    print(json.dumps(output, ensure_ascii=True))


if __name__ == "__main__":
    main()
