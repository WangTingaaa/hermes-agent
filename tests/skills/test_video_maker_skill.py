"""Exercise the installed skill against real workspace files."""

import runpy
from html.parser import HTMLParser

import pytest

from tools.skills_sync import sync_skills


class Film(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = {}
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        self.tags.setdefault(tag, []).append(dict(attrs))


@pytest.fixture
def video(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    sync_skills(quiet=True)
    folder = tmp_path / "skills/creative/video-maker"
    assert (folder / "scripts/render.mjs").is_file()
    return runpy.run_path(str(folder / "scripts/video.py"))["main"]


def test_master_and_preview_are_distinct(video, tmp_path):
    project = tmp_path / "春日 01"
    video(["new", str(project), "春日", "</h1><img>", "--seconds", "3", "--portrait"])
    master = Film(project / "index.html")
    preview = Film(project / "preview.html")
    root = master.tags["main"][0]
    assert root["data-duration"] == "6"
    assert (root["data-width"], root["data-height"]) == ("1080", "1920")
    assert "data-no-timeline" in root
    assert "img" not in preview.tags
    assert "button" not in master.tags
    assert "data-composition-id" not in preview.tags["main"][0]
    assert preview.tags["input"][0]["type"] == "range"


def test_revision_preserves_edits(video, tmp_path):
    project = tmp_path / "launch"
    video(["new", str(project), "First"])
    master = project / "index.html"
    edited = master.read_text(encoding="utf-8").replace("First", "Second")
    master.write_text(edited, encoding="utf-8")
    with pytest.raises(FileExistsError):
        video(["new", str(project), "Replacement"])
    video(["preview", str(project)])
    assert "Second" in (project / "preview.html").read_text(encoding="utf-8")
    assert master.read_text(encoding="utf-8") == edited


def test_export_without_runtime_keeps_preview_offline(video, tmp_path):
    project = tmp_path / "draft"
    video(["new", str(project), "Offline"])
    output = tmp_path / "draft.mp4"
    with pytest.raises(SystemExit, match="Repair Mira"):
        video(["export", str(project), str(output)])
    assert (project / "preview.html").is_file()
    assert not output.exists()
