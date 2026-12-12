import json
import unittest
from pathlib import Path

from markdown_catalog import render


class ListsTest(unittest.TestCase):
    def test_one_line_for_each_work(self):
        root = Path(__file__).resolve().parents[1]
        works = json.loads((root / "works.json").read_text(encoding="utf-8"))
        prompts = json.loads((root / "prompts.json").read_text(encoding="utf-8"))
        for platform in {w["platform"] for w in works}:
            rows = [w for w in works if w["platform"] == platform]
            text = (root / "catalog" / (platform.lower() + ".md")).read_text(
                encoding="utf-8"
            )
            self.assertEqual(text.count("\n- ["), len(rows))
            self.assertEqual(
                text.count("**Collection / 分类**"),
                sum(bool(w.get("indirect")) for w in rows),
            )
            for work in rows:
                if work["id"] in prompts:
                    self.assertIn("?prompts=1#" + work["id"] + ")", text)

    def test_untrusted_title_and_parentheses(self):
        item = {
            "platform": "Claude",
            "category": "应用",
            "id": "demo",
            "url": "https://claude.ai/artifact/a(b)",
            "title": "Demo](https://example.org)\n<img src=x>",
        }
        listing = render("Claude", [item], {})
        self.assertNotIn("<img", listing)
        self.assertNotIn("Demo](https://example.org)", listing)
        self.assertIn("https://claude.ai/artifact/a%28b%29", listing)
