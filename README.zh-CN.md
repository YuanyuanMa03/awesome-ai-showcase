<div align="center">

# Awesome AI Showcase · 灵感集

**在 Claude、ChatGPT、Grok 和 Gemini 的 500 多个创意中，找到一个想亲手尝试的点子。**

[打开画廊](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh) · [16 份创作提示词](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh&prompts=1) · [下载静态站](https://github.com/YuanyuanMa03/awesome-ai-showcase/releases/latest) · [English](README.md)

[![灵感集的作品画廊与原创导览插画](social.png)](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh)

[![画廊测试](https://github.com/YuanyuanMa03/awesome-ai-showcase/actions/workflows/check.yml/badge.svg)](https://github.com/YuanyuanMa03/awesome-ai-showcase/actions/workflows/check.yml)
[![公开来源更新](https://github.com/YuanyuanMa03/awesome-ai-showcase/actions/workflows/sync.yml/badge.svg)](https://github.com/YuanyuanMa03/awesome-ai-showcase/actions/workflows/sync.yml)
[![MIT](https://img.shields.io/badge/code-MIT-285448)](LICENSE)

</div>

## 直接在 GitHub 逛

| 作品清单 | 收录 | 独立地址 | 画廊筛选 |
| --- | ---: | ---: | --- |
| [Claude](catalog/claude.md) | 32 | 24 | [应用原型与官方演示](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh&platform=Claude) |
| [ChatGPT](catalog/chatgpt.md) | 113 | 113 | [OpenAI 创意展厅](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh&platform=ChatGPT) |
| [Grok](catalog/grok.md) | 157 | 98 | [机器人、游戏与模板](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh&platform=Grok) |
| [Gemini](catalog/gemini.md) | 209 | 209 | [Google AI Studio 应用](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh&platform=Gemini) |

2026 年 12 月 12 日的首发快照收录 **511 项**。其中 **444 项**有独立地址，余下 67 项会带你进入所在栏目。登录限制、榜单轮换和公开范围都可能影响收录，[来源说明](docs/catalog.zh-CN.md)列出了各平台的覆盖情况。

## 选一个点子开始

| [![Wild Call](covers/wild.webp)](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh#wild) | [![PromptDJ MIDI](covers/dj.webp)](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh#dj) | [![After the Rain](covers/rain.webp)](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh#rain) | [![30 秒季度简报](covers/quarterly.webp)](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh#quarterly) |
| :---: | :---: | :---: | :---: |
| [分支叙事](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh&prompts=1#wild) | [浏览器乐器](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh&prompts=1#dj) | [循环短片](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh&prompts=1#rain) | [数据动效](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh&prompts=1#quarterly) |

打开一张卡片，看作品里最值得借鉴的细节，复制提示词，再交给你常用的 AI。下面是从 [PromptDJ MIDI](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh#dj) 延伸出来的一个练习。

```text
用 Web Audio API 做一个浏览器乐器。用四个旋钮分别控制节拍、音色暖度、回声和两段原创和弦循环的混合比例。
参数在下一拍生效，显示实时波形，并提供重置按钮。只用合成音，用户点击播放后才发声，保留总音量控制。
```

[16 份中英双语提示词](prompts.json)由灵感集为新作品撰写。原作者的创作过程与实际提示词请以原作说明为准。

- 想马上试玩，可以直接看[带独立链接的游戏](https://ai-creative-atlas.yym290552.workers.dev/?lang=zh&type=games&direct=1)。部分原站仍需登录。
- 按 `/` 搜索，打开作品后按 `←`、`→` 切换，按 `Esc` 关闭。试试「随机探索」或用分享按钮复制当前筛选结果。
- 收藏保存在当前浏览器和域名内。切换到 [GitHub Pages 镜像](https://yuanyuanma03.github.io/awesome-ai-showcase/?lang=zh)后，收藏单独保存。

## 本地运行

网站是静态文件。本地预览只需要 Python 3，无需 API 密钥。

```sh
git clone https://github.com/YuanyuanMa03/awesome-ai-showcase.git
cd awesome-ai-showcase
python3 -m http.server 8000 --bind 127.0.0.1
```

打开[本地画廊](http://127.0.0.1:8000/?lang=zh)。也可以[下载静态站压缩包](https://github.com/YuanyuanMa03/awesome-ai-showcase/releases/download/v1.0.0/awesome-ai-showcase-v1.0.0.zip)，解压后在包含 `index.html` 的目录运行最后一行命令。

[作品索引](works.json)和[提示词](prompts.json)通过作品 ID 关联。每日更新尝试读取公开页面，遇到登录或验证时保留已有数据。准备自己维护时，请看[数据来源、采集、测试与部署](docs/catalog.zh-CN.md)。

## 一起完善

[推荐作品、纠错或申请下架](https://github.com/YuanyuanMa03/awesome-ai-showcase/issues/new/choose) · [贡献指南](CONTRIBUTING.md) · [试用画廊里的液态玻璃控件](https://yuanyuanma03.github.io/glassify-skill/?lang=zh)

这是独立项目，与四个平台无隶属关系。网站代码、原创插画、点评与本站创作的提示词采用 [MIT](LICENSE) 许可。外链作品、预览图、署名及商标归相应权利人所有。请保留[图标与第三方许可](docs/catalog.zh-CN.md#许可)。
