"""Exercise the bundled offline starter as installed in an isolated profile."""

import runpy
from html.parser import HTMLParser

import pytest

from tools.skills_sync import sync_skills


class Controls(HTMLParser):
    def __init__(self):
        super().__init__()
        self.elements = []

    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))


@pytest.fixture
def start(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    sync_skills(quiet=True)
    script = tmp_path / "skills/creative/taste-design/scripts/start.py"
    return runpy.run_path(str(script))["main"]


@pytest.mark.parametrize("layout", ["showcase", "broadside", "switchboard", "inbox"])
def test_portable_layout_with_localized_labels(start, tmp_path, layout):
    page = tmp_path / "演出 1.html"
    public = layout in ("showcase", "broadside")
    ticket = ["--ticket", "购票 <img>"] if public else []
    start([layout, str(page), "--lang", "zh-CN", "--title", "演出</title><img>", *ticket])
    rendered = page.read_text(encoding="utf-8")
    parser = Controls()
    parser.feed(rendered)
    assert ("html", {"lang": "zh-CN"}) in parser.elements
    assert ("section", {"class": f"ts-{layout}"}) in parser.elements
    assert sum(tag == "button" for tag, _ in parser.elements) == int(public)
    assert all(tag not in {"script", "link", "img"} for tag, _ in parser.elements)
    assert "Copyright (c) 2026 Leonxlnx" in rendered


def test_existing_work_survives(start, tmp_path):
    page = tmp_path / "index.html"
    page.write_text("Existing work", encoding="utf-8")
    with pytest.raises(SystemExit):
        start(["inbox", str(page), "--lang", "en", "--title", "Review"])
    assert page.read_text(encoding="utf-8") == "Existing work"
