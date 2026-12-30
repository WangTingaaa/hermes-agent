"""One Chat Completions request per transport. HTTPX streams and aborts through the native SDK."""
import json

import httpx

from . import ENDPOINT, UNAVAILABLE


class ChatTransport(httpx.HTTPTransport):
    def __init__(self, host, selection):
        super().__init__(trust_env=False, retries=0)
        self._host = host
        self._selection = selection
        self._used = False

    def handle_request(self, request):
        if self._used or request.method != "POST" or str(request.url) != ENDPOINT + "/chat/completions":
            raise ValueError(UNAVAILABLE)
        self._used = True
        payload = json.loads(request.read())
        if self._selection.profile != self._host.profile() or payload.get("model") != self._selection.model:
            raise ValueError(UNAVAILABLE)
        # Construct a clean request without forwarding the SDK URL, headers or
        # credentials. Keep the inner request away from the SDK's HTTP logs.
        inner = httpx.Request("POST", f"http://127.0.0.1:{self._host.port}/chat",
                              headers=self._host.headers, json={**self._selection.payload(), "payload": payload},
                              extensions={"timeout": {"connect": 5, "read": 300, "write": 20, "pool": 5}})
        return super().handle_request(inner)
