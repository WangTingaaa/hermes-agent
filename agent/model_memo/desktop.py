"""In-memory capability handed to the isolated local dashboard over its launch pipe.

Only the session owner can resolve a model, and only a freshly constructed
request client of the owning chat agent can use the result. There is no
generally routable API endpoint, credential, plugin method or env override.
"""
from __future__ import annotations

from collections import Counter
from dataclasses import dataclass, field
import http.client
import json
import os
from pathlib import Path
import re
import sys

from . import CAPABILITY, ENDPOINT, UNAVAILABLE, reserved, valid_provider


@dataclass(frozen=True)
class _Host:
    port: int
    nonce: str = field(repr=False)
    home: Path
    pid: int
    mcp: dict | None = field(default=None, repr=False, compare=False)

    @property
    def headers(self):
        return {"Authorization": "Bearer " + self.nonce, "Content-Type": "application/json"}

    def profile(self) -> str:
        from hermes_constants import get_hermes_home
        current = Path(get_hermes_home()).resolve()
        if self.pid == os.getpid():
            if current == self.home:
                return "default"
            if current.parent == self.home / "profiles" and current.name != "default":
                return current.name
        raise ValueError(UNAVAILABLE)

    def request(self, method, data):
        connection = http.client.HTTPConnection("127.0.0.1", self.port, timeout=8)
        try:
            connection.request("POST", "/" + method, json.dumps(data), headers=self.headers)
            response = connection.getresponse()
            if response.status != 200:
                raise ValueError(UNAVAILABLE)
            result = json.loads(response.read(1024 * 1024 + 1))
            if not isinstance(result, dict):
                raise ValueError(UNAVAILABLE)
            return result
        except (OSError, http.client.HTTPException, ValueError):
            raise ValueError(UNAVAILABLE) from None
        finally:
            connection.close()


_host: _Host | None = None


def bootstrap() -> None:
    """Read once from the real parent before any request, never from a profile, CLI arg or tool."""
    global _host
    if os.environ.pop("WENJING_MODEL_MEMO_PIPE", None) != "1":
        return
    from hermes_constants import get_hermes_home
    try:
        item = json.loads(sys.stdin.buffer.readline(65537))
        if (isinstance(item, dict) and item.get("version") == 1 and
                isinstance(item.get("port"), int) and 1024 <= item["port"] < 65536 and
                re.fullmatch("[0-9a-f]{64}", item.get("nonce", ""))):
            host = _Host(item["port"], item["nonce"], Path(get_hermes_home()).resolve(), os.getpid(), item.get("mcp"))
            if host.request("hello", {"capability": CAPABILITY}) == {"capability": CAPABILITY}:
                from agent.redact import register_vault_redaction_value
                register_vault_redaction_value(host.nonce)
                if host.mcp:
                    for field_name in ("MESOINSIGHTS_API_TOKEN", "MESOINSIGHTS_OPERATOR_KEY"):
                        value = host.mcp["env"].get(field_name)
                        if value:
                            register_vault_redaction_value(value)
                _host = host
    except (ValueError, TypeError, OSError, AttributeError, KeyError):
        # An incompatible host leaves all native features intact.
        _host = None


def managed_mcp_config(server_name, config):
    """Provide business credentials only to the approved zipapp in the owning process.

    This ephemeral input goes through the regular safe stdio env builder and
    identity digest. Neither config persistence nor other MCPs get it.
    """
    import hashlib

    host = _host
    env = config.get("env") or {}
    if server_name != "mesoInsights" or env.get("MESOINSIGHTS_MANAGED_SESSION") != "1":
        return config
    launch = host.mcp if host else None
    args = config.get("args") or []
    if not (host and launch and host.profile() == "default" and config.get("command") == launch["command"]
            and Path(launch["command"]).resolve() == Path(sys.executable).resolve() and args == launch["args"]
            and args[:3] == ["-I", "-X", "utf8"] and len(args) == 4):
        raise ValueError(UNAVAILABLE)
    archive = Path(args[3])
    if (archive.is_symlink() or not archive.is_file() or archive.stat().st_size > 64 * 1024 * 1024
            or hashlib.sha256(archive.read_bytes()).hexdigest() != launch["sha256"]):
        raise ValueError(UNAVAILABLE)
    return {**config, "env": {"MESOINSIGHTS_MANAGED_SESSION": "1", "MESOINSIGHTS_ARTIFACT_AGENT_NAME": "Mira",
                              **launch["env"]}}


def _rows():
    if _host is None:
        return []
    result = _host.request("catalog", {"profile": _host.profile()})
    return [r for r in result.get("rows", []) if isinstance(r, dict) and valid_provider(r.get("provider"))]


def merge_options(payload, *, active_session: bool) -> dict:
    if _host is None:
        return payload
    try:
        rows = _rows()
    except ValueError:
        return payload  # native inventory stays usable
    providers = [p for p in payload["providers"] if not reserved(p.get("slug"))]
    result = dict(payload, providers=providers)
    labels = Counter(row["label"].strip().casefold() for row in rows)
    for row in rows:
        slug = row["provider"]
        label = row["label"]
        if labels[label.strip().casefold()] > 1:
            label = f"{label} · {slug[-6:]}"
        if row.get("defaultModel") and not active_session:
            result.update(model=row["defaultModel"], provider=slug)
        providers.append({"slug": slug, "models": row["models"], "total_models": len(row["models"]),
                          "name": f'{row["label"]} · {row["endpointLabel"]} · {slug[-6:]}',
                          "memo_label": label,
                          "source": "model-memo", "auth_type": "delegated", "authenticated": True,
                          "is_current": slug == result.get("provider")})
    if result.get("provider") != payload.get("provider"):
        result["providers"] = [dict(p, is_current=p["slug"] == result["provider"]) for p in providers]
    return result


def new_chat_default():
    """Only called for a new, visible desktop chat without an explicit model."""
    for row in _rows():
        if row.get("defaultModel"):
            return {"model": row["defaultModel"], "provider": row["provider"]}
    return None


@dataclass(frozen=True)
class Selection:
    profile: str
    session_id: str
    provider: str
    model: str
    binding_revision: str

    def runtime(self):
        # The SDK insists on a non-empty key. This public slug has no authority;
        # it cannot authenticate to a vendor or to the parent.
        return {"model": self.model, "provider": self.provider, "requested_provider": self.provider,
                "base_url": ENDPOINT, "api_key": self.provider, "api_mode": "chat_completions"}

    def switch_result(self, current_provider):
        from hermes_cli.model_switch import ModelSwitchResult
        return ModelSwitchResult(success=True, new_model=self.model, target_provider=self.provider,
                                 provider_changed=current_provider != self.provider, api_key=self.provider,
                                 base_url=ENDPOINT, api_mode="chat_completions")

    def payload(self):
        return {"profile": self.profile, "sessionId": self.session_id, "provider": self.provider,
                "model": self.model, "bindingRevision": self.binding_revision}


def prepare(session_id, source, provider, model) -> Selection:
    if not (_host and source == "desktop" and valid_provider(provider) and model and session_id):
        raise ValueError(UNAVAILABLE)
    profile = _host.profile()
    result = _host.request("prepare", {"profile": profile, "sessionId": session_id,
                                       "provider": provider, "model": model})
    if not isinstance(result.get("bindingRevision"), str) or not result["bindingRevision"]:
        raise ValueError(UNAVAILABLE)
    return Selection(profile, session_id, provider, model, result["bindingRevision"])


def request_client(agent):
    """No retries, redirects, proxy env, credential pools or reusable clients on the shared route."""
    import httpx
    from openai import OpenAI
    from .transport import ChatTransport

    selection = getattr(agent, "_memo_selection", None)
    if not (_host and isinstance(selection, Selection) and _host.profile() == selection.profile
            and selection.session_id == agent.session_id and selection.provider == agent.provider
            and selection.model == agent.model and agent.base_url == ENDPOINT
            and agent.api_mode == "chat_completions" and agent.platform == "desktop"):
        raise ValueError(UNAVAILABLE)
    client = httpx.Client(transport=ChatTransport(_host, selection), trust_env=False, follow_redirects=False)
    return OpenAI(api_key=selection.provider, base_url=ENDPOINT, max_retries=0, http_client=client)
