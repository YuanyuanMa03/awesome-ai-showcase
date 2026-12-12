"""Each editorial illustration has an original bilingual writing prompt."""

import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class PromptTest(unittest.TestCase):
    def test_prompts_are_complete_and_distinct(self):
        catalog = json.loads((ROOT / "works.json").read_text(encoding="utf-8"))
        prompts = json.loads((ROOT / "prompts.json").read_text(encoding="utf-8"))
        ids = {w["id"] for w in catalog if w.get("illustration")}
        self.assertEqual(set(prompts), ids)
        for key in ("zh", "en", "note"):
            self.assertEqual(len({p[key].strip() for p in prompts.values()}), len(ids))
        for w in catalog:
            if w["id"] not in ids:
                continue
            item = prompts[w["id"]]
            self.assertRegex(item["zh"], r"[\u4e00-\u9fff]")
            self.assertNotRegex(item["en"], r"[\u4e00-\u9fff]")
            self.assertNotRegex(item.get("title", w["title"]), r"[\u4e00-\u9fff]")
            self.assertNotEqual(item["zh"], w.get("note"))
