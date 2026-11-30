# Scroll performance findings (previews v1)

Method: `node portfolio/perf/scroll-perf.cjs <url> <label> 4` — headless Chromium (Playwright), viewport 1440×900,
**CPU throttled 4×**, page scrolled top→bottom with real wheel events (120 px / 16 ms), then 3 s idle on the slide.
Metrics: rAF frame intervals (fps, p95, frames >33/50 ms), Long Tasks API, Chrome trace sums.
Headless Chromium rasterises in software, so absolute numbers are pessimistic; the *relative* effect of each change is what matters.
Each feature was switched off on its own ("ablation") to attribute cost instead of guessing.

## Pearl & Rose v1
| Variant | avg fps | p95 frame | frames >50 ms |
|---|---|---|---|
| as shipped | **7.4** | 216.7 ms | 87 / 92 |
| without rotating blended sheen | 11.4 | 116.7 ms | 100 |
| without blurred drifting blobs | 53.1 | 33.3 ms | 1 |
| without ambient layer (blobs + sheen) | **58.6** | 16.8 ms | 1 |
| + no nav backdrop blur | 59.0 | 16.8 ms | 1 |
| + no large shadows | 59.3 | 16.8 ms | 0 |

Cause: three viewport-sized elements with `filter: blur(70px)` animated continuously (each frame re-rasterises the blur),
plus a full-screen conic gradient rotating under `mix-blend-mode: soft-light`. Long tasks: none — the cost is raster/compositing, not JavaScript.

## Lavender & Plum v1
| Variant | avg fps | p95 frame | frames >33 ms |
|---|---|---|---|
| as shipped | **45.2** | 50.1 ms | 38 |
| without animated hero glow | 46.6 | 50 ms | 40 |
| without per-frame layer transform JS | 44.5 | 50.1 ms | 42 |
| without nav backdrop blur | 46.3 | 50 ms | 36 |
| without `filter: blur(2px)` on out-of-focus screenshots | 56.1 | 33.3 ms | 7 |
| all of the above | **57.8** | 16.8 ms | 3 |

Cause: CSS filters on large, transitioning image layers; secondary: per-frame `getComputedStyle` + transform writes in the scroll handler.

## Rules applied to the final build
1. No animated `filter: blur()` and no animated `backdrop-filter`. Soft light comes from **static, pre-blurred gradients** (radial gradients, never re-blurred); motion, if any, is `transform`/`opacity` on small layers and pauses off-screen.
2. No full-viewport `mix-blend-mode` layers.
3. Screens out of focus fade/scale only (opacity/transform), never filter.
4. Scroll handlers: one rAF-coalesced read per frame; writes only when the step changes; no layout reads after writes.
5. Animations run only while their section is visible (IntersectionObserver), are cancelled on exit, and honour `prefers-reduced-motion`.
6. Video and heavy images load on demand (`preload="none"`, `loading="lazy"`, sized `width/height`), one playing video at a time.

## After: Pearl & Rose v2 (`previews/src/pearl-rose-v2.html`)
The method is the same as above: the same script, 1440×900 viewport and 4× CPU throttle, scrolling the whole page with the wheel. The hero video plays while it is visible, and the information-flow section runs its step transitions and citation-link drawing during the scroll.

| Page | avg fps | p95 frame | frames >33 ms | frames >50 ms | long tasks |
|---|---|---|---|---|---|
| Pearl & Rose v1 (before) | 7.4 | 216.7 ms | 87 | 87 | 0 |
| **Pearl & Rose v2 (after)** | **58.9** | **16.8 ms** | 2 | 0 | 0 |
| Pearl & Rose v2, 6× throttle (stress) | 54.7 | 33.3 ms | 7 | 2 | 0 |

Trace time during the scroll (ms), v1 → v2:
- layout: 24 → 21
- style: 122 → 152
- paint: 278 → 251
- composite: 43 → 77
- image decode: 78 → 0

Style and composite time rose a little. That comes from the sticky board and the video layer, and stays well inside the frame budget.

What changed in v2, by rule:
1. There are no `filter: blur()`, `backdrop-filter` or `mix-blend-mode` declarations anywhere. The hero light is two static radial gradients.
2. The flow section has no scroll listener. An IntersectionObserver detects step changes, and layout is read (`getBoundingClientRect`) only on a step change or a resize, inside one rAF.
3. The shared-element "travel" uses a Web Animations API transform/opacity animation on one small element. Citation links are a single small SVG animated with `stroke-dashoffset`.
4. The video plays only while it is at least 25% visible. Sections that are off-screen get `.paused`, which stops their CSS animations. `prefers-reduced-motion` disables motion and autoplay.
5. Only one video is on the page. The poster is a 23 KB WebP, and the video is 2 MB (1440×900, H.264 CRF 25, faststart).
