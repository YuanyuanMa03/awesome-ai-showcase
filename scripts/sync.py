"""Build the public index. A failure in one feed must never erase another feed."""

import argparse
import json
import re
import sys
from collections import Counter
from datetime import date
from itertools import zip_longest
from pathlib import Path
from urllib.parse import urlsplit

from gallery_sources import claude, gemini
from markdown_catalog import write_lists
from public_sources import grok, openai

BASE = Path(__file__).resolve().parents[1]
CATALOG = BASE / "works.json"
FEEDS = {"Claude": claude, "ChatGPT": openai, "Grok": grok, "Gemini": gemini}
TARGETS = {
    "Claude": {"claude.ai", "assets.claude.ai"},
    "ChatGPT": {"developers.openai.com"},
    "Grok": {
        "grok.com",
        "slate-shale-lion-flame.grok.me",
        "findkat.grok.me",
        "flyin-car.grok.me",
        "skee-flash.grok.me",
    },
    "Gemini": {"aistudio.google.com", "github.com", "magenta.withgoogle.com"},
}
# The original public URLs use these short identifiers. Retain bookmarks and editorial notes.
GOOGLE = {"dj": "promptdj-midi", "map": "maps_explorer", "video": "video_analyzer"}
PREFIXES = ("oa-", "cl-", "gm-", "gr-")
FIELDS = {
    "id",
    "title",
    "category",
    "tags",
    "source",
    "url",
    "platform",
    "cover",
    "credit",
    "note",
    "indirect",
    "illustration",
    "code",
    "reference",
    "seen",
    "origin",
}


def load(p):
    return json.loads(p.read_text(encoding="utf-8"))


def assert_valid(items):
    ids, urls = set(), set()
    for x in items:
        if x.keys() - FIELDS or any(
            not isinstance(x.get(k), str) or not x[k].strip()
            for k in ["id", "title", "category", "tags", "source", "url", "platform"]
        ):
            raise ValueError(f"Bad record {x.get('id')}")
        k = x["id"]
        if not re.fullmatch("[a-z][a-z0-9-]*", k) or k in ids:
            raise ValueError("Invalid or duplicate ID " + k)
        ids.add(k)
        for key in ("url", "code", "reference", "cover"):
            if key not in x:
                continue
            p = urlsplit(x[key])
            if (
                p.scheme != "https"
                or p.username
                or p.port
                or not p.hostname
                or "\\" in x[key]
            ):
                raise ValueError(f"Unsafe {key} in {k}")
            if key == "cover":
                if p.hostname not in {
                    "developers.openai.com",
                    "cdn.openai.com",
                    "media.x.ai",
                    "www.gstatic.com",
                } and not p.hostname.endswith(".frame.claudeusercontent.com"):
                    raise ValueError("Unapproved image host " + p.hostname)
            elif p.hostname not in TARGETS[x["platform"]]:
                raise ValueError("Unapproved destination " + p.hostname)
            if p.hostname == "aistudio.google.com" and not re.fullmatch(
                "/apps/bundled/[a-zA-Z0-9_-]+", p.path
            ):
                raise ValueError("Private app rejected")
        if not x.get("indirect"):
            url = x["url"].rstrip("/")
            if url in urls:
                raise ValueError("Duplicate destination " + url)
            urls.add(url)


def merge(previous, fresh):
    by_platform = {name: [] for name in FEEDS}
    picks = load(BASE / "scripts/editorial.json")
    indexed = {x["id"]: x for x in previous}
    # Update in place. Preserve old entries during sign-in redirects, changing highlights and partial renders.
    for name in FEEDS:
        old = {
            x.get("origin", x["id"]): x
            for x in previous
            if x["platform"] == name and x.get("origin", x["id"]).startswith(PREFIXES)
        }
        rows = fresh.get(name, [])
        combined = {}
        for row in rows:
            k = row["id"]
            combined[k] = {
                **row,
                "seen": old.get(k, {}).get("seen", date.today().isoformat()),
            }
        for k, x in old.items():
            combined.setdefault(k, x)
        by_platform[name] = list(combined.values())
    records = [r for group in by_platform.values() for r in group]
    by_url = {x["url"].rstrip("/"): x for x in records}
    front = []
    for item in picks:
        key = item["id"]
        url = (
            "https://aistudio.google.com/apps/bundled/" + GOOGLE[key]
            if key in GOOGLE
            else item["url"]
        )
        row = by_url.get(url.rstrip("/"))
        if row:
            by_platform[item["platform"]].remove(row)
            if key in GOOGLE:
                item["reference"] = item["url"]
            item = {
                **row,
                **item,
                "url": row["url"],
                "origin": row.get("origin", row["id"]),
                "source": row["source"],
            }
        item["illustration"] = True
        item["seen"] = indexed.get(key, {}).get("seen", date.today().isoformat())
        front.append(item)
    # Separate editorial entries across the gallery and interleave feeds.
    mixed = [
        w
        for group in zip_longest(
            *(by_platform[n] for n in ("ChatGPT", "Gemini", "Claude", "Grok"))
        )
        for w in group
        if w
    ]
    for i, item in enumerate(front):
        mixed.insert(i * 4, item)
    assert_valid(mixed)
    return mixed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--only", nargs="+", choices=FEEDS, default=list(FEEDS))
    parser.add_argument(
        "--cache",
        type=Path,
        help="Replay downloaded pages or an exported public.json directory",
    )
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true")
    mode.add_argument(
        "--render", action="store_true", help="Rebuild GitHub lists offline"
    )
    args = parser.parse_args()
    previous = load(CATALOG)
    prompts = load(BASE / "prompts.json")
    if args.check or args.render:
        assert_valid(previous)
        for item in previous:
            if (
                item.get("illustration")
                and not (BASE / "covers" / (item["id"] + ".webp")).is_file()
            ):
                raise ValueError(item["id"])
        write_lists(BASE, FEEDS, previous, prompts, check=args.check)
        print(len(previous), Counter(x["platform"] for x in previous))
        return
    fresh = {}
    for name in args.only:
        try:
            rows = FEEDS[name](args.cache)
            if not rows or any(row["platform"] != name for row in rows):
                raise ValueError("empty or wrong feed")
            assert_valid(rows)
            fresh[name] = rows
            print(
                name,
                "observed",
                len(rows),
                "direct",
                sum(not x.get("indirect") for x in rows),
                flush=True,
            )
        except Exception as err:
            print(
                name,
                "retaining snapshot:",
                type(err).__name__,
                str(err).splitlines()[0][:140],
                file=sys.stderr,
            )
    if not fresh:
        raise SystemExit("No successful imports")
    result = merge(previous, fresh)
    write_lists(BASE, FEEDS, result, prompts)
    temp = CATALOG.with_suffix(".tmp")
    temp.write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    temp.replace(CATALOG)
    print("Stored", len(result), Counter(w["platform"] for w in result))


if __name__ == "__main__":
    main()
