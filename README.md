# Portfolio workspace

Personal portfolio, animated deck, PPTX/PDF and product video built around the
AI Meeting & Delivery Assistant in this repository.

| Path | What |
|---|---|
| `capture/capture.cjs` | Repeatable Playwright capture of the real app (synthetic data, mock services) |
| `public/media/screens/` | Captured screenshots (2x) |
| `media-src/recordings/` | Raw screen recordings (WebM) |
| `media-src/manifest.json` | What each asset shows, page, app commit |
| `docs/FEATURE_EVIDENCE.md` | Feature → status → evidence checklist used for every public claim |
| `previews/` | Visual direction previews (A: Pearl & Rose, B: Lavender & Plum); `node previews/build.cjs` inlines images into `previews/dist/` |

Regenerate the captures from the repository root:

```bash
npm run build && node portfolio/capture/capture.cjs
```
