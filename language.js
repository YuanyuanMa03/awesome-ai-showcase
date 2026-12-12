// Preserve feed labels for indexing and stable filter values in both languages.
const initial = new URLSearchParams(location.search);
const chinese = (initial.get("lang") || navigator.language)
  .toLowerCase()
  .startsWith("zh");
const t = (cn, en) => (chinese ? cn : en);
const genres = {
  应用: "Apps",
  机器人: "Bots",
  游戏: "Games",
  模板: "Templates",
  设计: "Design",
  网站: "Websites",
  工具: "Tools",
  开发示例: "Code samples",
  音乐: "Music",
  影像: "Film",
  创意项目: "Creative projects",
  插件: "Plugins",
  互动原型: "Prototypes",
};
const labels = {
  ...genres,
  互动体验: "Interactive",
  互动游戏: "Interactive",
  营销: "Marketing",
  销售: "Sales",
  视觉创作: "Visual art",
  图像与视频: "Image & video",
  空间探索: "Spatial",
  音乐与声音: "Audio",
  沉浸空间: "Immersive",
  个人: "Personal",
  落地页: "Landing page",
  快速入门: "Starter",
  创作工具: "Creator tool",
  网页设计: "Web design",
  站点地图: "Sitemap",
  演示文稿: "Slides",
  连接器: "Connector",
  电商: "E-commerce",
  官方团队: "Official team",
  产品: "Product",
  数据分析: "Analysis",
  应用模板: "App template",
  数据可视化: "Data visualization",
  视频创作: "Video",
  首页推荐: "Featured",
  效率: "Productivity",
  内部工具: "Internal tools",
  教育: "Education",
  工程: "Engineering",
  运营: "Operations",
  文档: "Documents",
  电子表格: "Spreadsheets",
  精选机器人: "Featured",
  招聘: "Hiring",
  丛林冒险: "Adventure",
  实时混音: "Live mixing",
  锦鲤动画: "Animation",
  数据动效: "Motion graphics",
  建筑漫游: "Architecture",
  街机投球: "Arcade",
  空间识别: "Spatial detection",
  微观世界: "Micro to macro",
  协作白板: "Whiteboard",
  寻物解谜: "Hidden objects",
  地图探索: "Mapping",
  福利试算: "Calculator",
  驾驶特技: "Driving",
  财务预测: "Forecast",
  视频分析: "Video analysis",
  语音: "Speech",
  图像生成: "Image generation",
  智能体: "Agents",
  游戏原站: "Creator website",
  官方演示: "Official demo",
  官方: "Official",
  社区: "Community",
  "Google 示例源码": "Google sample code",
};
const labelFor = (value) => (chinese ? value : labels[value] || value);
const typeKey = (value) =>
  (genres[value] || value).toLowerCase().replaceAll(" ", "-");
const sources = (value) => value.split(" · ").map(labelFor).join(" · ");
if (!chinese) {
  document.documentElement.lang = "en";
  document.title = "Awesome AI Showcase · Claude, ChatGPT, Grok & Gemini";
  document
    .querySelectorAll("[data-en]")
    .forEach((el) => (el.textContent = el.dataset.en));
  document
    .querySelectorAll("[data-label]")
    .forEach((el) => el.setAttribute("aria-label", el.dataset.label));
  document.querySelector("#q").placeholder = "Search projects, creators, ideas";
  const languageLink = document.querySelector("#lang");
  languageLink.textContent = "中文";
  languageLink.lang = "zh-CN";
}
function describe(w, idea) {
  if (chinese && w.note) return w.note;
  if (idea?.note) return idea.note;
  if (w.indirect)
    return (
      "Open " +
      sources(w.source) +
      " and look for “" +
      w.title +
      "”. This listing has no individual URL."
    );
  if (w.note?.startsWith("项目使用了"))
    return (
      "Built with " +
      w.note.slice(5).replaceAll("、", ", ").replace(/。$/, "") +
      "."
    );
  if (w.platform === "Gemini")
    return t(
      "在 Google AI Studio 中打开应用预览，部分功能需要登录 Google 账号。",
      "Open the app in Google AI Studio. Some features may require a Google account.",
    );
  if (w.category === "机器人")
    return t(
      "在 Grok 的机器人详情页查看功能说明、作者和使用方式。",
      "Visit the Grok listing for the bot’s capabilities, creator and instructions.",
    );
  return t(
    "进入原作页面，查看完整的作品介绍与演示。",
    "Open the original project for details and a demo.",
  );
}
