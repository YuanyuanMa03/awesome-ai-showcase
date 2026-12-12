"""Small offline checks for the gallery collectors, run from the repository root."""

from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase

from scripts.public_sources import GR_TYPES, OA, OA_TYPES, grok, openai


class CollectorTest(TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.cache = Path(folder.name)

    def put(self, name, body):
        (self.cache / name).write_text(body, encoding="utf-8")

    def test_showcase_union_and_invalid_source(self):
        # One card shared by multiple categories and one sitemap-only project.
        for category in OA_TYPES:
            self.put(
                "open-" + category,
                '<li data-showcase-card data-showcase-slug="sample">'
                '<a data-showcase-build-link href="/showcase/sample" aria-label="Example">'
                '<img src="/showcase/sample/cover.webp"/></a></li>',
            )
        self.put(
            "sitemap",
            f"<sitemapindex><sitemap><loc>{OA}/sitemap-0.xml</loc></sitemap></sitemapindex>",
        )
        self.put(
            "openmap",
            "<urlset>"
            + "".join(
                f"<url><loc>{OA}/showcase/{slug}/</loc></url>"
                for slug in ["sample", "apps", "all", "extra"]
            )
            + "</urlset>",
        )
        self.put(
            "extra-extra",
            '<main><h1>Extra</h1><img src="https://example.org/ads"></main>',
        )
        cards = openai(self.cache)
        self.assertEqual([c["id"] for c in cards], ["oa-sample", "oa-extra"])
        self.assertEqual(cards[0]["cover"], OA + "/showcase/sample/cover.webp")
        self.assertNotIn("cover", cards[1])
        self.put("open-api", "<h1>Verify your identity</h1>")
        with self.assertRaises(ValueError):
            openai(self.cache)

    def test_explore_tabs_and_nested_bot_categories(self):
        def tile(name):
            return f'<button data-track="explore.tile.{name}" aria-label="{name}"></button>'

        for section in GR_TYPES:
            self.put("grok-" + section, tile(section))
        self.put("grok.com.html", tile("apps") + tile("create-your-own-templates"))
        self.put(
            "grok-plugins",
            '<main><li><span class="text-primary block font-medium">Cloud Docs</span></li></main>',
        )
        bot = '<a href="/marketplace/bots/helper">Helper</a>'
        self.put("grok-bots", bot)
        self.put(
            "marketplace",
            bot
            + '<a href="/marketplace/design">Design</a><a href="/marketplace/plugins">External</a>',
        )
        self.put("bot-design", "<li><div>" + bot + "</div><span>Artist</span></li>")
        cards = grok(self.cache)
        self.assertEqual(len(cards), len(GR_TYPES) + 2)
        self.assertTrue(all(c.get("indirect") for c in cards[:-1]))
        self.assertEqual(cards[-1]["credit"], "Artist")
        self.assertTrue(cards[-2]["url"].endswith("#:~:text=Cloud%20Docs"))
        self.put("bot-design", "<h1>Sign in</h1>")
        with self.assertRaises(ValueError):
            grok(self.cache)
