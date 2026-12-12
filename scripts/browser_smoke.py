"""Test the staged gallery in a browser, including slow or unavailable image CDNs."""

import json
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parents[1] / "dist"
catalog = json.loads((SITE / "works.json").read_text(encoding="utf-8"))
prompts = json.loads((SITE / "prompts.json").read_text(encoding="utf-8"))


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(page, base):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    # Access only the local static build. Clear remote thumbnails to test the fallback.
    page.route("https://**/*", lambda route: route.abort())
    page.set_default_timeout(12000)
    page.goto(base)
    page.wait_for_selector("article")
    assert page.locator("article").count() == 24
    assert "Showcase" in page.locator("h1").inner_text()
    for width in (320, 360, 390, 420, 768, 1024, 1380):
        page.set_viewport_size({"width": width, "height": 850})
        page.wait_for_timeout(180)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (
            width
        )
    for platform in ("Claude", "ChatGPT", "Grok", "Gemini"):
        page.locator(f'[data-p="{platform}"]').click()
        page.check("#direct")
        expected = sum(
            w["platform"] == platform and not w.get("indirect") for w in catalog
        )
        assert page.locator("#summary").inner_text().startswith(f"{expected} ")
        page.uncheck("#direct")
    page.click("#all")
    page.locator("#more").click()
    assert page.locator("article").count() == 48
    page.evaluate(
        "() => {while(!document.querySelector('#more').hidden)document.querySelector('#more').click()}"
    )
    assert set(
        page.locator("article>a").evaluate_all("els => els.map(a=>a.hash.slice(1))")
    ) == {item["id"] for item in catalog}
    page.click("#ideas")
    assert page.locator("article").count() == len(prompts)
    page.click('[data-p="Gemini"]')
    page.fill("#q", "waveform")
    assert page.locator("article").count() == 1
    assert "q=waveform" in page.url and "platform=Gemini" in page.url
    page.click("#share")
    page.wait_for_selector("#notice:text-is('Link copied')")
    shared = page.evaluate("navigator.clipboard.readText()")
    assert shared == base + "?prompts=1&platform=Gemini&q=waveform&lang=en", shared
    page.goto(shared)
    page.click('a[href="#dj"]')
    page.wait_for_selector("#project[open]")
    page.click("#copy-prompt")
    page.wait_for_selector("#feedback:text-is('Prompt copied')")
    assert page.evaluate("navigator.clipboard.readText()") == prompts["dj"]["en"]
    page.click("#copy-link")
    page.wait_for_selector("#feedback:text-is('Link copied')")
    assert page.evaluate("navigator.clipboard.readText()") == base + "?lang=en#dj"
    page.click("#toggle")
    page.keyboard.press("Escape")
    page.click("#saved")
    assert page.locator("article").count() == 1
    assert page.locator("#share").is_hidden()
    page.click("#lang")
    page.wait_for_selector('html[lang="zh-CN"]')
    page.click("#random")
    page.wait_for_selector("#project[open]")
    assert page.locator("#title").inner_text() == "PromptDJ MIDI"
    assert page.locator(".prompt p").inner_text() == prompts["dj"]["zh"]
    page.click("#toggle")
    page.click("#close")
    assert page.locator("article").count() == 0
    page.click("#status button")
    page.click('[data-p="Claude"]')
    page.keyboard.press("ArrowRight")
    assert page.locator('[data-p="ChatGPT"]').get_attribute("aria-checked") == "true"
    page.click("#all")
    page.click('a[href="#wild"]')
    page.wait_for_selector("#project[open]")
    page.keyboard.press("ArrowRight")
    assert page.url.endswith("#dj")
    page.keyboard.press("ArrowLeft")
    assert page.url.endswith("#wild")
    page.keyboard.press("Escape")
    page.fill("#q", "noresult00001111")
    assert page.locator("#random").is_disabled()
    page.click("#status button")
    page.select_option("#kind", "机器人")
    assert "type=bots" in page.url
    page.emulate_media(reduced_motion="reduce")
    page.locator("canvas").first.wait_for(state="detached")
    page.goto(base + "?lang=en#gr-tile-photo-edit")
    page.wait_for_selector("#project[open]")
    assert "collection" in page.locator("#project .primary").inner_text()
    page.click("#close")
    page.click("#lang")
    page.wait_for_selector('html[lang="zh-CN"] article')
    assert "#" not in page.url
    assert not page.locator("#project").is_visible()
    assert not errors, errors
    print(
        f"Verified {len(catalog)} cards, {len(prompts)} prompts, bilingual sharing, filters, saved items and keyboard access."
    )


if __name__ == "__main__":
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(QuietHandler, directory=str(SITE))
    )
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(
                channel=os.environ.get("BROWSER_CHANNEL"),
                args=["--enable-unsafe-swiftshader"],
            )
            context = browser.new_context(
                locale="en-US",
                viewport={"width": 1380, "height": 960},
                permissions=["clipboard-read", "clipboard-write"],
            )
            check(
                context.new_page(), "http://127.0.0.1:" + str(server.server_port) + "/"
            )
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
