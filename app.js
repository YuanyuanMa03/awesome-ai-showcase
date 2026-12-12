const $ = (s) => document.querySelector(s);
const paths = {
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
  Gemini: "https://aistudio.google.com/apps",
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
function render() {
  $("#all").classList.toggle("on", !favorites);
  $("#saved").classList.toggle("on", favorites);
  $("h1").textContent = favorites ? "我的收藏" : "AI 创意作品库";
  const terms = query.value.trim().toLowerCase().split(/\s+/);
  visible = works.filter((w) => {
    const text = [
      w.title,
      w.credit,
      w.platform,
      w.category,
      w.tags,
      w.note,
      w.source,
      w.platform === "ChatGPT" ? "OpenAI" : "",
    ]
      .join(" ")
      .toLowerCase();
    return (
      (!favorites || marks.has(w.id)) &&
      (!platform || platform === w.platform) &&
      (!kind.value || kind.value === w.category) &&
      terms.every((t) => text.includes(t))
    );
  });
  $("#summary").textContent = favorites
    ? "保存在此浏览器中的作品 · " + visible.length + " 件"
    : platform || kind.value || query.value
      ? "找到 " + visible.length + " 件作品"
      : "Claude、ChatGPT、Grok 与 Gemini 精选 · " + works.length + " 件";
  $("#random").disabled = !visible.length;
  document.querySelectorAll(".choice").forEach((b) => {
    b.classList.toggle("active", b.dataset.p === platform);
    b.setAttribute("aria-pressed", b.dataset.p === platform);
  });
  $("#grid").innerHTML = visible
    .map(
      (w) =>
        '<article><a href="#' +
        w.id +
        '"><div class="poster"><img loading="lazy" src="covers/' +
        w.id +
        '.webp" alt=""></div><div class="title"><h3>' +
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
        "</button></article>",
    )
    .join("");
  $("#status").innerHTML = visible.length
    ? ""
    : (favorites && !marks.size ? "还没有收藏作品" : "没有匹配的作品") +
      "<button>查看全部作品</button>";
}
function reset(saved) {
  favorites = saved;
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
  if (favorites) render();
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
    '<img class="hero" src="covers/' +
    w.id +
    '.webp" alt="原创导览插画"><div class="info">' +
    meta(w) +
    '<h2 id="title">' +
    esc(w.title) +
    "</h2><small>" +
    esc([w.credit, w.source, "封面为示意插画"].filter(Boolean).join(" · ")) +
    "</small><p>" +
    esc(w.note) +
    '</p><div class="actions">' +
    link(
      w.url,
      w.source.includes("源码")
        ? "查看源码"
        : w.id === "dj"
          ? "项目介绍"
          : "打开原作",
      "primary",
    ) +
    (w.code ? link(w.code, "社区源码") : "") +
    link(platforms[w.platform], "平台入口") +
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
fetch("works.json")
  .then((res) => res.json())
  .then((data) => {
    if (
      !data.every(
        (w) =>
          /^[a-z][a-z0-9-]*$/.test(w.id) &&
          Object.hasOwn(brands, w.platform) &&
          /^https:\/\//.test(w.url) &&
          (!w.code || /^https:\/\//.test(w.code)),
      )
    )
      throw Error("Invalid catalog");
    works = data;
    $("#tabs").innerHTML = ["", ...Object.keys(brands)]
      .map(
        (p) =>
          '<button class="choice" data-p="' +
          p +
          '">' +
          (p ? logo(p) + p : icon("grid") + "全部") +
          "</button>",
      )
      .join("");
    for (const c of new Set(works.map((w) => w.category)))
      kind.add(new Option(c, c));
    render();
    detail();
  })
  .catch((err) => {
    console.error(err);
    $("#status").textContent = "作品库加载失败，请刷新重试。";
    $("#status").onclick = null;
  });
