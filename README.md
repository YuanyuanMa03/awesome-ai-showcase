# 灵感集 · AI Creative Atlas

[在线浏览](https://yuanyuanma03.github.io/ai-creative-atlas/) · [推荐作品](https://github.com/YuanyuanMa03/ai-creative-atlas/issues/new)

一个独立维护的中文 AI 创意作品索引。每件作品附有原创导览插画、入选理由和出处。首批 16 件涵盖游戏、影像、音乐、设计和工具。点击卡片阅读点评，打开原站体验，或复制地址栏中的详情链接分享。

## 收录范围

|平台入口|首批来源|
|---|---|
|[Claude](https://claude.ai/explore)|Anthropic 官方 Artifacts 产品演示|
|[ChatGPT / OpenAI](https://developers.openai.com/showcase)|OpenAI 开发者 Showcase 短片，分类沿用平台名称，不推断作品由特定模型独立完成|
|[Grok](https://grok.com/explore)|创作者公开的 grok.me 互动游戏，保留作者署名|
|[Gemini](https://aistudio.google.com/apps)|Google Gemini 示例仓库、Magenta 项目介绍及单独标记的社区实现|

本项目人工选录，不自动同步平台榜单。外部作品可能需要登录、API 密钥或特定地区的访问权限。收藏仅保存在浏览器 localStorage，本站不收集浏览记录。

## 本地运行

无需构建或安装前端依赖。使用 HTTP 服务读取 JSON 数据。

```sh
git clone https://github.com/YuanyuanMa03/ai-creative-atlas.git
cd ai-creative-atlas
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 http://127.0.0.1:8000/ 。按 / 搜索，Esc 关闭详情。GitHub Pages 使用 main 分支根目录。

## 贡献

通过 Issue 推荐作品，请附标题、作者、可核对的公开链接和一处值得学习的细节。提交 PR 时，在 works.json 增加一条记录，沿用既有字段。id 必须唯一，用小写英文开头，只含小写字母、数字和短横线。提供对应的 covers/作品id.webp，比例 8:5，建议 960×600。仅提交原创或已获许可的导览插画。确认手机和桌面可读、原链接有效，且来源类型准确。

## 许可

本站代码、原创导览插画与原创点评采用 [MIT](LICENSE)。作品、第三方代码、品牌和商标权利归各自权利人，本站许可不涵盖外链内容。平台图标来自 [Lobe Icons](https://github.com/lobehub/lobe-icons)，适用 [MIT](ICON-LICENSE)。GitHub 图标来自 [Simple Icons](https://github.com/simple-icons/simple-icons)，适用 CC0 1.0。本站与上述平台无隶属关系。如需更正署名或移除链接，请提交 Issue。
