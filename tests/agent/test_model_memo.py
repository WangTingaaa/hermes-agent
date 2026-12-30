"""Desktop delegation is local to one paired process, identity, profile and chat."""
from __future__ import annotations

import json
import os
import secrets
from types import SimpleNamespace

import httpx
import pytest

from agent.model_memo import ENDPOINT, UNAVAILABLE, desktop, local, reserved, valid_provider
from agent.model_memo.transport import ChatTransport

ROUTE = "modelmemo-" + "b" * 32
OTHER = "modelmemo-" + "a" * 32


@pytest.fixture
def paired(monkeypatch, tmp_path):
    import hermes_constants

    home = tmp_path.resolve()
    monkeypatch.setattr(hermes_constants, "get_hermes_home", lambda: home)
    host = desktop._Host(5555, secrets.token_hex(32), home, os.getpid())
    monkeypatch.setattr(desktop, "_host", host)
    return host


def test_legacy_or_unpaired_never_resolves(monkeypatch):
    monkeypatch.setattr(desktop, "_host", None)
    original = {"providers": [{"slug": "native"}]}
    assert desktop.merge_options(original, active_session=False) is original
    assert desktop.new_chat_default() is None
    assert reserved(" MODELMEMO-expired") and not valid_provider("modelmemo-expired")
    with pytest.raises(ValueError, match=UNAVAILABLE):
        desktop.prepare("chat", "desktop", ROUTE, "same")
    from gateway.session_mutation_model import AuthorityRefusal, resolve_model_pick
    from gateway.session_worker_construct import route_runtime

    with pytest.raises(AuthorityRefusal):
        resolve_model_pick(explicit_provider=ROUTE)
    with pytest.raises(ValueError, match=UNAVAILABLE):
        route_runtime(None, {"model": {"provider": ROUTE}}, "same", None)


def test_request_must_match_real_profile_and_pid(monkeypatch, paired):
    import hermes_constants

    root = paired.home
    assert paired.profile() == "default" and paired.nonce not in repr(paired)
    child = root / "profiles" / "work"
    child.mkdir(parents=True)
    monkeypatch.setattr(hermes_constants, "get_hermes_home", lambda: child)
    assert paired.profile() == "work"
    for outside in [root.parent, root / "other", root / "profiles" / "default"]:
        monkeypatch.setattr(hermes_constants, "get_hermes_home", lambda path=outside: path)
        with pytest.raises(ValueError, match=UNAVAILABLE):
            paired.profile()
    with pytest.raises(ValueError, match=UNAVAILABLE):
        desktop._Host(5555, paired.nonce, outside, -1).profile()


def test_catalog_separates_identical_models_and_preserves_current_chat(monkeypatch, paired):
    def catalog(host, action, data):
        assert host == paired and action == "catalog" and data == {"profile": "default"}
        return {"rows": [{"provider": r, "label": "One", "endpointLabel": "same.test", "models": ["same"],
                          "defaultModel": "same" if r == OTHER else None} for r in (ROUTE, OTHER)]}

    monkeypatch.setattr(desktop._Host, "request", catalog)
    original = {"providers": [{"slug": "native", "is_current": True}], "provider": "native", "model": "same"}
    result = desktop.merge_options(original, active_session=False)
    assert result["provider"] == OTHER
    assert [row["is_current"] for row in result["providers"]] == [False, False, True]
    assert len(set(row["name"] for row in result["providers"][1:])) == 2
    assert [row["memo_label"] for row in result["providers"][1:]] == ["One · bbbbbb", "One · aaaaaa"]
    assert paired.nonce not in json.dumps(result)
    assert desktop.merge_options(original, active_session=True)["provider"] == "native"
    assert desktop.new_chat_default() == {"provider": OTHER, "model": "same"}


def test_only_current_desktop_owner_can_create_a_request(monkeypatch, paired):
    from agent.client_lifecycle import ClientLifecycleMixin

    def approve(host, action, data):
        assert host == paired and action == "prepare"
        assert data == {"profile": "default", "sessionId": "chat", "provider": ROUTE, "model": "same"}
        return {"bindingRevision": "rev"}

    monkeypatch.setattr(desktop._Host, "request", approve)
    for source in ["cli", "telegram", "cron", None]:
        with pytest.raises(ValueError, match=UNAVAILABLE):
            desktop.prepare("chat", source, ROUTE, "same")
    selection = desktop.prepare("chat", "desktop", ROUTE, "same")
    valid = {**selection.runtime(), "platform": "desktop", "session_id": "chat", "_memo_selection": selection}
    agent = SimpleNamespace(**valid)
    with ClientLifecycleMixin._create_request_openai_client(agent, reason="test") as client:
        assert client.max_retries == 0 and client.api_key == ROUTE
    assert not ClientLifecycleMixin._try_refresh_env_client_credentials(agent)
    for field, value in [
        ("platform", "cli"), ("session_id", "else"), ("base_url", "https://wrong.test/"),
        ("model", "other"), ("provider", OTHER), ("api_mode", "anthropic_messages"), ("_memo_selection", None),
    ]:
        with pytest.raises(ValueError, match=UNAVAILABLE):
            desktop.request_client(SimpleNamespace(**{**valid, field: value}))


def test_single_use_transport_strips_headers_and_destination(monkeypatch, paired):
    calls = []

    def capture(self, request):
        calls.append(request)
        return httpx.Response(200, json={})

    monkeypatch.setattr(httpx.HTTPTransport, "handle_request", capture)
    selection = desktop.Selection("default", "chat", ROUTE, "same", "rev")
    request = httpx.Request("POST", ENDPOINT + "/chat/completions", json={"model": "same"},
                            headers={"Authorization": "should-not-forward", "X-Other": "ignore"})
    with ChatTransport(paired, selection) as transport:
        transport.handle_request(request)
        with pytest.raises(ValueError, match=UNAVAILABLE):
            transport.handle_request(request)
    assert len(calls) == 1 and str(calls[0].url) == "http://127.0.0.1:5555/chat"
    assert calls[0].headers["Authorization"] == "Bearer " + paired.nonce
    assert "X-Other" not in calls[0].headers
    assert json.loads(calls[0].read()) == {**selection.payload(), "payload": {"model": "same"}}
    for url in ["https://other.test/chat/completions", ENDPOINT + "/images"]:
        with ChatTransport(paired, selection) as transport, pytest.raises(ValueError):
            transport.handle_request(httpx.Request("POST", url, json={"model": "same"}))
    assert len(calls) == 1


def test_no_inherited_auxiliary_vision_delegation_or_fallback():
    from agent import auxiliary_client as aux
    from agent.chat_completion_helpers import try_activate_fallback
    from agent.context_compressor import ContextCompressor
    from agent.subagents.spawn import delegate_task

    selection = desktop.Selection("default", "chat", ROUTE, "same", "rev")
    agent = SimpleNamespace(**selection.runtime())
    assert ContextCompressor._generate_summary(agent, []) is None
    assert not try_activate_fallback(agent)
    assert "error" in json.loads(delegate_task(goal="probe", parent_agent=agent))
    assert aux.resolve_provider_client("auto", main_runtime=selection.runtime()) == (None, None)
    assert aux.resolve_vision_provider_client(main_runtime=selection.runtime()) == (None, None, None)
    with pytest.raises(ValueError, match=UNAVAILABLE):
        aux.call_llm(task="compression", messages=[], main_runtime=selection.runtime())


@pytest.mark.parametrize("status", [None, 403, 429])
def test_delegated_errors_are_terminal_and_redacted(status):
    from agent.turn_api_error import handle_api_error

    selection = desktop.Selection("default", "chat", ROUTE, "same", "rev")
    agent = SimpleNamespace(**selection.runtime(), thinking_callback=None)
    secret = secrets.token_hex(22)
    error = RuntimeError(secret)
    if status is not None:
        error.status_code = status
    verdict = handle_api_error(
        agent, api_error=error, _retry=None, thinking_spinner=None, messages=[],
        api_messages=[], api_kwargs={}, system_message=None, active_system_prompt=None,
        conversation_history=[], approx_tokens=0, retry_count=0, max_retries=3,
        compression_attempts=0, max_compression_attempts=1, api_call_count=1,
        api_request_id="one", api_start_time=0, effective_task_id=None, turn_id="test",
    )
    assert verdict.action == "return" and verdict.result["failure_retryable"] is False
    assert verdict.result["failure_attempts"] == verdict.result["api_calls"] == 1
    assert ("rate limit" in verdict.result["error"]) == (status == 429)
    assert secret not in json.dumps(verdict.result)


def test_local_upload_requires_inline_static_key_and_exact_snapshot(tmp_path):
    key = secrets.token_hex(18)
    assert not any(local._static_key(k) for k in [
        "************", "sk-xxxx123", "API_SECRET", "${API_KEY}", "proxy_managed", "sk-ant-oat-fake",
        "short", "Bearer token", "abc...xyz", "some\nthing",
    ])
    items = [
        {"name": "Source", "base_url": "https://safe.example.test/v1", "api_key": key},
        {"name": "Masked", "base_url": "https://other.example.test", "api_key": "*************"},
        {"name": "OAuth", "base_url": "https://other.example.test", "auth_type": "oauth", "api_key": key},
        {"name": "Local", "base_url": "https://127.0.0.1", "api_key": key},
        {"name": "Unsafe", "base_url": "https://other.test?a=1", "api_key": key},
        {"name": "Prefix " + key, "base_url": "https://other.test", "api_key": key},
    ]
    config = tmp_path / "config.yaml"
    config.write_text(json.dumps({"custom_providers": items}), encoding="utf-8")
    request = {"version": 1, "home": str(tmp_path), "action": "preview", "namespace": secrets.token_hex(32)}
    rows = local.extract(request)
    assert [r["complete"] for r in rows] == [True, False] and key not in json.dumps(rows)
    request.update(action="confirm", revision=rows[0]["revision"])
    assert local.extract(request)[0]["apiKey"] == key
    config.write_text(config.read_text() + "\n")
    with pytest.raises(ValueError):
        local.extract(request)
    config.write_text("custom_providers: &rows []\nother: *rows\n")
    with pytest.raises(ValueError):
        local.extract(request)


def test_managed_mcp_only_injects_ephemeral_business_auth_for_verified_zipapp(monkeypatch, paired):
    import hashlib
    import sys
    from dataclasses import replace

    from tools.mcp.transport import _connect_inputs

    archive = paired.home / "mesoInsights-mcp.pyz"
    archive.write_bytes(b"fixture")
    key = secrets.token_hex(16)
    command = sys.executable
    args = ["-I", "-X", "utf8", str(archive)]
    launch = {"command": command, "args": args, "sha256": hashlib.sha256(archive.read_bytes()).hexdigest(),
              "env": {"MESOINSIGHTS_API_TOKEN": key}}
    bound = replace(paired, mcp=launch)
    monkeypatch.setattr(desktop, "_host", bound)
    config = {"command": command, "args": args, "env": {"MESOINSIGHTS_MANAGED_SESSION": "1"}}
    (_, env, _), _ = _connect_inputs("mesoInsights", config)
    assert env["MESOINSIGHTS_API_TOKEN"] == key
    assert key not in repr(bound) and key not in repr(config)
    assert paired.nonce not in repr(env)
    (_, other_env, _), _ = _connect_inputs("another", config)
    assert key not in repr(other_env)
    with pytest.raises(ValueError, match=UNAVAILABLE):
        _connect_inputs("mesoInsights", {**config, "args": [*args, "modified"]})
    with pytest.raises(ValueError, match=UNAVAILABLE):
        _connect_inputs("mesoInsights", {**config, "command": "something-else"})
    archive.write_bytes(b"modified")
    with pytest.raises(ValueError, match=UNAVAILABLE):
        _connect_inputs("mesoInsights", config)
