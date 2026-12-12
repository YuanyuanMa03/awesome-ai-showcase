const $ = (s) => document.querySelector(s);
const paths = {
  compass:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-2.2 5.8L8 16l2.2-5.8Z",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6",
  shuffle:
    "M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3",
  filter:
    "M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  down: "M5 9l7 7 7-7",
  close: "M6 6l12 12M6 18 18 6",
  save: "M5 5q0-2 2-2h10q2 0 2 2v16l-7-5-7 5Z",
  arrow: "M5 19 19 5M6 5h13v13",
  grid: "M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
};
const icon = (k) =>
  '<i aria-hidden="true"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg></i>';
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
const platforms = {
  Claude: "https://claude.ai/explore",
  ChatGPT: "https://developers.openai.com/showcase",
  Grok: "https://grok.com/explore",
  Gemini: "https://aistudio.google.com/apps?source=showcase",
};
const brands = {
  Claude: "claude-color",
  ChatGPT: "openai",
  Grok: "grok",
  Gemini: "gemini-color",
};
const logo = (p) => '<img alt="" src="icons/' + brands[p] + '.svg">';
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const meta = (w) =>
  '<div class="meta"><span class="source">' +
  logo(w.platform) +
  w.platform +
  '</span><span class="dot"></span>' +
  esc(w.category) +
  '<span class="dot"></span>' +
  esc(w.tags) +
  "</div>";
let works = [],
  visible = [],
  platform = "",
  favorites = false,
  marks = new Set(),
  timer;
const modal = $("dialog"),
  query = $("#q"),
  kind = $("#kind"),
  storage = "creative-atlas:saved";
try {
  marks = new Set(JSON.parse(localStorage.getItem(storage) || "[]"));
} catch {}
function toast(message) {
  clearTimeout(timer);
  $("#notice").textContent = message;
  timer = setTimeout(() => ($("#notice").textContent = ""), 2000);
}
const batchSize = 24;
const direct = $("#direct");
const more = $("#more");
let shown = 0;
const palettes = [
  ["#f5d8bb", "#83303c"],
  ["#cee8fc", "#264599"],
  ["#dddcfe", "#492f96"],
  ["#f9d7da", "#85264e"],
  ["#d8eeda", "#10564c"],
  ["#faf0c8", "#8d4426"],
];
function poster(w, full = false) {
  const hash = Array.from(w.id).reduce(
    (n, c) => (n * 31 + c.charCodeAt(0)) >>> 0,
    0,
  );
  const [bg, ink] = palettes[hash % palettes.length];
  const src = w.illustration ? "covers/" + w.id + ".webp" : w.cover;
  const letters = w.title
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();
  const face =
    w.category === "机器人"
      ? '<div class="bot" aria-hidden="true"><span></span></div>'
      : "<strong>" + esc(letters) + "</strong>";
  const fallback =
    '<div class="type-art" style="--bg:' +
    bg +
    ";--ink:" +
    ink +
    '">' +
    face +
    "<span>" +
    esc(w.title) +
    "</span></div>";
  const img = src
    ? "<img " +
      (full ? "" : 'loading="lazy" ') +
      'decoding="async" referrerpolicy="no-referrer" src="' +
      esc(src) +
      '" alt="">'
    : "";
  return (
    '<div class="poster">' +
    fallback +
    img +
    (w.indirect ? '<span class="indirect">平台内查找</span>' : "") +
    "</div>"
  );
}
// Only the loaded image covers the typographic fallback. Slow or unavailable CDNs never leave broken cards.
document.addEventListener(
  "error",
  (e) => {
    const img = e.target;
    if (img instanceof HTMLImageElement && img.closest(".poster")) img.remove();
  },
  true,
);
function card(w) {
  return (
    '<article><a href="#' +
    w.id +
    '">' +
    poster(w) +
    '<div class="title"><h3>' +
    esc(w.title) +
    "</h3>" +
    icon("arrow") +
    "</div>" +
    meta(w) +
    '</a><button class="save" data-save="' +
    w.id +
    '" aria-label="收藏 ' +
    esc(w.title) +
    '" aria-pressed="' +
    marks.has(w.id) +
    '">' +
    icon("save") +
    "</button></article>"
  );
}
function appendBatch(count = batchSize) {
  const rows = visible.slice(shown, shown + count);
  $("#grid").insertAdjacentHTML("beforeend", rows.map(card).join(""));
  shown += rows.length;
  more.hidden = shown >= visible.length;
  more.querySelector("span").textContent =
    "加载更多 · " + shown + " / " + visible.length;
}
more.onclick = () => appendBatch();
function selectRadio(button, selected) {
  button.setAttribute("aria-checked", String(selected));
  button.tabIndex = selected ? 0 : -1;
}
document.querySelectorAll('[role="radiogroup"]').forEach((group) => {
  group.onkeydown = (event) => {
    const buttons = [...group.querySelectorAll('[role="radio"]')];
    const index = buttons.indexOf(event.target);
    if (index === -1) return;
    const next = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      Home: 0,
      End: buttons.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const button = buttons[(next + buttons.length) % buttons.length];
    button.focus();
    button.click();
  };
});
function render(keepPage = false) {
  const limit = keepPage === true ? Math.max(batchSize, shown) : batchSize;
  for (const item of document.querySelectorAll(".views button")) {
    const selected = (item.id === "saved") === favorites;
    selectRadio(item, selected);
  }
  $("h1").textContent = favorites ? "我的收藏" : "AI 创意作品库";
  const terms = query.value.trim().toLowerCase().split(/\s+/);
  const candidates = works.filter((w) => {
    const text = [
      w.title,
      w.credit,
      w.platform,
      w.category,
      w.tags,
      w.note,
      w.source,
      w.platform === "ChatGPT" ? "OpenAI" : "",
      w.url,
    ]
      .join(" ")
      .toLowerCase();
    return (
      (!favorites || marks.has(w.id)) &&
      (!direct.checked || !w.indirect) &&
      (!kind.value || kind.value === w.category) &&
      terms.every((t) => text.includes(t))
    );
  });
  visible = candidates.filter((w) => !platform || w.platform === platform);
  const directCount = visible.filter((w) => !w.indirect).length;
  const label = favorites
    ? "收藏"
    : platform || kind.value || query.value || direct.checked
      ? "找到"
      : "收录";
  $("#summary").textContent =
    label +
    " " +
    visible.length +
    " 项" +
    (visible.length > directCount
      ? " · " +
        directCount +
        " 项可直达，" +
        (visible.length - directCount) +
        " 项需在平台内查找"
      : "");
  $("#random").disabled = !visible.length;
  document.querySelectorAll(".choice").forEach((b) => {
    const name = b.dataset.p;
    selectRadio(b, name === platform);
    b.querySelector(".count").textContent = name
      ? candidates.filter((w) => w.platform === name).length
      : candidates.length;
  });
  $("#grid").replaceChildren();
  shown = 0;
  appendBatch(limit);
  $("#status").innerHTML = visible.length
    ? ""
    : (favorites && !marks.size ? "还没有收藏作品" : "没有匹配的作品") +
      "<button>查看全部作品</button>";
}
function reset(saved) {
  favorites = saved;
  direct.checked = false;
  query.value = kind.value = platform = "";
  render();
}
function mark(id) {
  if (marks.has(id)) marks.delete(id);
  else marks.add(id);
  try {
    localStorage.setItem(storage, JSON.stringify([...marks]));
  } catch {
    toast("浏览器存储不可用，仅本次有效");
  }
  const b = document.querySelector('[data-save="' + id + '"]');
  if (favorites) render(true);
  else if (b) b.setAttribute("aria-pressed", marks.has(id));
  if (modal.open)
    $("#toggle").textContent = marks.has(id) ? "取消收藏" : "加入收藏";
}
function detail() {
  const w = works.find((item) => item.id === location.hash.slice(1));
  if (!w) {
    modal.close();
    return;
  }
  const link = (url, name, cls = "") =>
    '<a class="' +
    cls +
    '" href="' +
    esc(url) +
    '" target="_blank" rel="noopener noreferrer">' +
    esc(name) +
    " ↗</a>";
  $("#detail").innerHTML =
    poster(w, true) +
    '<div class="info">' +
    meta(w) +
    '<h2 id="title">' +
    esc(w.title) +
    "</h2><small>" +
    esc(
      [
        w.credit,
        w.source,
        w.illustration ? "原创示意插画" : w.cover ? "平台预览" : "站内题图",
      ]
        .filter(Boolean)
        .join(" · "),
    ) +
    "</small><p>" +
    esc(
      w.note ||
        (w.platform === "Gemini"
          ? "在 Google AI Studio 中打开应用预览，部分功能需要登录 Google 账号。"
          : w.category === "机器人"
            ? "在 Grok 的机器人详情页查看功能说明、作者和使用方式。"
            : "进入原作页面，查看完整的作品介绍与演示。"),
    ) +
    '</p><div class="actions">' +
    link(
      w.url,
      w.indirect
        ? "打开所在分类"
        : w.source.includes("源码")
          ? "查看源码"
          : w.platform === "Gemini"
            ? "打开应用"
            : "打开原作",
      "primary",
    ) +
    (w.code ? link(w.code, "社区源码") : "") +
    (w.reference
      ? link(w.reference, w.id === "dj" ? "项目介绍" : "示例源码")
      : "") +
    (!w.indirect ? link(platforms[w.platform], "平台入口") : "") +
    '<button id="toggle">' +
    (marks.has(w.id) ? "取消收藏" : "加入收藏") +
    "</button></div></div>";
  $("#toggle").onclick = () => mark(w.id);
  modal.showModal();
  modal.scrollTop = 0;
}
function closeDetail() {
  modal.close();
  history.replaceState(null, "", location.pathname + location.search);
}
$("#close").onclick = closeDetail;
modal.oncancel = (e) => {
  e.preventDefault();
  closeDetail();
};
modal.onclick = (e) => {
  if (e.target === modal) closeDetail();
};
window.onhashchange = detail;
window.onkeydown = (e) => {
  if (
    e.key === "/" &&
    !modal.open &&
    e.target !== query &&
    !e.metaKey &&
    !e.ctrlKey
  ) {
    e.preventDefault();
    query.focus();
  }
};
$("#all").onclick = $("#status").onclick = () => reset(false);
$("#saved").onclick = () => reset(true);
$("#tabs").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) {
    platform = b.dataset.p;
    render();
  }
};
$("#grid").onclick = (e) => {
  const b = e.target.closest("[data-save]");
  if (b) mark(b.dataset.save);
};
$("#random").onclick = () =>
  (location.hash = visible[Math.floor(Math.random() * visible.length)].id);
query.oninput = kind.onchange = render;
direct.onchange = render;
function valid(data) {
  const https = (u) => typeof u === "string" && u.startsWith("https://");
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    new Set(data.map((x) => x.id)).size === data.length &&
    data.every(
      (w) =>
        /^[a-z][a-z0-9-]*$/.test(w.id) &&
        Object.hasOwn(brands, w.platform) &&
        https(w.url) &&
        ["cover", "reference", "code"].every((k) => !w[k] || https(w[k])) &&
        ["title", "source", "category", "tags"].every(
          (k) => typeof w[k] === "string" && w[k].length,
        ),
    )
  );
}
async function catalog(url) {
  const res = await fetch(url, {
    credentials: "omit",
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw Error("Source unavailable");
  const data = await res.json();
  if (!valid(data)) throw Error("Invalid catalog");
  return data;
}
function install(data) {
  works = data;
  if (!$("#tabs button"))
    $("#tabs").insertAdjacentHTML(
      "beforeend",
      ["", ...Object.keys(brands)]
        .map(
          (p) =>
            '<button class="choice" role="radio" data-p="' +
            p +
            '">' +
            (p ? logo(p) + p : icon("grid") + "全部") +
            '<span class="count"></span></button>',
        )
        .join(""),
    );
  const previous = kind.value;
  kind.length = 1;
  for (const c of new Set(works.map((w) => w.category)))
    kind.add(new Option(c, c));
  kind.value = previous;
  render(true);
  detail();
}
async function start() {
  // Self-hosted copies use their own local index. The two public mirrors also follow the repository feed.
  const production = [
    "yuanyuanma03.github.io",
    "ai-creative-atlas.yym290552.workers.dev",
  ].includes(location.hostname);
  const latest = production
    ? catalog(
        "https://raw.githubusercontent.com/YuanyuanMa03/ai-creative-atlas/main/works.json",
      ).catch(() => null)
    : null;
  const local = await catalog("works.json").catch(() => null);
  if (local) install(local);
  const updated = await latest;
  if (
    updated &&
    (!local ||
      (updated.length >= local.length &&
        JSON.stringify(updated) !== JSON.stringify(local)))
  )
    install(updated);
  else if (!local) throw Error("Could not load catalog");
}
start().catch((err) => {
  console.error(err);
  $("#status").textContent = "作品库加载失败，请刷新重试。";
});
