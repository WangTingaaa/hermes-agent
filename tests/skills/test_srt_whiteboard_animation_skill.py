"""Installed whiteboard workflows without native dependencies or network access."""

import runpy

import pytest

from tools.skills_sync import sync_skills


@pytest.fixture
def scripts(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    sync_skills(quiet=True)
    return tmp_path / "skills/creative/srt-whiteboard-animation/scripts"


def test_timeline_uses_original_subtitle_offsets(scripts):
    api = runpy.run_path(str(scripts / "parse_srt.py"))
    cues = api["parse_srt"](
        "\ufeff1\r\n00:00:01,500 --> 00:00:04,500\r\n开始\r\n\r\n"
        "2\n00:00:05.5 --> 00:00:08.0\n结束\n"
    )
    scenes = api["group_scenes"](cues, 30, 25, 35)
    assert scenes[0]["sceneDurationMs"] == 6500
    assert scenes[0]["text"] == "开始 结束"
    assert [s["startMs"] for s in api["group_scenes"](cues, 3, 2, 4)] == [1500, 5500]


def test_portable_preview_needs_no_native_tools(scripts, tmp_path):
    main = runpy.run_path(str(scripts / "whiteboard.py"))["main"]
    picture = tmp_path / "手绘 1.png"
    picture.write_bytes((scripts.parent / "assets/drawing-hand.png").read_bytes())
    picture.with_suffix(".annotation.json").write_text(
        '{"subtitle":"</script>hello","elements":[]}'
    )
    output = tmp_path / "preview.html"
    main(["preview", str(picture), str(output)])
    html = output.read_text(encoding="utf-8")
    assert "data:image/png;base64," in html
    assert "</script>hello" not in html
    assert "手绘" in html or r"\u624b\u7ed8" in html
    with pytest.raises(FileExistsError):
        main(["preview", str(picture), str(output)])
