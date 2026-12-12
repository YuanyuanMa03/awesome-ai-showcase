"""Grok's two public bot overviews can fail independently."""

from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase

from scripts.public_sources import GR_TYPES, grok


class GrokPartialTest(TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.cache = Path(folder.name)
        tile = '<button data-track="explore.tile.video" aria-label="Video"></button>'
        for name in ["grok.com.html", *("grok-" + key for key in GR_TYPES)]:
            (self.cache / name).write_text(tile)
        (self.cache / "grok-plugins").write_text(
            '<main><li><span class="text-primary block font-medium">Docs</span></li></main>'
        )
        self.market = self.cache / "marketplace"
        self.bots = self.cache / "grok-bots"
        self.overview = (
            '<li><a href="/marketplace/bots/one">One</a><span>Alex</span></li>'
            '<a href="/marketplace/design">Design</a>'
        )
        (self.cache / "bot-design").write_text(
            '<li><a href="/marketplace/bots/two">Two</a><span>Kim</span></li>'
        )

    def test_empty_explore_overview(self):
        self.bots.write_text("<main>Sign in</main>")
        self.market.write_text(self.overview)
        with self.assertLogs(level="WARNING") as logs:
            cards = grok(self.cache)
        self.assertIn("/explore/bots", " ".join(logs.output))
        self.assertEqual(len(cards), 4)
        self.assertEqual(cards[-2]["credit"], "Alex")
        self.assertEqual(cards[-1]["tags"], "设计")

    def test_missing_marketplace(self):
        self.bots.write_text(self.overview)
        with (self.cache / "bot-design").open("a") as page:
            page.write('<a href="/marketplace/recruiting-people">Recruiting</a>')
        (self.cache / "bot-recruiting-people").write_text(
            '<a href="/marketplace/bots/three">Three</a>'
        )
        with self.assertLogs(level="WARNING") as logs:
            cards = grok(self.cache)
        self.assertIn("/marketplace", " ".join(logs.output))
        self.assertEqual(len(cards), 5)
        self.assertEqual(cards[-1]["tags"], "招聘")

    def test_no_valid_bot_sections(self):
        self.market.write_text("<main>Verify your identity</main>")
        self.bots.write_text('<a href="/marketplace/bots/one">One</a>')
        with self.assertLogs(level="WARNING") as logs:
            cards = grok(self.cache)
        self.assertIn("categories", " ".join(logs.output))
        self.assertEqual([x["category"] for x in cards], ["模板", "插件"])
