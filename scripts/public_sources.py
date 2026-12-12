"""Collect public OpenAI and Grok gallery cards. Pass a Path to replay HTML offline."""

import json
import logging
import re
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urljoin, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

from bs4 import BeautifulSoup

OA = "https://developers.openai.com"
GR = "https://grok.com"
OA_TYPES = {
    "apps": "应用",
    "games": "游戏",
    "videos": "影像",
    "websites": "网站",
    "api": "开发示例",
}
OA_USES = {
    "interactive-experiences": "互动体验",
    "creative-tools": "创作工具",
    "education": "教育",
    "data-visualization": "数据可视化",
    "productivity": "效率",
    "voice": "语音",
    "image-generation": "图像生成",
    "agents": "智能体",
    "storefronts": "电商",
    "internal-tools": "内部工具",
    "landing-pages": "落地页",
    "webmcp": "WebMCP",
}
GR_TYPES = {
    "imagine": "图像与视频",
    "apps": "应用",
    "docs": "文档",
    "slides": "演示文稿",
    "sheets": "电子表格",
    "pdf": "PDF",
}
BOT_TAGS = {
    "engineering": "工程",
    "marketing": "营销",
    "design": "设计",
    "sales": "销售",
    "product": "产品",
    "operations": "运营",
    "recruiting-people": "招聘",
    "personal": "个人",
    "from-grok-bot-team": "官方团队",
}


def _read(url, cache, name):
    if cache is not None:
        return (Path(cache) / name).read_text(encoding="utf-8")
    req = Request(
        url,
        headers={
            "User-Agent": "CreativeAtlas/1.0 (+https://github.com/YuanyuanMa03/awesome-ai-showcase)"
        },
    )
    for attempt in range(3):
        try:
            with urlopen(req, timeout=25) as resp:
                if urlsplit(resp.url).netloc != urlsplit(url).netloc:
                    raise ValueError(f"Unexpected redirect: {url}")
                return resp.read().decode("utf-8")
        except (URLError, TimeoutError, ConnectionError) as exc:
            if attempt == 2 or isinstance(exc, HTTPError) and exc.code < 500:
                raise
            time.sleep(2**attempt)


def _pages(cache, jobs, *, optional=()):
    def fetch(job):
        key, url, name = job
        try:
            html = _read(url, cache, name)
        except OSError as exc:
            if key not in optional:
                raise
            logging.warning("Skipping %s (%s)", url, type(exc).__name__)
            return key, None
        return key, BeautifulSoup(html, "html.parser")

    # Preserve source ordering. Required pages and unexpected redirects still fail closed.
    with ThreadPoolExecutor(max_workers=3) as pool:
        yield from pool.map(fetch, jobs)


def _image(row, element, origin):
    img = element.select_one("img[src]")
    if img:
        url = urljoin(origin, img["src"])
        if urlsplit(url).scheme == "https" and urlsplit(url).netloc in {
            "developers.openai.com",
            "cdn.openai.com",
            "media.x.ai",
        }:
            row["cover"] = url


def _sitemap(cache):
    def urls(url, name):
        root = ElementTree.fromstring(_read(url, cache, name))
        return [node.text for node in root.findall("./*/{*}loc")]

    slugs = set()
    for index in urls(OA + "/sitemap-index.xml", "sitemap"):
        if not re.fullmatch(re.escape(OA) + r"/sitemap-\d+\.xml", index):
            continue
        number = index.rsplit("-", 1)[1].split(".")[0]
        for url in urls(index, "openmap" if number == "0" else f"openmap-{number}"):
            match = re.fullmatch(
                re.escape(OA) + r"/showcase/((?:prototypes/)?[a-z0-9-]+)/?", url
            )
            if match:
                slugs.add(match[1])
    if not slugs:
        raise ValueError("OpenAI sitemap has no showcase entries")
    return slugs.difference(OA_TYPES, {"all"})


def openai(cache=None):
    """Five gallery categories plus project pages only listed in the public sitemap."""
    result = {}
    jobs = [(key, OA + "/showcase/" + key, "open-" + key) for key in OA_TYPES]
    for section, page in _pages(cache, jobs):
        cards = page.select("[data-showcase-card][data-showcase-slug]")
        if not cards:
            raise ValueError(f"Missing OpenAI cards in {section}")
        for card in cards:
            slug = card["data-showcase-slug"]
            link = card.select_one("a[data-showcase-build-link][href]")
            if (
                not re.fullmatch("[a-z0-9-]+", slug)
                or not link
                or link["href"].rstrip("/") != "/showcase/" + slug
            ):
                raise ValueError(f"Invalid OpenAI entry {slug}")
            title = link["aria-label"].strip()
            uses = json.loads(card.get("data-showcase-use-cases", "[]"))
            tags = [OA_USES[x] for x in uses if x in OA_USES]
            stack = json.loads(card.get("data-showcase-tech-stack", "[]"))
            origin = (
                "社区" if card.get("data-showcase-source") == "community" else "官方"
            )
            row = dict(
                id="oa-" + slug,
                platform="ChatGPT",
                title=title,
                url=OA + link["href"],
                category=OA_TYPES[section],
                tags=tags[0] if tags else "作品展示",
                source="OpenAI Showcase · " + origin,
            )
            if stack:
                row["note"] = "项目使用了 " + "、".join(stack) + "。"
            _image(row, link, OA)
            result[slug] = row

    extra = sorted(_sitemap(cache).difference(result))
    jobs = [
        (slug, OA + "/showcase/" + slug + "/", "extra-" + slug.split("/")[-1])
        for slug in extra
    ]
    for slug, page in _pages(cache, jobs):
        if not page.main or not page.main.h1:
            raise ValueError(f"Missing OpenAI project page {slug}")
        prototype = slug.startswith("prototypes/")
        lines = list(page.main.stripped_strings)
        title = lines[0] if prototype else page.main.h1.get_text(strip=True)
        row = dict(
            id="oa-" + slug.replace("/", "-"),
            platform="ChatGPT",
            title=title,
            category="互动原型" if prototype else "创意项目",
            tags="站点地图",
            url=OA + "/showcase/" + slug + "/",
            source="OpenAI Showcase · 站点地图",
        )
        if len(lines) > 3 and lines[2] == "By":
            row["credit"] = lines[3]
        _image(row, page.main, OA)
        result[slug] = row
    return list(result.values())


def _tiles(page, section):
    address = GR + "/explore" + ("/" + section if section else "")
    label = GR_TYPES.get(section, "首页推荐")
    for card in page.select('button[data-track^="explore.tile."][aria-label]'):
        slug = card["data-track"].split(".")[-1]
        if slug == "create-your-own-templates":
            continue
        if not re.fullmatch("[a-z0-9-]+", slug):
            raise ValueError(f"Invalid Grok template slug {slug}")
        title = card["aria-label"].strip()
        row = dict(
            id="gr-tile-" + slug,
            title=title,
            platform="Grok",
            source="Grok Explore · " + label,
            category="模板",
            tags=label,
            indirect=True,
            url=address,
            note=f"此模板没有单独的公开地址。进入 Grok 的{label}页面后，选择「{title}」。",
        )
        _image(row, card, GR)
        yield row


def _bots(page, group=""):
    for link in page.select('a[href^="/marketplace/bots/"]'):
        slug = link["href"].split("/")[-1]
        if not re.fullmatch("[a-z0-9-]+", slug):
            raise ValueError(f"Invalid bot slug {slug}")
        words = list(link.stripped_strings)
        if not words:
            continue
        row = dict(
            id="gr-bot-" + slug,
            title=words[0],
            platform="Grok",
            category="机器人",
            tags=BOT_TAGS.get(group, "精选机器人"),
            url=GR + link["href"],
            source="Grok Bot Marketplace",
        )
        if len(words) >= 3 and words[1] == "by":
            row["credit"] = words[2]
        elif link.find_parent("li"):
            text = list(link.find_parent("li").stripped_strings)
            if len(text) > 1 and text[0] == words[0]:
                row["credit"] = text[1]
        yield row


def _bot_groups(page):
    for a in page.select('a[href^="/marketplace/"]'):
        match = re.fullmatch("/marketplace/([a-z0-9-]+)", a["href"])
        if match and match[1] not in {"plugins", "submit-a-plugin", "submit-a-bot"}:
            yield match[1]


def grok(cache=None):
    """Explore tabs, public Bot Marketplace categories and visible Explore connectors."""
    jobs = [
        (key, GR + "/explore/" + key, "grok-" + key)
        for key in [*GR_TYPES, "bots", "plugins"]
    ]
    jobs += [
        ("", GR + "/explore", "grok.com.html"),
        ("market", GR + "/marketplace", "marketplace"),
    ]
    overviews = {"bots": "/explore/bots", "market": "/marketplace"}
    pages = dict(_pages(cache, jobs, optional=overviews))
    result = {}
    for key in [*GR_TYPES, ""]:
        rows = list(_tiles(pages[key], key))
        if not rows:
            raise ValueError(f"No Grok templates in {key}")
        for row in rows:
            result.setdefault(row["id"], row)

    plugins = pages["plugins"].select("main li span.text-primary.block.font-medium")
    if not plugins:
        raise ValueError("Grok connectors missing")
    for plugin in plugins:
        title = plugin.get_text(strip=True)
        slug = re.sub("[^a-z0-9]+", "-", title.lower()).strip("-")
        key = "gr-plugin-" + slug
        result[key] = dict(
            id=key,
            title=title,
            platform="Grok",
            category="插件",
            tags="连接器",
            source="Grok Explore · Plugins",
            indirect=True,
            url=GR + "/explore/plugins#:~:text=" + quote(title, safe=""),
            note=f"在 Grok 的插件页找到「{title}」。连接服务可能需要登录。",
        )

    groups = set()
    featured = {}
    for key, path in overviews.items():
        page = pages[key]
        if page is None:
            continue
        rows = list(_bots(page))
        if not rows:
            logging.warning("Skipping Grok %s (no public bot cards)", path)
            continue
        for row in rows:
            featured.setdefault(row["id"], row)
        groups.update(_bot_groups(page))
    if not groups:
        # Bare overview cards would replace the richer category records during merge.
        logging.warning("Grok bot categories missing, retaining previous bots")
        return list(result.values())
    result.update(featured)

    def categories(names):
        jobs = [(g, GR + "/marketplace/" + g, "bot-" + g) for g in sorted(names)]
        return _pages(cache, jobs)

    sections = dict(categories(groups))
    # Explore omits some categories. Follow one level of public category navigation.
    linked = {g for page in sections.values() for g in _bot_groups(page)}
    if extra := (linked & BOT_TAGS.keys()) - groups:
        sections.update(categories(extra))
    for group in sorted(sections):
        rows = list(_bots(sections[group], group))
        if not rows:
            raise ValueError(f"No bots in {group}")
        for row in rows:
            result[row["id"]] = row
    return list(result.values())
