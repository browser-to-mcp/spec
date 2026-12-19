"""Render the static publication from the HTML portion of the Bikeshed draft."""

import argparse
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent

# The first heading of each group supplies the break in the sidebar.
GROUPS = {
    "overview": "Getting started",
    "contract": "Specification",
    "authoring": "Tool lifecycle",
    "evaluation": "Project",
}

ICONS = {
    "overview": "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    "quick-start": "M14 2 3 14h8l-1 8 11-13h-8z",
    "contract": "M6 22a2 2 0 0 1-2-2V4q0-2 2-2h8l6 6v12q0 2-2 2H6Zm8-20v6h6M8 13h8m-8 4h5",
    "execution": "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2Zm6 4 5 3-5 3z",
    "outputs": "M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1Zm-1 5h18M3 14.5h18M9 9v11",
    "security": "M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3Zm-4 10 3 3 5-6",
    "mcp": "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16",
    "reliability": "M2 12h5l3-9 4 18 3-9h5",
    "authoring": "M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-6 2 2-6ZM15 5l4 4",
    "jobs": "M3 3h7v7H3zM14 14h7v7h-7zM10 6.5h5a2.5 2.5 0 0 1 2.5 2.5v5M6.5 10v5A2.5 2.5 0 0 0 9 17.5h5",
    "verification": "M9 4H6q-2 0-2 2v14q0 2 2 2h12q2 0 2-2V6q0-2-2-2h-3M9 2h6v5H9zM8 14l3 3 5-6",
    "library": "M3 4v16M7 4v16M11 4v16M15 5l5 15",
    "catalogs": "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
    "evaluation": "M4 19v-6m5 6V5m6 14V9m5 10V3",
    "conformance": "M12 2l3 2.4 4 .6.6 4L22 12l-2.4 3-.6 4-4 .6-3 2.4-3-2.4-4-.6-.6-4L2 12l2.4-3L5 5l4-.6zM8 12l3 3 5-6",
    "references": "M9 4H5q-2 0-2 2v13q0 2 2 2h13q2 0 2-2v-4M14 3h7v7m0-7L10 14",
    "inputs": "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-14 0 3 3 5-6",
    "result": "M9 3H7Q5 3 5 5v4q0 3-3 3 3 0 3 3v4q0 2 2 2h2M15 3h2q2 0 2 2v4q0 3 3 3-3 0-3 3v4q0 2-2 2h-2",
    "search": "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5",
    "moon": "M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z",
    "sun": "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
    "menu": "M3 5h18M3 12h18M3 19h18",
    "close": "M5 5l14 14M19 5 5 19",
    "date": "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2Zm2-3v6m10-6v6M3 11h18",
    "arrow": "M6 18 18 6M6 6h12v12",
    "copy": "M8 8h13v13H8zM16 4V3H3v13h1",
    "top": "M12 20V4m-7 7 7-7 7 7",
}


def icon(key):
    return (f'<svg class="icon {key}" aria-hidden="true" viewBox="0 0 24 24">'
            f'<path d="{ICONS[key]}"/></svg>')


def render():
    source = (ROOT / "index.bs").read_text(encoding="utf-8")
    meta, article = source.split("</pre>", 1)
    title, article = article.split("</title>", 1)
    title = title.strip().removeprefix("<title>")
    abstract = re.search(r"^Abstract: (.+)$", meta, re.M)[1]
    headings = re.findall(r'<h2 id="([^"]+)">([^<]+)</h2>', article)
    nav = []
    for key, label in [("overview", "Overview"), *headings]:
        if key == "how-it-works":
            continue
        if key in GROUPS:
            nav.append(f'<p>{GROUPS[key]}</p>')
        nav.append(f'<a href="#{key}">{icon(key)}{label}</a>')

    def flow_icon(match):
        key = match[1]
        return match[0] + icon("result" if key == "mcp" else key)

    before, flow = article.split('<ol class="flow">', 1)
    flow, after = flow.split('</ol>', 1)
    flow = re.sub(r'<li><a href="#([\w-]+)">', flow_icon, flow)
    article = f'{before}<ol class="flow">{flow}</ol>{after}'
    article = article.replace('>Updated ', '>' + icon('date') + 'Updated ')
    article = article.replace('View source</a>', 'View source' + icon('arrow') + '</a>')
    ids = re.findall(r' id="([^"]+)"', article)
    missing = set(re.findall(r'href="#([^"]+)"', article)) - set(ids)
    if missing or len(ids) != len(set(ids)):
        raise ValueError(f"Duplicate section ID or missing targets: {missing}")

    shell = (ROOT / "assets/template.html").read_text(encoding="utf-8")
    shell = re.sub(r"@icon\(([\w-]+)\)", lambda m: icon(m[1]), shell)
    return (shell.replace("@title", title).replace("@description", escape(abstract))
            .replace("@nav", "\n      ".join(nav)).replace("@article", article.strip()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail on stale HTML")
    args = parser.parse_args()
    published = ROOT / "index.html"
    document = render()
    if args.check:
        if published.read_text(encoding="utf-8") != document:
            raise SystemExit("index.html is out of date. Run python3 build.py.")
    else:
        published.write_text(document, encoding="utf-8")
