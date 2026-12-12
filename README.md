<div align="center">

# Awesome AI Showcase

**Explore 500+ projects from Claude, ChatGPT, Grok and Gemini. Pick an idea and try it with a starter prompt.**

[Explore the gallery](https://ai-creative-atlas.yym290552.workers.dev/?lang=en) · [16 starter prompts](https://ai-creative-atlas.yym290552.workers.dev/?lang=en&prompts=1) · [Download](https://github.com/YuanyuanMa03/awesome-ai-showcase/releases/latest) · [简体中文](README.zh-CN.md)

[![The gallery with illustrations for Wild Call, PromptDJ MIDI and After the Rain](social.png)](https://ai-creative-atlas.yym290552.workers.dev/?lang=en)

[![Gallery tests](https://github.com/YuanyuanMa03/awesome-ai-showcase/actions/workflows/check.yml/badge.svg)](https://github.com/YuanyuanMa03/awesome-ai-showcase/actions/workflows/check.yml)
[![Public source updates](https://github.com/YuanyuanMa03/awesome-ai-showcase/actions/workflows/sync.yml/badge.svg)](https://github.com/YuanyuanMa03/awesome-ai-showcase/actions/workflows/sync.yml)
[![MIT](https://img.shields.io/badge/code-MIT-285448)](LICENSE)

</div>

## Browse on GitHub

| Open a list | Indexed | Direct links | Try the filter |
| --- | ---: | ---: | --- |
| [Claude](catalog/claude.md) | 32 | 24 | [Artifacts and demos](https://ai-creative-atlas.yym290552.workers.dev/?lang=en&platform=Claude) |
| [ChatGPT](catalog/chatgpt.md) | 113 | 113 | [OpenAI Showcase](https://ai-creative-atlas.yym290552.workers.dev/?lang=en&platform=ChatGPT) |
| [Grok](catalog/grok.md) | 157 | 98 | [Bots, games and templates](https://ai-creative-atlas.yym290552.workers.dev/?lang=en&platform=Grok) |
| [Gemini](catalog/gemini.md) | 209 | 209 | [Google AI Studio apps](https://ai-creative-atlas.yym290552.workers.dev/?lang=en&platform=Gemini) |

The **12 December 2026** release snapshot lists **511 entries**. **444** have their own URL. The other 67 open the relevant platform collection. [See coverage by source](docs/catalog.md) for sign-in limits, rotating feeds and how entries are counted.

## Pick something to make

| [![Wild Call](covers/wild.webp)](https://ai-creative-atlas.yym290552.workers.dev/?lang=en#wild) | [![PromptDJ MIDI](covers/dj.webp)](https://ai-creative-atlas.yym290552.workers.dev/?lang=en#dj) | [![After the Rain](covers/rain.webp)](https://ai-creative-atlas.yym290552.workers.dev/?lang=en#rain) | [![Quarterly report](covers/quarterly.webp)](https://ai-creative-atlas.yym290552.workers.dev/?lang=en#quarterly) |
| :---: | :---: | :---: | :---: |
| [Choices and consequences](https://ai-creative-atlas.yym290552.workers.dev/?lang=en&prompts=1#wild) | [Music in the browser](https://ai-creative-atlas.yym290552.workers.dev/?lang=en&prompts=1#dj) | [A looping short film](https://ai-creative-atlas.yym290552.workers.dev/?lang=en&prompts=1#rain) | [Animating data](https://ai-creative-atlas.yym290552.workers.dev/?lang=en&prompts=1#quarterly) |

Open a card to see what makes the project work. Copy a prompt into your favorite AI tool to try a related idea. Here is one inspired by [PromptDJ MIDI](https://ai-creative-atlas.yym290552.workers.dev/?lang=en#dj).

```text
Make a tiny browser instrument using the Web Audio API. Map four knobs to pulse,
warmth, echo and the balance between two original chord loops. Quantize changes
to the next beat, show a live waveform and add a reset button. Wait for Play
before making sound. Use only synthesized tones and include a master volume control.
```

We wrote [16 bilingual prompts](prompts.json) for new projects. Only the original creators can speak to the prompts they used.

- [Go straight to games with direct links](https://ai-creative-atlas.yym290552.workers.dev/?lang=en&type=games&direct=1). Some destinations require sign-in.
- Press `/` to search. Open a card, then use `←` and `→` to browse or `Esc` to close. Try **Surprise me** or share a filtered view.
- Saved items stay in your browser on this domain. The [GitHub Pages mirror](https://yuanyuanma03.github.io/awesome-ai-showcase/?lang=en) has a separate list.

## Run locally

All you need to preview the static site is Python 3. No API keys.

```sh
git clone https://github.com/YuanyuanMa03/awesome-ai-showcase.git
cd awesome-ai-showcase
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the [local gallery](http://127.0.0.1:8000/?lang=en). You can also [download the static site](https://github.com/YuanyuanMa03/awesome-ai-showcase/releases/download/v1.0.0/awesome-ai-showcase-v1.0.0.zip), extract it and run just the last command in the folder containing `index.html`.

Join [works.json](works.json) with [prompts.json](prompts.json) by project ID. The daily job checks public sources and keeps the previous snapshot when a source requires authentication. See [collection, tests and deployment](docs/catalog.md) to maintain a fork.

## Help improve the gallery

[Suggest a project, fix a credit or request removal](https://github.com/YuanyuanMa03/awesome-ai-showcase/issues/new/choose) · [Contribution guide](CONTRIBUTING.md) · [Try the glass controls](https://yuanyuanma03.github.io/glassify-skill/?lang=en)

This is an independent project. [MIT](LICENSE) covers the site code, original illustrations, editorial notes and our prompts. External projects, previews, credits and trademarks belong to their respective owners. Keep the [icon and third-party notices](docs/catalog.md#credits) with redistributions.
