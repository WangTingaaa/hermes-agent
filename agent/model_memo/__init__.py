"""Wenjing Desktop's optional, non-exportable chat route. No provider registry or CLI login."""
from __future__ import annotations

import re

CAPABILITY = "model-memo.mira.v1"
ENDPOINT = "modelmemo://bound/v1"
UNAVAILABLE = "Mira model authorization is unavailable. Choose an enabled model or reconnect in Wenjing."


def reserved(provider) -> bool:
    # Preserve the route even for malformed, stale and unsupported references:
    # healing them through a same-name native provider can charge another account.
    return isinstance(provider, str) and provider.strip().lower().startswith("modelmemo-")


def valid_provider(provider) -> bool:
    return isinstance(provider, str) and bool(re.fullmatch(r"modelmemo-[0-9a-f]{32}", provider))


def account_switch(session: dict, provider: str | None) -> bool:
    """A route may be live, captured by a cold build, or being restored."""
    override = session.get("model_override") or {}
    resume = session.get("resume_runtime_overrides") or {}
    pending = session.get("pending_model_switch") or {}
    return (reserved(provider) or reserved(getattr(session.get("agent"), "provider", None))
            or (isinstance(pending, dict) and reserved(pending.get("display_provider")))
            or (isinstance(override, dict) and reserved(override.get("provider")))
            or (isinstance(resume, dict) and reserved(resume.get("provider_override"))))
