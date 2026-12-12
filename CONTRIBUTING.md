# Contributing to Awesome AI Showcase

## Suggest a project or correction

[Open the submission form](https://github.com/YuanyuanMa03/awesome-ai-showcase/issues/new?template=project.yml). Include the public gallery link, the project's title, the creator if known and one detail that makes the work worth trying. For a credit correction, dead link or removal request, include the affected entry. Submit only public information.

欢迎用中文[推荐作品、纠错或申请下架](https://github.com/YuanyuanMa03/awesome-ai-showcase/issues/new?template=project.yml)。请附上公开来源和作品名。推荐作品时，请写一个值得亲手体验的细节。请勿提交个人应用、账号凭证、会话记录或未获许可的素材。

## Change a listing or a prompt

- Search [the index](works.json) for the existing ID and URL. Keep stable IDs so shared links and local bookmarks continue to work.
- For issues affecting many cards, fix the corresponding importer. Include a small, public fixture or synthetic regression case. When changing a curated pick, update [editorial metadata](scripts/editorial.json) as well as the snapshot.
- Use `indirect: true` when the only public destination is a collection. Link to the creator or official source. Do not commit external media, private HTML, API keys or cookies.
- Prompts should describe an original project that explores a useful technique. Write both English and Chinese versions. Avoid claiming to know a creator's original prompt.
- The files in [catalog/](catalog/) are generated. After a data edit, regenerate them offline with `python scripts/sync.py --render`.

## Check a pull request

Follow the [setup guide](docs/catalog.md#set-up-the-importer) or [中文指南](docs/catalog.zh-CN.md). The checks use the repository's snapshot. A live crawl is optional.

```sh
python scripts/sync.py --check
python -m unittest discover -s scripts
python scripts/build.py
python scripts/browser_smoke.py
```

For layout changes, include a desktop and a narrow-screen example. Try both languages, keyboard navigation, a shared link and reduced motion. Keep changes focused and describe what you verified.
