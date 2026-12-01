// Renders a Remotion composition from the real walkthrough recording.
// Usage: node render.mjs <compositionId> [--still=<frame>]
// Inputs: ../media-src/recordings/walkthrough-full.mp4 + walkthrough-markers.json (from capture/walkthrough.cjs)
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const rec = path.join(here, "../media-src/recordings");
const id = process.argv[2] ?? "HomePreview";
const still = process.argv.find((a) => a.startsWith("--still="))?.slice(8);

fs.mkdirSync(path.join(here, "public"), { recursive: true });
// Prefer a fresh recording; otherwise use the committed copy in assets/app-demo.
const demo = path.join(here, "../assets/app-demo");
const pick = (fresh, kept) => (fs.existsSync(fresh) ? fresh : kept);
fs.copyFileSync(pick(path.join(rec, "walkthrough-full.mp4"), path.join(demo, "videos/walkthrough-9ch__mock-all__text-replay.mp4")), path.join(here, "public/walkthrough-full.mp4"));
fs.copyFileSync(pick(path.join(rec, "walkthrough-markers.json"), path.join(demo, "data/walkthrough-9ch-markers.json")), path.join(here, "src/walkthrough-markers.json"));
// Narration from voice/tts.py (python voice/tts.py voice/sample-lines.json voice/out/sample)
const narr = path.join(here, "../voice/out/sample");
if (!fs.existsSync(path.join(narr, "timings.json"))) throw new Error("Narration missing: run voice/tts.py voice/sample-lines.json voice/out/sample first (all compositions are bundled together)");
fs.mkdirSync(path.join(here, "public/sample"), { recursive: true });
for (const f of fs.readdirSync(narr)) fs.copyFileSync(path.join(narr, f), path.join(here, "public/sample", f));
fs.copyFileSync(path.join(narr, "timings.json"), path.join(here, "src/sample-timings.json"));

const browserExecutable = ["/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell", "/opt/pw-browsers/chromium"].find((p) => fs.existsSync(p)) ?? null;
const serveUrl = await bundle({ entryPoint: path.join(here, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
fs.mkdirSync(path.join(here, "out"), { recursive: true });
if (still !== undefined) {
  for (const f of still.split(",")) {
    const output = path.join(here, `out/${id}-${f}.png`);
    await renderStill({ composition, serveUrl, output, frame: Number(f), browserExecutable });
    console.log(output);
  }
} else {
  const output = path.join(here, `out/${id}.mp4`);
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 20, outputLocation: output, browserExecutable, concurrency: 4, onProgress: ({ progress }) => { const p = Math.round(progress * 100); if (p % 10 === 0 && p !== globalThis.__p) { globalThis.__p = p; console.log(`${p}%`); } } });
  console.log(`\n${output}`);
}
