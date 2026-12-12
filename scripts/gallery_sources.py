"""Parse rendered public galleries. Cookies and private AI Studio applications are never imported.

Pass a cache directory containing public.json (from import-gallery.html) or
claude.ai.dom (rendered Explore HTML). For anonymous live fetches install
Playwright and its Chromium browser. Verification and login pages are errors.
"""

import hashlib
import json
import re
from pathlib import Path
from urllib.parse import quote, urljoin, urlsplit

from bs4 import BeautifulSoup

CLAUDE = "https://claude.ai/explore"
GEMINI = "https://aistudio.google.com/apps?source=showcase"
BUNDLED = re.compile(r"https://aistudio\.google\.com/apps/bundled/([\w-]+)", re.ASCII)
ARTIFACT = re.compile(r"https://claude\.ai/artifact/([a-zA-Z0-9_-]+)")
GOOGLE_COVER = re.compile(
    r"https://www\.gstatic\.com/aistudio(?:-static)?/[A-Za-z0-9_./-]+\.(?:jpg|jpeg|png|webp)"
)
CLAUDE_COVER = re.compile(
    r"https://[0-9a-f-]{36}\.frame\.claudeusercontent\.com/_f/[A-Za-z0-9_-]+/_thumb\.img"
)


def _text(text):
    return " ".join(text.split())[:160]


def _cover(src, allow):
    clean = src.split("?", 1)[0].split("#", 1)[0]
    return clean if allow.fullmatch(clean) and ".." not in clean else None


def _render(platform):
    """Use a clean browser context. Stop at an authentication or verification screen."""
    try:
        from playwright.sync_api import sync_playwright
    except ImportError as exc:
        raise RuntimeError(
            "需要安装 playwright 和 Chromium 或导入公开页面快照"
        ) from exc
    is_google = platform == "Gemini"
    target = GEMINI if is_google else CLAUDE
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        try:
            page = browser.new_page()
            page.set_default_timeout(12000)
            page.goto(target, wait_until="domcontentloaded", timeout=45000)
            if urlsplit(page.url).hostname != urlsplit(target).hostname:
                raise RuntimeError(f"{platform} 需要登录，保留上一次结果")
            if is_google:
                page.get_by_role("button", name="All apps", exact=True).click()
                selector = 'a[href*="/apps/bundled/"]'
            else:
                selector = 'a[href^="/artifact/"]'
            page.locator(selector).first.wait_for(state="attached")
            count = 0
            for _ in range(20):
                page.mouse.wheel(0, 3500)
                page.wait_for_timeout(1000)
                if urlsplit(page.url).path != urlsplit(target).path:
                    raise RuntimeError(f"{platform} 离开公开画廊，可能需要验证")
                current = page.locator(selector).count()
                if count == current:
                    break
                count = current
            return page.content()
        finally:
            browser.close()


def _capture(directory):
    for name in ("public.json", "gem.json"):
        file = Path(directory) / name
        if file.is_file():
            return json.loads(file.read_text(encoding="utf-8"))
    raise FileNotFoundError("请用 scripts/import-gallery.html 导出 public.json")


def _classify(title, starter=False):
    """Local discovery labels, distinct from the provider's taxonomy."""
    if starter:
        return "开发示例", "快速入门"
    for pattern, category, label in [
        ("website|landing page|portfolio|blog|storefront", "网站", "网页设计"),
        (
            "lyria|promptdj|radio|acoustics|audio|voice|dictation|transcription",
            "音乐",
            "音乐与声音",
        ),
        (
            "chess|arcade|game|racer|puzzle|runner|slingshot|nonogram|slalom|sky metropolis|hop$|rally|race|tennis|quest|snake|claw |ski sim|stretchy cat|dino jump|word wheel|hole in one|geoseeker",
            "游戏",
            "互动游戏",
        ),
        ("video|bananimate|transition studio|zoetrope", "影像", "视频创作"),
        (
            "map|travel|spatial|location|store locator|tour|weather|canyon|routing|route optimizer|geolog|eclipse",
            "工具",
            "空间探索",
        ),
        (
            "saas|workspace|template",
            "设计",
            "应用模板",
        ),
        (
            "dashboard|finance|analytics|report|research|csv|sheet|data ",
            "工具",
            "数据分析",
        ),
        (
            "3d|voxel|shader|terrarium|island|garden|room|black hole|event horizon|city|museum",
            "设计",
            "沉浸空间",
        ),
        (
            "ink|image|paint|wallpaper|photo|sketch|art |sticker|moodboard|mockup|selfie|poster|drawing|vision|pixel|card|collage|graphic|banana",
            "设计",
            "视觉创作",
        ),
    ]:
        if re.search(pattern, title, re.I):
            return category, label
    return "应用", "互动体验"


def _record(platform, title, url, cover=None, credit=None, indirect=False):
    is_google = platform == "Gemini"
    key = ("gm-" if is_google else "cl-") + hashlib.sha256(url.encode()).hexdigest()[
        :16
    ]
    starter = is_google and re.search(r"/(?:genai_|.*example$|openai_sdk_)", url)
    category, label = _classify(title, starter)
    row = dict(
        id=key,
        title=title,
        url=url,
        platform=platform,
        category=category,
        tags=label,
        source="Google AI Studio Gallery" if is_google else "Claude Explore",
    )
    if cover:
        row["cover"] = cover
    if credit:
        row["credit"] = credit
    if indirect:
        row["indirect"] = True
        row["note"] = (
            "此项在 Claude Explore 的轮播或示例区展示，页面未提供独立链接。请在官网按标题查找。"
        )
    return row


def _google_links(html):
    for a in BeautifulSoup(html, "html.parser").select("a[href]"):
        url = urljoin(GEMINI, a["href"]).split("?")[0]
        if BUNDLED.fullmatch(url):
            img = a.select_one("img[src]")
            title = re.split(r"\bRemix\b", a.get_text(" ", strip=True), maxsplit=1)[0]
            yield url, [title, img["src"] if img else ""]


def gemini(cache=None):
    """Read only Google's public bundled app links from an All apps selection."""
    pairs = (
        _capture(cache).items()
        if cache is not None
        else _google_links(_render("Gemini"))
    )
    rows = {}
    for link, value in pairs:
        url = link.split("?")[0].split("#")[0]
        if not BUNDLED.fullmatch(url):
            continue
        title, src = (value, "") if isinstance(value, str) else value
        title = _text(title)
        if not title:
            continue
        rows[url] = _record("Gemini", title, url, _cover(src, GOOGLE_COVER))
    if not rows:
        raise ValueError("未找到公开 Google AI Studio bundled 应用，保留已有目录")
    return list(rows.values())


def _author(node):
    author = node.select_one('a[href^="/u/"]')
    if author and re.fullmatch(r"/u/[A-Za-z0-9_.-]+", author["href"]):
        return "@" + author["href"][3:]


def _claude_dom(html):
    doc = BeautifulSoup(html, "html.parser")
    images = {}
    for img in doc.select("img[src]"):
        src = _cover(img["src"], CLAUDE_COVER)
        if src:
            images[urlsplit(src).hostname.split(".")[0]] = src

    rows = {}
    for a in doc.select("a[href]"):
        url = urljoin(CLAUDE, a["href"]).split("?")[0].split("#")[0]
        if not ARTIFACT.fullmatch(url) or url in rows:
            continue
        tile = a.find_parent(attrs={"data-tile": True}) or a
        title = _text(a.get("aria-label") or a.get_text(" ", strip=True)).removeprefix(
            "Open: "
        )
        if not title or title == "Open":
            continue
        feature = tile.find_parent("section", class_="picks-feature")
        author = _author(feature or tile)
        cover = images.get(tile.get("data-tile"))
        if feature and not cover and (img := feature.select_one("img[src]")):
            cover = _cover(img["src"], CLAUDE_COVER)
        rows[url] = _record("Claude", title, url, cover, author)
    if not rows:
        raise ValueError("Claude 页面没有公开作品链接，可能处于验证页")

    # Some picks only have a labelled button or a carousel title. Never infer
    # artifact addresses from media identifiers. Keep an explicit gallery link.
    titles = {r["title"]: r for r in rows.values()}

    def add_pick(title, cover, author=None):
        if not title:
            return
        if title in titles:
            if author:
                titles[title].setdefault("credit", author)
            return
        entry = CLAUDE + "#:~:text=" + quote(title, safe="")
        rows[entry] = _record("Claude", title, entry, cover, author, indirect=True)
        titles[title] = rows[entry]

    for section in doc.select("section:has(.picks-stage)"):
        cards = section.select(".picks-titled")
        posters = section.select(".picks-stage img[src]")
        for n, card in enumerate(cards):
            heading = card.select_one("h2")
            if heading:
                src = posters[n]["src"] if len(cards) == len(posters) else ""
                add_pick(_text(heading.text), _cover(src, CLAUDE_COVER), _author(card))
    for btn in doc.select("button[aria-label]:has(img[src])"):
        if len(btn.select("img")) != 1 or btn.get_text(strip=True):
            continue
        src = _cover(btn.img["src"], CLAUDE_COVER)
        if src:
            add_pick(_text(btn["aria-label"]), src)
    return list(rows.values())


def claude(cache=None):
    """Read the Explore DOM. Account libraries and private workspaces are out of scope."""
    if cache is None:
        return _claude_dom(_render("Claude"))
    path = Path(cache)
    for name in ("claude.ai.dom", "claudeall.dom"):
        if (path / name).is_file():
            return _claude_dom((path / name).read_text(encoding="utf-8"))
    rows = []
    for link, value in _capture(cache).items():
        if ARTIFACT.fullmatch(link) and isinstance(value, list):
            title, src = value
            if _text(title):
                rows.append(
                    _record("Claude", _text(title), link, _cover(src, CLAUDE_COVER))
                )
    if not rows:
        raise ValueError("需要 Claude Explore 的已渲染公开页面或公开链接")
    return rows
