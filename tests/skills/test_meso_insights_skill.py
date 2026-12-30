"""The bundled Wenjing guide is available in a fresh profile without user configuration."""

import json
import shutil
from pathlib import Path


def test_model_guidance_loads_without_secrets(tmp_path, monkeypatch):
    from tools.skills_tool import skill_view

    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    source = Path(__file__).resolve().parents[2] / "skills" / "meso-insights"
    shutil.copytree(source, tmp_path / "skills" / source.name)
    loaded = json.loads(skill_view(source.name))
    assert loaded["success"]
    instructions = loaded["content"]
    for action in (
        "reader_models", "reader_model_guide", "wiki_models",
        "wiki_manage_models", "wiki_defaults", "wiki_model_test",
    ):
        assert f"`{action}`" in instructions
    assert "模型平台 → 全部平台" in instructions
    assert "不要把密钥粘贴进对话和工具参数" in instructions
