# Catalog sources and maintenance

[Home](../README.md) · [简体中文](catalog.zh-CN.md) · [Recent imports](https://github.com/YuanyuanMa03/awesome-ai-showcase/actions/workflows/sync.yml)

## Coverage

The 12 December 2026 release snapshot contains **511 distinct entries**, including **444 direct links**. The counts below include earlier editorial picks. A direct link targets a specific page and may still require an account. This is a cumulative index of observable public content. Platform inventories change and some sections are gated.

| Official gallery | New import | Earlier picks | Total | Direct |
| --- | ---: | ---: | ---: | ---: |
| [Claude Explore](https://claude.ai/explore) | 28 | 4 | 32 | 24 |
| [OpenAI Showcase](https://developers.openai.com/showcase) | 113 | 0 | 113 | 113 |
| [Grok Explore](https://grok.com/explore) | 153 | 4 | 157 | 98 |
| [Google AI Studio](https://aistudio.google.com/apps?source=showcase) | 208 | 1 | 209 | 209 |

- **Claude** supplied 20 public Artifact URLs and eight titles visible only in feature sections. The earlier picks are official Anthropic demos. Some categories may present a verification step.
- **ChatGPT** labels the OpenAI source. We merged 102 cards across five sections with 11 additional public sitemap entries. The label describes the source gallery. A project may use several models and tools.
- **Grok** includes 94 bots with their own page, 50 templates and nine connectors with collection links and four games on their creators’ sites. Imports cover Explore, eight tabs and Bot Marketplace categories.
- **Gemini** includes 208 distinct public bundled apps from **All apps** and one earlier Google code example. The importer accepts only public template paths. Anonymous requests sometimes encounter a sign-in screen.

[works.json](../works.json) contains public entries with stable `id` values. `seen` records the first import. `indirect: true` marks a collection link. [prompts.json](../prompts.json) maps each featured ID to `en` and `zh` prompts and an English editorial `note`. The original Chinese commentary and identifiers live in [editorial.json](../scripts/editorial.json). Some categories come from title matching. Corrections are welcome.

The gallery loads the bundled index first. The [main site](https://showcase.mayuanyuan.top/) and its mirrors also check the main branch on GitHub for a newer snapshot. A self-hosted copy on another domain reads its local files. The browser requests external thumbnails from their source. A missing image falls back to a title card. We distribute links, metadata and original editorial artwork, without bundling third-party games, videos or apps.

## Set up the importer

Use Python 3.12 in the repository root. The dependencies here are for collection and testing. [Previewing the website](../README.md#run-locally) only needs a static HTTP server.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r scripts/requirements.txt
python -m playwright install chromium
python scripts/sync.py --check
python -m unittest discover -s scripts
python scripts/build.py
python scripts/browser_smoke.py
```

Use `BROWSER_CHANNEL=chrome python scripts/browser_smoke.py` with a local Chrome installation. The smoke test opens a local HTTP port and blocks remote images to check title fallbacks.

```sh
# Fetch all public sources, or just two
python scripts/sync.py
python scripts/sync.py --only ChatGPT Grok

# Regenerate GitHub lists after an offline edit and check the result
python scripts/sync.py --render
python scripts/sync.py --check
```

The [daily workflow](../.github/workflows/sync.yml) runs at 03:17 UTC and also supports manual runs. A read-only job collects and validates entries. A separate publishing job can commit only the index and four generated Markdown lists using an explicit file list. The collector preserves a source on sign-in challenges, empty pages and parsing errors. If all selected sources fail the job fails. Rotating off a front page does not remove an entry. Verify removals manually.

## Public links behind a sign-in screen

Only use public listings you can view normally. Download [the local link importer](../scripts/import-gallery.html) and open it locally. Select **All apps** in Google AI Studio Gallery or wait for the public cards in Claude Explore. Copy the public listing area and paste it into the importer. It extracts approved links locally without making network requests.

Review `public.json` and save it **outside this repository**. Use the matching command for the export.

```sh
python scripts/sync.py --only Gemini --cache /path/to/export-folder
python scripts/sync.py --only Claude --cache /path/to/export-folder
```

Keep credentials, personal apps, raw HTML, browser profiles and session data out of the repository.

## Deploy

GitHub Pages can serve the root of `main`. Cloudflare only needs the static build in `dist/`. The commands below use `cf` 1.1.0. Check the account and dry-run project name first. The default name follows the working directory.

```sh
python scripts/build.py
cf auth whoami
cf deploy ./dist --dry-run
cf deploy ./dist
```

The upstream deployment uses `cf deploy ./dist --mode showcase` to keep the [custom domain](https://showcase.mayuanyuan.top/) and the original [workers.dev address](https://ai-creative-atlas.yym290552.workers.dev/) on one Worker. Forks can use the default commands above. The [domain configuration](../cloudflare.config.ts) only applies in that mode.

## Credits

The controls use [Glassify](https://github.com/YuanyuanMa03/glassify-skill) with the [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) engine by Bilal Abdullah Gürşen. Copy all three files from `skills/glassify/assets/browser/` together when upgrading. Keep the [third-party notices](../glassify/NOTICE.txt). Reduced motion and CSS fallbacks preserve the controls.

The platform icons are from [Lobe Icons](https://github.com/lobehub/lobe-icons) under [MIT](../ICON-LICENSE). The GitHub icon is from [Simple Icons](https://github.com/simple-icons/simple-icons) under CC0 1.0. The site code and original editorial work use [MIT](../LICENSE). Other projects and trademarks remain the property of their owners.
