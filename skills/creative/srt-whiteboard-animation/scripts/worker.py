"""Isolated worker. Heavy libraries load only for the action that needs them."""

import argparse
import subprocess
import sys
import tempfile
from pathlib import Path


def merge(args, ffmpeg):
    parser = argparse.ArgumentParser()
    parser.add_argument("--inputs", nargs="+", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    options = parser.parse_args(args)
    with tempfile.TemporaryDirectory() as directory:
        listing = Path(directory) / "scenes.txt"
        lines = []
        for item in options.inputs:
            name = item.resolve(strict=True).as_posix()
            if "\n" in name or "\r" in name:
                parser.error("Invalid filename")
            lines.append("file '" + name.replace("'", "'\\''") + "'")
        listing.write_text("\n".join(lines), encoding="utf-8")
        subprocess.run(
            [
                ffmpeg,
                "-nostdin",
                "-n",
                "-loglevel",
                "error",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                listing,
                "-c",
                "copy",
                options.output,
            ],
            check=True,
            timeout=600,
        )
    print(f"OUTPUT={options.output.resolve()}")


def mark(args, ffmpeg):
    from render_annotation_preview import main

    if len(args) != 3:
        raise SystemExit("mark IMAGE ANNOTATION OUTPUT.png")
    main(*args)


def render(args, ffmpeg):
    from render_stream_whiteboard import main

    return main(args, ffmpeg=ffmpeg)


if __name__ == "__main__":
    site, binary, action, *args = sys.argv[1:]
    if site != "-":
        sys.path.insert(0, site)
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    sys.exit({"mark": mark, "render": render, "merge": merge}[action](args, binary))
