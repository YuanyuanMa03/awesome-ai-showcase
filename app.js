const $ = (s) => document.querySelector(s);
const paths = {
  spark: "M10 3Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 3ZM19 2v6M16 5h6",
  share:
    "M9 14l6-6M12 5l1-1a5 5 0 0 1 7 7l-3 3a5 5 0 0 1-7 0M12 19l-1 1a5 5 0 0 1-7-7l3-3a5 5 0 0 1 7 0",
  copy: "M8 8h13v13H8ZM4 15H3V3h12v1",
  next: "M5 12h14m-6-6 6 6-6 6",
  prev: "M19 12H5m6-6-6 6 6 6",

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
  esc(labelFor(w.category)) +
  '<span class="dot"></span>' +
  esc(labelFor(w.tags)) +
  "</div>";
let prompts = Object.create(null);
const ideaFor = (w) => prompts[w.id];
const titleFor = (w) => (!chinese && ideaFor(w)?.title) || w.title;
let works = [],
  visible = [],
  platform = Object.hasOwn(brands, initial.get("platform"))
    ? initial.get("platform")
    : "",
  view =
    initial.get("prompts") === "1"
      ? "ideas"
      : initial.get("view") === "saved"
        ? "saved"
        : "all",
  marks = new Set(),
  timer;
const modal = $("#project"),
  query = $("#q"),
  kind = $("#kind"),
  storage = "creative-atlas:saved";
try {
  marks = new Set(JSON.parse(localStorage.getItem(storage) || "[]"));
} catch {}
function toast(message) {
  clearTimeout(timer);
  const host = modal.open ? $("#feedback") : $("#notice");
  $("#feedback").textContent = $("#notice").textContent = "";
  host.textContent = message;
  timer = setTimeout(() => (host.textContent = ""), 1900);
}
async function copy(value, message) {
  try {
    await navigator.clipboard.writeText(value);
    toast(message);
  } catch {
    $("#manual").value = value;
    $("#copybox").showModal();
    $("#manual").select();
  }
}
function changeURL() {
  const u = new URL(location.href);
  u.search = "";
  const params = u.searchParams;
  if (initial.has("lang")) params.set("lang", t("zh", "en"));
  if (view === "ideas") params.set("prompts", "1");
  if (view === "saved") params.set("view", "saved");
  if (platform) params.set("platform", platform);
  if (kind.value) params.set("type", typeKey(kind.value));
  if (direct.checked) params.set("direct", "1");
  if (query.value.trim()) params.set("q", query.value.trim());
  if (u.href !== location.href) history.replaceState(null, "", u);
  // The language switch is on the gallery behind the dialog. A deep link
  // must not reopen a project that the visitor has already dismissed.
  u.hash = "";
  u.searchParams.set("lang", t("en", "zh"));
  $("#lang").href = u.href;
  $(".logo").href = initial.has("lang") ? "?lang=" + t("zh", "en") : "./";
}
// Keep forks independent. Official mirrors share the same public URL and index.
const officialGallery = [
  "showcase.mayuanyuan.top",
  "yuanyuanma03.github.io",
  "ai-creative-atlas.yym290552.workers.dev",
].includes(location.hostname);
function share(id) {
  const u = new URL(
    officialGallery ? $('link[rel="canonical"]').href : location.href,
  );
  // A shared project never includes the sender's search history or saved items.
  u.search = id ? "" : location.search;
  u.hash = id || "";
  u.searchParams.set("lang", t("zh", "en"));
  copy(u.href, t("链接已复制", "Link copied"));
}
$("#share").onclick = () => share();
$("#share").title = $("#share").getAttribute("aria-label");
const batchSize = 24;
const direct = $("#direct");
const more = $("#more");
let shown = 0;
query.value = (initial.get("q") || "").slice(0, 150);
direct.checked = initial.get("direct") === "1";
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
  const letters = titleFor(w)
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
    '<div class="type-art" aria-hidden="true" style="--bg:' +
    bg +
    ";--ink:" +
    ink +
    '">' +
    face +
    "<span>" +
    esc(titleFor(w)) +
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
    (w.indirect
      ? '<span class="indirect">' +
        t("平台内查找", "Find on platform") +
        "</span>"
      : !full && ideaFor(w)
        ? '<span class="recipe">' +
          icon("spark") +
          t("提示词", "Prompt") +
          "</span>"
        : "") +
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
    esc(titleFor(w)) +
    "</h3>" +
    icon("arrow") +
    "</div>" +
    meta(w) +
    '</a><button class="save" data-save="' +
    w.id +
    '" aria-label="' +
    t("收藏 ", "Save ") +
    esc(titleFor(w)) +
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
    t("加载更多 · ", "Load more · ") + shown + " / " + visible.length;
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
  const favorites = view === "saved";
  for (const item of document.querySelectorAll(".views button"))
    selectRadio(item, item.id === view);
  $("h1").textContent = favorites
    ? t("我的收藏", "Saved projects")
    : view === "ideas"
      ? t("创作提示词", "Starter prompts")
      : t("AI 创意作品库", "Awesome AI Showcase");
  $("#share").hidden = favorites;
  changeURL();
  const terms = query.value.trim().toLowerCase().split(/\s+/);
  const candidates = works.filter((w) => {
    const text = [
      w.title,
      w.credit,
      w.platform,
      w.category,
      w.tags,
      w.note,
      ideaFor(w)?.title,
      ideaFor(w)?.note,
      ideaFor(w)?.zh,
      ideaFor(w)?.en,
      labels[w.category],
      labels[w.tags],
      w.source,
      w.platform === "ChatGPT" ? "OpenAI" : "",
      w.url,
    ]
      .join(" ")
      .toLowerCase();
    return (
      (!favorites || marks.has(w.id)) &&
      (view !== "ideas" || ideaFor(w)) &&
      (!direct.checked || !w.indirect) &&
      (!kind.value || kind.value === w.category) &&
      terms.every((t) => text.includes(t))
    );
  });
  visible = candidates.filter((w) => !platform || w.platform === platform);
  const directCount = visible.filter((w) => !w.indirect).length;
  const total = visible.length;
  const count = total + t(" 项作品", total === 1 ? " project" : " projects");
  $("#summary").textContent =
    view === "ideas"
      ? total +
        t(
          " 份原创提示词，受精选作品启发。",
          total === 1
            ? " original prompt inspired by a featured project."
            : " original prompts inspired by the featured projects.",
        )
      : count +
        (total > directCount
          ? " · " +
            directCount +
            t(
              " 项可直达",
              directCount === 1 ? " direct link" : " direct links",
            ) +
            " · " +
            (total - directCount) +
            t(
              " 项需在平台内查找",
              total - directCount === 1
                ? " in a collection"
                : " in collections",
            )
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
    : (favorites && !marks.size
        ? t("还没有收藏作品", "No saved projects yet.")
        : t("没有匹配的作品", "No matches.")) +
      "<button>" +
      t("查看全部作品", "Browse all projects") +
      "</button>";
}
function reset(next) {
  view = next;
  direct.checked = false;
  query.value = kind.value = platform = "";
  render();
}
const saveLabel = (id) =>
  marks.has(id) ? t("取消收藏", "Unsave") : t("加入收藏", "Save");
function mark(id) {
  if (marks.has(id)) marks.delete(id);
  else marks.add(id);
  try {
    localStorage.setItem(storage, JSON.stringify([...marks]));
  } catch {
    toast(t("浏览器存储不可用，仅本次有效", "Saved for this session only"));
  }
  const b = document.querySelector('[data-save="' + id + '"]');
  if (view === "saved") {
    render(true);
    if (modal.open) detail();
  } else if (b) b.setAttribute("aria-pressed", marks.has(id));
  if (modal.open) $("#toggle").textContent = saveLabel(id);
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
  const idea = ideaFor(w);
  const prompt = idea && (chinese ? idea.zh : idea.en);
  const credit = chinese ? w.credit : w.credit?.replace(/ 秒$/, "s");
  const creditLine = [
    credit,
    sources(w.source),
    w.illustration
      ? t("原创示意插画", "Editorial illustration")
      : w.cover
        ? t("平台预览", "Platform preview")
        : t("站内题图", "Title card"),
  ]
    .filter(Boolean)
    .join(" · ");
  const openLabel = w.indirect
    ? t("打开所在分类", "Open collection")
    : w.source.includes("源码")
      ? t("查看源码", "Source code")
      : w.platform === "Gemini"
        ? t("打开应用", "Open app")
        : t("打开原作", "Open original");
  const index = visible.findIndex((item) => item.id === w.id);
  const navigate = index !== -1 && visible.length > 1;
  $("#detail").innerHTML =
    poster(w, true) +
    '<div class="info">' +
    meta(w) +
    '<h2 id="title">' +
    esc(titleFor(w)) +
    "</h2><small>" +
    esc(creditLine) +
    "</small>" +
    "<p>" +
    esc(describe(w, idea)) +
    "</p>" +
    '<div class="actions">' +
    link(w.url, openLabel, "primary") +
    '<button id="toggle">' +
    saveLabel(w.id) +
    "</button>" +
    '<button id="copy-link">' +
    icon("share") +
    t("分享", "Share") +
    "</button></div>" +
    (prompt
      ? '<section class="prompt"><div><h3>' +
        icon("spark") +
        t("创作提示词", "Starter prompt") +
        '</h3><button id="copy-prompt">' +
        icon("copy") +
        t("复制", "Copy") +
        "</button></div><p>" +
        esc(prompt) +
        "</p><small>" +
        t(
          "灵感集原创，灵感来自上方作品。",
          "Written by Showcase for a new project inspired by this work.",
        ) +
        "</small></section>"
      : "") +
    '<div class="related">' +
    (w.code ? link(w.code, t("社区源码", "Community code")) : "") +
    (w.reference
      ? link(
          w.reference,
          w.id === "dj"
            ? t("项目介绍", "Project notes")
            : t("示例源码", "Example code"),
        )
      : "") +
    (!w.indirect
      ? link(platforms[w.platform], t("平台入口", "Platform"))
      : "") +
    (navigate
      ? '<div class="stepper"><button id="prev" aria-label="' +
        t("上一项", "Previous") +
        '">' +
        icon("prev") +
        "</button><span>" +
        (index + 1) +
        " / " +
        visible.length +
        '</span><button id="next" aria-label="' +
        t("下一项", "Next") +
        '">' +
        icon("next") +
        "</button></div>"
      : "") +
    "</div></div>";
  $("#toggle").onclick = () => mark(w.id);
  $("#copy-link").onclick = () => share(w.id);
  if (prompt)
    $("#copy-prompt").onclick = () =>
      copy(prompt, t("提示词已复制", "Prompt copied"));
  if (navigate) {
    for (const [id, step] of [
      ["#prev", -1],
      ["#next", 1],
    ]) {
      $(id).onclick = () => {
        const next = visible[(index + step + visible.length) % visible.length];
        if (!next) return;
        history.replaceState(null, "", "#" + next.id);
        detail();
        $(id)?.focus({ preventScroll: true });
      };
    }
  }
  $("#feedback").textContent = "";
  if (!modal.open) modal.showModal();
  $("#detail").scrollTop = 0;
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
  if ($("#copybox").open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (modal.open && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    $(e.key === "ArrowLeft" ? "#prev" : "#next")?.click();
    return;
  }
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
for (const button of document.querySelectorAll(".views button"))
  button.onclick = () => reset(button.id);
$("#status").onclick = (e) => {
  if (e.target.closest("button")) reset("all");
};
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
  const first = !works.length;
  const featured = ["wild", "dj", "rain", "quarterly", "vesper", "kat"];
  const byId = new Map(data.map((w) => [w.id, w]));
  works = [
    ...featured.map((id) => byId.get(id)).filter(Boolean),
    ...data.filter((w) => !featured.includes(w.id)),
  ];
  if (!$("#tabs button"))
    $("#tabs").insertAdjacentHTML(
      "beforeend",
      ["", ...Object.keys(brands)]
        .map(
          (p) =>
            '<button class="choice" role="radio" data-p="' +
            p +
            '">' +
            (p ? logo(p) + p : icon("grid") + t("全部", "All")) +
            '<span class="count"></span></button>',
        )
        .join(""),
    );
  const previous = kind.value;
  kind.length = 1;
  for (const c of new Set(works.map((w) => w.category)))
    kind.add(new Option(labelFor(c), c));
  kind.value = first
    ? [...kind.options].find((o) => typeKey(o.value) === initial.get("type"))
        ?.value || ""
    : previous;
  if (kind.selectedIndex < 0) kind.selectedIndex = 0;
  render(true);
  detail();
}
async function start() {
  const latest = officialGallery
    ? catalog(
        "https://raw.githubusercontent.com/YuanyuanMa03/awesome-ai-showcase/main/works.json",
      ).catch(() => null)
    : null;
  const [local, ideas] = await Promise.all([
    catalog("works.json").catch(() => null),
    fetch("prompts.json", { signal: AbortSignal.timeout(8000) })
      .then((r) => r.json())
      .catch(() => null),
  ]);
  if (ideas)
    for (const [id, idea] of Object.entries(ideas)) {
      if (
        typeof idea?.en === "string" &&
        typeof idea.zh === "string" &&
        typeof idea.note === "string"
      )
        prompts[id] = idea;
    }
  if (!Object.keys(prompts).length) {
    $("#ideas").hidden = true;
    if (view === "ideas") view = "all";
  }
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
  $("#status").textContent = t(
    "作品库加载失败，请刷新重试。",
    "Unable to load projects. Please refresh the page.",
  );
});
