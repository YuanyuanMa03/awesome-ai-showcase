# 目录来源与维护

[返回画廊说明](../README.zh-CN.md) · [English](catalog.md) · [最近的采集结果](https://github.com/YuanyuanMa03/awesome-ai-showcase/actions/workflows/sync.yml)

## 液态玻璃界面

本站使用 [Glassify](https://github.com/YuanyuanMa03/glassify-skill) 的静态网页版本。搜索与类型筛选使用磨砂折射，平台和收藏切换使用滑动透镜。方向键可切换同组按钮。作品卡片和详情弹窗使用 CSS，浏览器选择减少动态效果或不支持 WebGL2 时也可以使用所有功能。

`glassify/` 含已打包的浏览器脚本、样式和[第三方许可](../glassify/NOTICE.txt)。底层引擎为 Bilal Abdullah Gürşen 的 [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass)。更新时从 Glassify 的 `skills/glassify/assets/browser/` 同步三个文件，本站无需另装 npm 依赖。

## 数据范围

下表是 2026-12-12 的首次扩展快照。按作品标识去重后共有 **511 项**，其中 **444 项有独立地址**。独立地址也可能需要原平台登录。数量是当前累计收录量，不代表平台总量。

|平台|本次采集|另保留的早期选录|合计|独立地址|
|---|---:|---:|---:|---:|
|[Claude Explore](https://claude.ai/explore)|28|4|32|24|
|[OpenAI Showcase](https://developers.openai.com/showcase)|113|0|113|113|
|[Grok Explore](https://grok.com/explore)|153|4|157|98|
|[Google AI Studio Gallery](https://aistudio.google.com/apps?source=showcase)|208|1|209|209|

- Claude 通过公开渲染页面取得 20 个 Artifact 链接，另有 8 个只出现在轮播和示例区的标题。后续分类可能要求验证。另收录 4 个 Anthropic 官方演示。
- OpenAI 合并 5 个分区的 102 张卡片以及站点地图中的另外 11 个项目。平台栏沿用 ChatGPT 名称，不推断作品只由某个模型制作。
- Grok 合并首页、8 个标签页和 Bot Marketplace 分类。94 个机器人有详情页，50 个模板和 9 个连接器只有分类入口。早期 4 个游戏保留创作者原站链接。未扩展到无关的独立插件市场。
- Gemini 从 Gallery 的 All apps 区导入 208 个唯一 bundled 应用，仅处理 Google 公开模板。另保留一个官方示例源码。Gallery 可能需要登录，云端匿名采集遇限制会保留现有数据。

外部缩略图直接引用平台地址，不下载或转发完整游戏、应用及视频。早期选录使用站内原创导览插画。无图或请求失败时显示标题题图。浏览器会向图片来源和 GitHub 请求公开资源。标签包含基于标题的自动归类，可能有误。

## 本地预览和采集

使用 Python 3.12，本地预览无需前端构建。新建环境后在项目根目录执行以下命令。

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r scripts/requirements.txt
python -m playwright install chromium
python scripts/sync.py --check
python -m unittest discover -s scripts
python -m http.server 8000 --bind 127.0.0.1
```

打开[本地画廊](http://127.0.0.1:8000/?lang=zh)。单独预览网站只需最后一行。使用已安装的 Chrome 测试时可以执行 BROWSER_CHANNEL=chrome python scripts/browser_smoke.py。

```sh
# 全部公开源或指定来源
python scripts/sync.py
python scripts/sync.py --only ChatGPT Grok

# 离线修改后，重新生成四个平台的 Markdown 目录并校验
python scripts/sync.py --render
python scripts/sync.py --check
```

[采集工作流](../.github/workflows/sync.yml) 每天 UTC 03:17 尝试更新，也可在 Actions 手动触发。采集过程只读，独立发布任务只会提交有变动的 works.json 和四份 Markdown 目录。前端先展示随站数据，再从 GitHub main 核对更新，网络不通时继续使用随站快照。其他域名的自建站只读本地数据。

每个平台独立导入，遇验证、登录、空页或异常时跳过该源。历史记录不会因榜单轮换自动删除。所有来源失败则任务报错。移除已失效条目需人工复核。seen 表示第一次收录日期。indirect 为 true 时表示分类入口。[作品索引](../works.json)使用 id 关联[原创提示词](../prompts.json)中的中英文提示词和英文点评。原 16 项的短 ID、收藏和点评由 scripts/editorial.json 保留。

### 受登录限制的公开画廊

本机打开 [公开链接导入工具](../scripts/import-gallery.html)（下载后本地打开）。在 Google AI Studio Gallery 选择 All apps，或在 Claude Explore 等公开卡片加载完毕，复制公开作品区并粘贴到工具。只处理白名单链接，模板页面不发网络请求。核对结果后把 public.json 存放在仓库外的目录，再执行对应命令。

```sh
python scripts/sync.py --only Gemini --cache /path/to/export-folder
python scripts/sync.py --only Claude --cache /path/to/export-folder
```

不要上传浏览器凭证、个人应用、原始 HTML 或会话数据。

## 部署

GitHub Pages 使用 main 分支根目录。Cloudflare 使用纯静态资源，不需要数据库、付费 API 或云端浏览器。以下命令使用 cf 1.1.0，默认按仓库目录命名。首次部署前用 cf auth whoami 核对账号。

```sh
python scripts/build.py
cf auth whoami
cf deploy ./dist --dry-run
cf deploy ./dist
```

主站使用 `cf deploy ./dist --mode showcase` 将[自定义域名](https://showcase.mayuanyuan.top/)和[原 workers.dev 地址](https://ai-creative-atlas.yym290552.workers.dev/)绑定到同一个 Worker。[主站域名配置](../cloudflare.config.ts)仅在此模式生效。自行部署时使用上方默认命令即可。

## 许可

本站代码、原创导览插画、提示词与原创点评采用 [MIT](../LICENSE)。外链作品、作者署名、外部图片、品牌和商标归原权利人，不在本站许可范围。平台图标来自 [Lobe Icons](https://github.com/lobehub/lobe-icons)，适用 [MIT](../ICON-LICENSE)。GitHub 图标来自 [Simple Icons](https://github.com/simple-icons/simple-icons)，适用 CC0 1.0。本站与各平台无隶属关系。
