"""Run the lightweight editor or use Mira's isolated offline renderer."""

import argparse
import base64
import json
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parent / "assets"


def preview(image, output):
    if image.suffix.lower() not in (".png", ".jpg", ".jpeg"):
        raise ValueError("Expected a PNG or JPEG image")
    annotation = image.with_suffix(".annotation.json")
    json.loads(annotation.read_text(encoding="utf-8-sig"))
    files = {
        p.name: base64.b64encode(p.read_bytes()).decode() for p in (image, annotation)
    }
    source = (ASSETS / "preview.html").read_text(encoding="utf-8")
    hand = base64.b64encode((ASSETS / "drawing-hand.png").read_bytes()).decode()
    payload = json.dumps(files).replace("<", r"\u003c")
    source = source.replace("./drawing-hand.png", "data:image/png;base64," + hand)
    source = source.replace("/* embedded */", f"openEmbedded({payload})")
    with output.open("x", encoding="utf-8") as f:
        f.write(source)
    print(output.resolve())


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=("preview", "mark", "render", "merge"))
    parser.add_argument("args", nargs=argparse.REMAINDER)
    options = parser.parse_args(argv)
    if options.action == "preview":
        if len(options.args) != 2:
            parser.error("preview IMAGE OUTPUT.html")
        return preview(*map(Path, options.args))

    marker = HERE.parents[3] / "runtimes/srt-whiteboard-animation/current.json"
    script = HERE / "worker.py"
    if marker.is_file():
        paths = json.loads(marker.read_text(encoding="utf-8"))["paths"]
        command = [
            paths["python"],
            "-I",
            "-S",
            "-B",
            "-X",
            "utf8",
            str(script),
            paths["site"],
            paths["ffmpeg"],
        ]
    else:
        # Standalone Hermes can use a pre-provisioned Python, never install at run time.
        command = [sys.executable, "-B", "-X", "utf8", str(script), "-", "ffmpeg"]
    env = dict(os.environ, OPENBLAS_NUM_THREADS="1", OMP_NUM_THREADS="1")
    return subprocess.call([*command, options.action, *options.args], env=env, timeout=7200)


if __name__ == "__main__":
    sys.exit(main())
