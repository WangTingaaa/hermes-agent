"""Prepare a standalone CSS composition and a separate transport for preview."""

import argparse
import html
import json
import os
import subprocess
from pathlib import Path
from string import Template


def template(name):
    return (Path(__file__).resolve().parents[1] / "templates" / name).read_text(
        encoding="utf-8"
    )


def start(project, titles, seconds, portrait):
    width, height = (1080, 1920) if portrait else (1920, 1080)
    scenes = []
    for i, title in enumerate(titles):
        scenes.append(
            f'<section style="animation-delay:{i * seconds}s">'
            f"<small>{i + 1:02} / {len(titles):02}</small>"
            f"<h1>{html.escape(title)}</h1></section>"
        )
    source = Template(template("composition.html")).substitute(
        width=width,
        height=height,
        duration=seconds * len(titles),
        seconds=seconds,
        scenes="\n".join(scenes),
    )
    project.mkdir(parents=True, exist_ok=False)
    (project / "index.html").write_text(source, encoding="utf-8")


def preview(project):
    source = (project / "index.html").read_text(encoding="utf-8")
    body, end, rest = source.rpartition("</body>")
    if not end:
        raise ValueError("Expected a closing </body> in index.html")
    target = project / "preview.html"
    if target.is_symlink():
        raise ValueError("Refusing to replace a linked preview")
    # HyperFrames discovers every root HTML file with a composition id.
    body = body.replace('data-composition-id="film"', 'data-preview-id="film"', 1)
    target.write_text(body + template("controls.html") + end + rest, encoding="utf-8")
    print(target.resolve())


def export(project, output):
    # A managed copy lives under <home>/skills/creative/video-maker/scripts.
    here = Path(__file__).resolve()
    marker = here.parents[4] / "runtimes/video-maker/current.json"
    if not marker.is_file():
        raise SystemExit(
            "Mira video runtime unavailable. Repair Mira resources or use render.mjs."
        )
    paths = json.loads(marker.read_text(encoding="utf-8"))["paths"]
    for key in ("node", "cli", "ffmpeg", "ffprobe", "browser"):
        if not Path(paths[key]).is_absolute() or not Path(paths[key]).is_file():
            raise SystemExit(f"Missing managed {key}. Repair Mira resources.")
    env = dict(
        os.environ,
        HYPERFRAMES_BROWSER_PATH=paths["browser"],
        HYPERFRAMES_FFMPEG_PATH=paths["ffmpeg"],
        HYPERFRAMES_FFPROBE_PATH=paths["ffprobe"],
    )
    subprocess.run(
        [paths["node"], here.with_name("render.mjs"), project, paths["cli"], output],
        env=env,
        check=True,
        timeout=7200,
    )


def main(argv=None):
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(required=True, dest="command")
    new = commands.add_parser("new")
    new.add_argument("project", type=Path)
    new.add_argument("titles", nargs="+")
    new.add_argument("--seconds", type=int, choices=range(1, 31), default=4)
    new.add_argument("--portrait", action="store_true")
    commands.add_parser("preview").add_argument("project", type=Path)
    render = commands.add_parser("export")
    render.add_argument("project", type=Path)
    render.add_argument("output", type=Path)
    args = parser.parse_args(argv)
    if args.command == "export":
        return export(args.project, args.output)
    if args.command == "new":
        start(args.project, args.titles, args.seconds, args.portrait)
    preview(args.project)


if __name__ == "__main__":
    main()
