# ajwz-website

Zhen Jia's portfolio: the website, an animated deck, PPTX and PDF files, and product videos. Everything here is built around the **AI Meeting & Delivery Assistant**.

The app itself lives in its own repository, [ajwz622/ai-meeting-delivery-assistant](https://github.com/ajwz622/ai-meeting-delivery-assistant). This repository only *records* that app and presents it. It contains no app code.

| Path | What |
|---|---|
| `previews/` | Visual direction previews. `src/pearl-rose-v2.html` is the chosen direction. `node previews/build.cjs` writes single-file versions, with images and video inlined, to `previews/dist/`. |
| `video/` | Remotion compositions cut from the real app recording (`HomePreview`, 26 s). Render with `cd video && npm install && node render.mjs HomePreview`. |
| `capture/capture.cjs` | Repeatable Playwright screenshots of the real app, using synthetic data and mock services |
| `capture/walkthrough.cjs` | The full 9-chapter walkthrough recording, plus chapter markers |
| `public/media/screens/` | Captured screenshots (2×) |
| `media-src/manifest.json` | What each asset shows, and the app commit it was captured from |
| `media-src/recordings/` | Raw recordings (git-ignored; regenerate them with the capture scripts) |
| `docs/FEATURE_EVIDENCE.md` | Feature → status → evidence checklist. Every public claim is checked against it. File paths in the evidence column refer to the app repository. |
| `docs/DEMO_STORYBOARD.md` | The demo storyboard: what is real and what is mock, the nine chapters, time changes and viewing levels |
| `perf/` | Scroll performance probe and findings (before/after) |
| `.claude/skills/` | Design skills used to build the site, deck and PPTX. Sources and licences are listed in `SOURCES.md`. |

## Setup

Clone both repositories side by side:

```bash
git clone https://github.com/ajwz622/ai-meeting-delivery-assistant
```

```bash
git clone https://github.com/ajwz622/ajwz-website
```

```bash
cd ai-meeting-delivery-assistant && npm install && npm run build
```

```bash
cd ../ajwz-website && npm install
```

The capture scripts start the app from `../ai-meeting-delivery-assistant` in mock mode (no keys, fresh database under `var/`). To use a checkout somewhere else, set `APP_DIR`:

```bash
APP_DIR=/path/to/ai-meeting-delivery-assistant node capture/walkthrough.cjs
```

## Regenerate media

```bash
node capture/capture.cjs
```

```bash
node capture/walkthrough.cjs
```

```bash
cd video && node render.mjs HomePreview
```

```bash
node previews/build.cjs
```

## History

Before this repository existed, these files lived in `portfolio/` inside the app repository. They were moved with `git subtree split`, so the earlier commits are kept.

## Deployment

Every push to `main` triggers `.github/workflows/pages.yml`. The workflow runs `node scripts/build-site.cjs`, which builds `_site/`, and deploys it to GitHub Pages at **https://ajwz.com.au**.

The home page is `previews/src/pearl-rose-v2.html`, and its media come from `previews/media/`.

To preview the build locally:

```bash
node scripts/build-site.cjs && npx serve _site
```
