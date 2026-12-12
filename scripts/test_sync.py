"""Offline checks for merging, stable URLs, and import boundaries."""

import json
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sync import CATALOG, assert_valid, load, merge
from gallery_sources import gemini, claude


class GalleryTests(unittest.TestCase):
    def test_public_only(self):
        with TemporaryDirectory() as d:
            shape = {
                "https://aistudio.google.com/apps/private": ["Private", ""],
                "https://aistudio.google.com/apps/bundled/demo?authuser=1": [
                    "Demo",
                    "https://tracking.invalid/demo.jpg",
                ],
                "https://aistudio.google.com/apps/bundled/demo": ["Demo", ""],
                "https://claude.ai/artifact/abc": ["Art", ""],
            }
            (Path(d) / "public.json").write_text(json.dumps(shape))
            self.assertEqual([x["title"] for x in gemini(d)], ["Demo"])
            self.assertEqual([x["title"] for x in claude(d)], ["Art"])
            (Path(d) / "claude.ai.dom").write_text("<title>Verification</title>")
            with self.assertRaises(ValueError):
                claude(d)
            row = gemini(d)[0]
            with self.assertRaises(ValueError):
                assert_valid(
                    [dict(row, url="https://aistudio.google.com/apps/private")]
                )
            with self.assertRaises(ValueError):
                assert_valid([dict(row, cover="https://tracker.invalid/example.jpg")])

    def test_replay_and_partial(self):
        old = load(CATALOG)
        self.assertEqual(merge(old, {}), old)
        original = {x["id"]: x for x in old}
        self.assertTrue(
            all(
                x["id"] in original
                for x in load(CATALOG.parent / "scripts/editorial.json")
            )
        )
        item = next(x for x in old if x["id"].startswith("gm-"))
        new = dict(
            item,
            id="gm-new-sample",
            url="https://aistudio.google.com/apps/bundled/new-sample",
        )
        merged = merge(old, {"Gemini": [item, new]})
        self.assertEqual(len(merged), len(old) + 1)
        self.assertTrue(set(original) <= set(x["id"] for x in merged))
        self.assertEqual(merged, merge(merged, {"Gemini": [item, new]}))


if __name__ == "__main__":
    unittest.main()
