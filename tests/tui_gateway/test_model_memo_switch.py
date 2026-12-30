"""Do not acknowledge an account pick against an agent that is still being built."""

import threading
from types import SimpleNamespace

import pytest

from agent.model_memo import UNAVAILABLE
from tui_gateway import server


FIRST = "modelmemo-" + "1" * 32
SECOND = "modelmemo-" + "2" * 32


@pytest.fixture
def chat(monkeypatch):
    session = {
        "agent": None,
        "agent_ready": threading.Event(),
        "history_lock": threading.Lock(),
        "session_key": "stored",
        "model_override": {"model": "same", "provider": FIRST},
    }
    monkeypatch.setitem(server._sessions, "live", session)
    return session


def pick(provider):
    return server._set_model("pick", {"session_id": "live"}, "model",
                             f"same --provider {provider} --session", server._sessions["live"])


@pytest.mark.parametrize("provider", [SECOND, "native"])
def test_build_wait_excludes_other_picks_and_submits(monkeypatch, chat, provider):
    def finish_build(sid, session):
        assert session is chat
        assert pick(SECOND)["error"]["code"] == 4009
        assert pick("native")["error"]["code"] == 4009
        refused, _ = server._lock_in_submit_turn("send", sid, session, "test", {}, False, [], None, None)
        assert refused["error"]["code"] == 4009
        assert not session.get("running")
        session["agent"] = SimpleNamespace(provider=FIRST)
        session["agent_ready"].set()

    switched = []

    def commit(sid, session, raw, **kwargs):
        switched.append((session["agent"].provider, kwargs["parsed_flags"].explicit_provider))
        return {"value": "same", "warning": ""}

    chat["pending_model_switch"] = {"display_provider": FIRST}
    monkeypatch.setattr(server, "_start_agent_build", finish_build)
    monkeypatch.setattr(server, "_apply_model_switch", commit)
    assert pick(provider)["result"]["value"] == "same"
    assert switched == [(FIRST, provider)]
    assert "_memo_switching" not in chat
    assert "pending_model_switch" not in chat


def test_replaced_session_generation_is_not_acknowledged(monkeypatch, chat):
    def replace(sid, session):
        session["agent_ready"].set()
        session["agent_ready"] = threading.Event()

    monkeypatch.setattr(server, "_start_agent_build", replace)
    assert pick(SECOND)["error"]["code"] == 5032
    assert "_memo_switching" not in chat
    assert chat["model_override"]["provider"] == FIRST


@pytest.mark.parametrize("expired", [False, True])
def test_failed_deferred_consent_never_runs_the_turn_on_the_old_model(monkeypatch, chat, expired):
    chat.update(agent=SimpleNamespace(provider=FIRST),
                pending_model_switch={"raw": "same --provider " + SECOND, "display_provider": SECOND})

    def refused(*args, **kwargs):
        if expired:
            raise ValueError(UNAVAILABLE)
        return {"confirm_required": True, "confirm_message": "Confirmation needed"}

    monkeypatch.setattr(server, "_apply_model_switch", refused)
    monkeypatch.setattr(server, "_emit_session_info", lambda *args: None)
    with pytest.raises(ValueError, match="authorization"):
        server._apply_pending_model_switch("live", chat)
    assert chat["agent"].provider == FIRST
    assert "pending_model_switch" not in chat
