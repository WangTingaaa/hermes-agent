"""Create a portable Taste layout with its upstream notice, without replacing user files."""

import argparse
from html import escape
from pathlib import Path
from string import Template

ROOT = Path(__file__).resolve().parents[1]
LAYOUTS = ("showcase", "broadside", "switchboard", "inbox")


def main(argv=None) -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("layout", choices=LAYOUTS)
    parser.add_argument("output", type=Path)
    parser.add_argument("--title", required=True)
    parser.add_argument("--lang", required=True)
    parser.add_argument("--ticket", help="Label for a ticket button on a public page")
    args = parser.parse_args(argv)
    if args.output.suffix.lower() != ".html":
        parser.error("Choose a new .html file.")
    if args.ticket and args.layout not in ("showcase", "broadside"):
        parser.error("Ticket buttons require a showcase or broadside action.")
    title = escape(args.title)
    templates = ROOT / "templates"
    layout = (templates / f"{args.layout}.html").read_text(encoding="utf-8")
    styles, body = layout.split("</style>\n", 1)
    button = "<!-- One next step -->"
    if args.ticket:
        styles += (templates / "ticket.css").read_text(encoding="utf-8")
        button = f'<button type="button" class="ts-button">{escape(args.ticket)}</button>'
    body = Template(body).substitute(title=title, action=button)
    notice = (ROOT / "LICENSE").read_text(encoding="utf-8")
    page = f"""<!doctype html>
<html lang="{escape(args.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<!-- Taste Skill
{notice}-->
<style>
body {{ margin: 0; font-family: system-ui, sans-serif; }}
button, input, select, textarea {{ font: inherit; }}
</style>
{styles}</style>
</head>
<body>
<main>
{body}</main>
</body>
</html>
"""
    try:
        with args.output.open("x", encoding="utf-8") as output:
            output.write(page)
    except FileExistsError:
        parser.error(f"{args.output} already exists. Edit it in place or choose a new file.")


if __name__ == "__main__":
    main()
