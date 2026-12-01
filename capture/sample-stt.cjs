/**
 * Real 30–45 s sample: "meeting → Whisper transcription → Claude translation", recorded from the REAL app.
 *
 * What is real: the app (AMDA scenario variant), browser-microphone capture, the app's STT jobs against the
 * local Whisper server, and the translation jobs (Claude when ANTHROPIC_API_KEY is set).
 * What is synthetic: the meeting audio itself (Kokoro voices reading the scripted demo meeting; see
 * voice/meeting_audio.py). Chromium plays that file into the page as its microphone
 * (--use-file-for-fake-audio-capture), so the app captures it exactly as it would a real mic.
 *
 * Output: media-src/recordings/sample-stt-raw.mp4 (screen, real time) + sample-stt-markers.json.
 * The final cut (speed-ups while Whisper works on CPU, meeting audio, narration) is made by voice/sample_cut.py.
 *
 * Prerequisites:
 *   - Whisper server running: WHISPER_MODEL=medium python tools/whisper-server/server.py (in the app repo)
 *   - assets/app-demo/audio/meeting-amda-sample-30s.wav (committed; rebuild with
 *       python voice/meeting_audio.py <app>/data/demo/scenarios/points-refund-amda.json assets/app-demo/audio/meeting-amda-sample-30s.wav --lines 0,1,5,6,7 --gap 0.7)
 *   - ANTHROPIC_API_KEY in the environment for real translation (without it the run is labelled AI=mock and
 *     translations will be missing, because the mock provider only knows the scripted reference text).
 * Usage: APP_DIR=../ai-meeting-delivery-assistant node capture/sample-stt.cjs
 */
const { chromium } = require("playwright");
const { spawn, execSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const SITE = path.resolve(__dirname, "..");
const ROOT = path.resolve(process.env.APP_DIR || path.join(SITE, "../ai-meeting-delivery-assistant"));
if (!fs.existsSync(path.join(ROOT, "server/index.ts"))) throw new Error(`App checkout not found at ${ROOT}; set APP_DIR`);
const WORK = path.join(SITE, "var/sample-stt");
const FRAMES = path.join(WORK, "frames");
const OUT_DIR = path.join(SITE, "media-src/recordings");
const SRC_WAV = path.join(SITE, "assets/app-demo/audio/meeting-amda-sample-30s.wav");
const PORT = 8899;
const BASE = `http://127.0.0.1:${PORT}`;
const STT_URL = process.env.STT_LOCAL_URL || "http://127.0.0.1:8765";
const VIEW = { width: 1440, height: 900 };
const SCALE = 1.5;
const HAS_CLAUDE = !!process.env.ANTHROPIC_API_KEY;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const commit = execSync("git rev-parse --short HEAD", { cwd: ROOT }).toString().trim();

let t0 = 0;
const markers = [];
const now = () => (Date.now() - t0) / 1000;
const mark = (label, extra = {}) => {
  markers.push({ label, t: +now().toFixed(2), ...extra });
  console.log(`[${now().toFixed(1)}s] ${label}`);
};

async function main() {
  if (!fs.existsSync(SRC_WAV)) throw new Error(`Missing ${SRC_WAV}; build it with voice/meeting_audio.py (see header)`);
  const health = await fetch(`${STT_URL}/health`).then((r) => r.json()).catch(() => null);
  if (health?.state !== "ready") throw new Error(`Whisper server at ${STT_URL} is not ready: ${JSON.stringify(health)}`);
  fs.rmSync(WORK, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  // Chromium's fake mic wants 16-bit PCM; %noloop plays the file once.
  const micWav = path.join(WORK, "mic.wav");
  execSync(`ffmpeg -y -loglevel error -i ${SRC_WAV} -ar 48000 -ac 1 -c:a pcm_s16le ${micWav}`);

  try { execSync(`kill $(lsof -t -i:${PORT}) 2>/dev/null || true`); } catch {}
  const env = {
    ...process.env, PORT: String(PORT), PUBLIC_BASE_URL: BASE, DATA_DIR: path.join(WORK, "db"), NODE_ENV: "production",
    AI_PROVIDER: HAS_CLAUDE ? "anthropic" : "mock", STT_PROVIDER: "local-whisper", STT_LOCAL_URL: STT_URL,
    JIRA_MODE: "mock", CONFLUENCE_MODE: "mock", EMAIL_MODE: "mock", OPENAI_API_KEY: "",
  };
  const server = spawn("npx", ["tsx", "server/index.ts"], { cwd: ROOT, env, stdio: ["ignore", fs.openSync(path.join(WORK, "server.log"), "w"), fs.openSync(path.join(WORK, "server.log"), "a")], detached: true });
  const browser = await chromium.launch({
    args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-audio-capture=${micWav}%noloop`, "--autoplay-policy=no-user-gesture-required"],
  });
  try {
    for (let i = 0; i < 60; i++) {
      try { if ((await fetch(`${BASE}/api/health`)).ok) break; } catch {}
      await sleep(500);
    }
    const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: SCALE, permissions: ["microphone"] });
    await ctx.addInitScript(() => localStorage.setItem("amda.ui_lang", "en"));
    const page = await ctx.newPage();
    global.__page = page;
    const api = (url) => page.evaluate(async (u) => (await fetch(u)).json(), url);
    const field = (label) => page.locator(`label:has(span.field-label:text-is("${label}"))`).locator("input,select,textarea").first();

    const cdp = await ctx.newCDPSession(page);
    const frames = [];
    cdp.on("Page.screencastFrame", async (f) => {
      fs.writeFileSync(path.join(FRAMES, `f${String(frames.length).padStart(6, "0")}.jpg`), Buffer.from(f.data, "base64"));
      frames.push(f.metadata.timestamp);
      await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    });

    // Set up the meeting off camera; the clip starts on the capture panel.
    await page.goto(`${BASE}/#/`);
    await page.waitForSelector(".tile");
    await page.locator(".tile").first().click();
    await field("Title").fill("Points Redemption Refund – AMDA live sample");
    await field("Time zone").fill("Asia/Shanghai");
    await field("Live translation").selectOption("bilingual");
    await page.locator("button:has-text('Create meeting')").click();
    await page.waitForURL(/#\/m\//);
    const meetingId = page.url().split("/m/")[1].split("?")[0];
    await field("Input").selectOption("browser_mic");
    await sleep(1500);

    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, everyNthFrame: 1 });
    t0 = Date.now();
    await sleep(1200);
    mark("start capture (consent)");
    await page.locator("button:has-text('● Start')").click();
    await sleep(800);
    await page.locator("button:has-text('I confirm – start')").click();
    await page.waitForSelector("text=/Recording/");
    mark("mic live: meeting audio starts", { audio_start: true });

    const audioS = Number(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${micWav}`).toString().trim());
    await sleep((audioS + 9) * 1000); // let the last ~8 s chunk close
    mark("meeting audio ended; pausing capture");
    await page.locator("button:has-text('Pause')").click().catch(() => {});
    await sleep(600);
    // bring the transcript (side-by-side original | translation) to the top of the view for the rest of the clip
    await page.evaluate(() => {
      const h = [...document.querySelectorAll("h2,h3")].find((e) => e.textContent.trim().startsWith("Transcript"));
      if (h) window.scrollBy({ top: h.getBoundingClientRect().top - 90, behavior: "smooth" });
    });

    // Wait for STT and translation jobs: every segment transcribed and translated into the other language.
    let last = "";
    for (let i = 0; i < 600; i++) {
      const b = await api(`/api/meetings/${meetingId}`);
      const segs = b.segments || [];
      const translated = segs.filter((s) => Object.values(s.translations || {}).some((t) => t?.status === "ok")).length;
      const jobs = await api(`/api/meetings/${meetingId}/jobs`);
      const pending = jobs.filter((j) => ["queued", "running"].includes(j.status) && /transcribe|translate/.test(j.type)).length;
      const state = `${segs.length} segments, ${translated} translated, ${pending} pending`;
      if (state !== last) { mark(state, { segments: segs.length, translated, pending }); last = state; }
      if (segs.length && !pending && (translated === segs.length || !HAS_CLAUDE)) break;
      await sleep(1000);
    }
    await page.evaluate(() => {
      const h = [...document.querySelectorAll("h2,h3")].find((e) => e.textContent.trim().startsWith("Transcript"));
      if (h) window.scrollBy({ top: h.getBoundingClientRect().top - 90, behavior: "smooth" });
    });
    await sleep(800);
    mark("all transcribed and translated", { result: true });
    await sleep(9000);
    mark("end");
    const stopEpoch = Date.now() / 1000; // screencast sends no frames while the page is static: hold the last one until here
    await cdp.send("Page.stopScreencast");
    await sleep(300);

    const b = await api(`/api/meetings/${meetingId}`);
    fs.writeFileSync(path.join(OUT_DIR, "sample-stt-transcript.json"), JSON.stringify(b.segments, null, 2));
    const list = frames.map((ts, i) => `file '${path.join(FRAMES, `f${String(i).padStart(6, "0")}.jpg`)}'\nduration ${Math.max(0.001, (frames[i + 1] ?? stopEpoch) - ts).toFixed(4)}`).join("\n");
    fs.writeFileSync(path.join(WORK, "frames.txt"), `${list}\nfile '${path.join(FRAMES, `f${String(frames.length - 1).padStart(6, "0")}.jpg`)}'\n`);
    const out = path.join(OUT_DIR, "sample-stt-raw.mp4");
    execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i ${path.join(WORK, "frames.txt")} -vf "fps=30,scale=1920:1200:flags=lanczos,format=yuv420p" -c:v libx264 -preset slow -crf 20 -movflags +faststart ${out}`);
    const dur = Number(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${out}`).toString().trim());
    // frames[0] is the screencast epoch for t=0 (screencast starts right before t0)
    const offset = +(t0 / 1000 - frames[0]).toFixed(2);
    fs.writeFileSync(path.join(OUT_DIR, "sample-stt-markers.json"), JSON.stringify({
      app_commit: commit, recorded_at: new Date().toISOString(), meeting_id: meetingId, duration_s: dur, video_offset_s: offset,
      meeting_audio_s: audioS, viewport: VIEW, scale: SCALE,
      modes: { ai: HAS_CLAUDE ? `Claude (${process.env.AI_MODEL || "app default model"})` : "mock heuristic provider", stt: `local Whisper (${health.model || "medium"}, CPU)`, audio: "synthetic meeting voiced by Kokoro, fed to the browser as its microphone" },
      markers,
    }, null, 2));
    console.log(`video ${out} ${dur.toFixed(1)}s; ${b.segments?.length} segments`);
  } catch (e) {
    await global.__page?.screenshot({ path: path.join(WORK, "error.png") }).catch(() => {});
    throw e;
  } finally {
    await browser.close();
    try { process.kill(-server.pid, "SIGTERM"); } catch {}
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
