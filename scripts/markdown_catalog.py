"""Render the same validated public links as four browsable GitHub lists."""

from collections import defaultdict
from html import escape
from re import sub
from urllib.parse import quote

SITE = "https://ai-creative-atlas.yym290552.workers.dev/"
CATEGORIES = {
    "应用": "Apps",
    "机器人": "Bots",
    "游戏": "Games",
    "模板": "Templates",
    "设计": "Design",
    "网站": "Websites",
    "工具": "Tools",
    "开发示例": "Code samples",
    "音乐": "Music",
    "影像": "Film",
    "创意项目": "Creative projects",
    "插件": "Plugins",
    "互动原型": "Prototypes",
}


def render(platform, works, prompts):
    """Render one platform. Keep external text inert inside GitHub Markdown."""
    groups = defaultdict(list)
    for work in works:
        if work["platform"] == platform:
            groups[work["category"]].append(work)
    total = sum(map(len, groups.values()))
    categories = sorted(groups, key=lambda name: CATEGORIES.get(name, name))
    lines = [
        f"# {platform}",
        "",
        f"[All platforms · 全部平台](../README.md)  /  [View {total} in the gallery · 画廊]({SITE}?platform={platform})",
        "",
        " · ".join(
            f"[{CATEGORIES.get(name, name)} {len(groups[name])}](#{CATEGORIES.get(name, name).lower().replace(' ', '-')})"
            for name in categories
        ),
        "",
        "A **Collection** link opens the platform section. Search for the title there. Some destinations require sign-in.",
        "",
        "标记「分类」的链接会打开所在栏目，进入后按名称查找。部分作品需要登录。",
    ]
    for name in categories:
        lines.extend(["", "## " + CATEGORIES.get(name, name), ""])
        for item in sorted(groups[name], key=lambda x: x["title"].casefold()):
            title = escape(" ".join(item["title"].split()))
            title = sub(r"([\\[\]*_`~])", r"\\\1", title)
            url = quote(item["url"], safe=":/?#@!$&'+,;=%-._~")
            line = f"- [{title}]({url})"
            if item.get("indirect"):
                line += " · **Collection / 分类**"
            if item["id"] in prompts:
                line += f" · [Prompt / 提示词]({SITE}?prompts=1#{item['id']})"
            lines.append(line)
    lines.extend(["", "[Sources and updates · 来源与更新](../docs/catalog.md)", ""])
    return "\n".join(lines)


def write_lists(root, platforms, works, prompts, *, check=False):
    if not check:
        (root / "catalog").mkdir(exist_ok=True)
    for platform in platforms:
        path = root / "catalog" / (platform.lower() + ".md")
        content = render(platform, works, prompts)
        if check:
            if not path.exists() or path.read_text(encoding="utf-8") != content:
                raise ValueError(
                    f"Out of date: {path.name}. Run python scripts/sync.py --render"
                )
        else:
            path.write_text(content, encoding="utf-8")
