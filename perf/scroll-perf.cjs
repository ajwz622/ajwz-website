/**
 * Scroll performance probe (Chromium via Playwright + CDP).
 * - CPU throttled (default 4x) to approximate a mid-range laptop.
 * - Smoothly scrolls the whole page with real wheel events, then idles on the animated slide.
 * - Records: rAF frame intervals (dropped frames), long tasks (>50 ms), and a Chrome trace
 *   from which we sum Layout / Paint / Composite / style recalc time.
 * Usage: node portfolio/perf/scroll-perf.cjs <url> <label> [throttle]
 */
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
(async () => {
  const [, , url, label, thr = "4"] = process.argv;
  const out = path.join(__dirname, "results");
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ["--enable-gpu-rasterization"] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const cdp = await page.context().newCDPSession(page);
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(3500); // let entrance animations finish
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(thr) });
  await page.evaluate(() => {
    window.__frames = [];
    window.__long = [];
    let last = performance.now();
    const tick = (t) => { window.__frames.push(t - last); last = t; window.__raf = requestAnimationFrame(tick); };
    window.__raf = requestAnimationFrame(tick);
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(e.duration))).observe({ type: "longtask", buffered: false });
  });
  await browser.startTracing(page, { path: path.join(out, `${label}.trace.json`), categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "blink", "cc", "gpu"] });
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const t0 = Date.now();
  for (let y = 0; y < height; y += 120) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(16);
  }
  const scrollMs = Date.now() - t0;
  await page.waitForTimeout(3000); // idle on the slide
  await browser.stopTracing();
  const r = await page.evaluate(() => { cancelAnimationFrame(window.__raf); return { frames: window.__frames, long: window.__long }; });
  const trace = JSON.parse(fs.readFileSync(path.join(out, `${label}.trace.json`), "utf8"));
  const events = trace.traceEvents ?? trace;
  const sum = (names) => events.filter((e) => names.includes(e.name) && e.dur).reduce((a, e) => a + e.dur, 0) / 1000;
  const f = r.frames.slice(1);
  const pct = (a, p) => [...a].sort((x, y) => x - y)[Math.floor(a.length * p)] ?? 0;
  const res = {
    label, url, cpu_throttle: `${thr}x`, scroll_ms: scrollMs,
    frames: f.length,
    avg_fps: +(1000 / (f.reduce((a, b) => a + b, 0) / f.length)).toFixed(1),
    p95_frame_ms: +pct(f, 0.95).toFixed(1),
    frames_over_33ms: f.filter((x) => x > 33.4).length,
    frames_over_50ms: f.filter((x) => x > 50).length,
    long_tasks: r.long.length,
    long_task_ms_total: +r.long.reduce((a, b) => a + b, 0).toFixed(0),
    trace_ms: { layout: +sum(["Layout"]).toFixed(0), recalc_style: +sum(["UpdateLayoutTree", "RecalculateStyles"]).toFixed(0), paint: +sum(["Paint", "PaintImage", "RasterTask"]).toFixed(0), composite_layers: +sum(["UpdateLayer", "CompositeLayers", "Layerize"]).toFixed(0), image_decode: +sum(["Decode Image", "ImageDecodeTask"]).toFixed(0) },
  };
  fs.writeFileSync(path.join(out, `${label}.json`), JSON.stringify(res, null, 2));
  fs.rmSync(path.join(out, `${label}.trace.json`)); // traces are large; summaries are kept
  console.log(JSON.stringify(res));
  await browser.close();
})();
