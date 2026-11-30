/**
 * Full product walkthrough recorder — one continuous, reproducible run of the REAL application.
 *
 * Same synthetic meeting ("Points Redemption Refund"), same participants, same topic end to end:
 *  1 create & start meeting  2 live bilingual transcript  3 end & finalize  4 review outputs
 *  5 resolve question + human correction  6 Confluence  7 Jira create + update  8 owner emails  9 overview
 *
 * Modes (stated in the video): AI = mock heuristic provider; transcript = synthetic demo script replayed as
 * live text (no audio); Jira / Confluence / email = MOCK systems inside the app.
 *
 * Output: high-quality frames via Chrome screencast → ffmpeg H.264, plus chapter/step markers (seconds).
 * Usage (repo root, after `npm run build`): APP_DIR=../ai-meeting-delivery-assistant node capture/walkthrough.cjs
 */
const { chromium } = require("playwright");
const { spawn, execSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

// The app lives in its own repository. Point APP_DIR at a checkout of ajwz622/ai-meeting-delivery-assistant
// (default: a sibling folder next to this repository). Run `npm run build` there first.
const SITE = path.resolve(__dirname, "..");
const ROOT = path.resolve(process.env.APP_DIR || path.join(SITE, "../ai-meeting-delivery-assistant"));
if (!fs.existsSync(path.join(ROOT, "server/index.ts"))) throw new Error(`App checkout not found at ${ROOT}; set APP_DIR`);
const WORK = path.join(SITE, "var/walkthrough");
const FRAMES = path.join(WORK, "frames");
const OUT_DIR = path.join(SITE, "media-src/recordings");
const PORT = 8898;
const BASE = `http://127.0.0.1:${PORT}`;
const VIEW = { width: 1600, height: 1000 };
const SCALE = 1.5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const commit = execSync("git rev-parse --short HEAD", { cwd: ROOT }).toString().trim();

const markers = [];
let t0 = 0;
let chapter = 0;
const now = () => (Date.now() - t0) / 1000;
function mark(ch, label) {
  if (ch !== chapter) {
    if (markers.length) markers[markers.length - 1].end = now();
    chapter = ch;
  }
  markers.push({ chapter: ch, label, t: +now().toFixed(2) });
  console.log(`[${now().toFixed(1)}s] ch${ch} ${label}`);
}

/** Demo aid only: a visible cursor and click ripple (headless screencasts have no pointer). */
const CURSOR = () => {
  const install = () => {
    if (document.getElementById("__cur")) return;
    const c = document.createElement("div");
    c.id = "__cur";
    c.style.cssText = "position:fixed;z-index:2147483647;left:0;top:0;width:22px;height:22px;margin:-3px 0 0 -3px;pointer-events:none;transition:transform .45s cubic-bezier(.22,1,.36,1);";
    c.innerHTML = '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 2l14 8-6 1.6L8 18z" fill="#3a2430" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.body.appendChild(c);
    addEventListener("mousemove", (e) => (c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`), true);
    addEventListener("mousedown", (e) => {
      const r = document.createElement("div");
      r.style.cssText = `position:fixed;z-index:2147483646;left:${e.clientX - 18}px;top:${e.clientY - 18}px;width:36px;height:36px;border-radius:50%;border:2px solid #a8325e;pointer-events:none;animation:__rip .6s ease-out forwards`;
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 650);
    }, true);
    const s = document.createElement("style");
    s.textContent = "@keyframes __rip{from{transform:scale(.4);opacity:.9}to{transform:scale(1.6);opacity:0}}";
    document.head.appendChild(s);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
  else install();
};

async function main() {
  fs.rmSync(WORK, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  try { execSync(`kill $(lsof -t -i:${PORT}) 2>/dev/null || true`); } catch {}
  const server = spawn("npx", ["tsx", "server/index.ts"], { cwd: ROOT, env: { ...process.env, PORT: String(PORT), PUBLIC_BASE_URL: BASE, DATA_DIR: path.join(WORK, "db"), NODE_ENV: "production", AI_PROVIDER: "mock", JIRA_MODE: "mock", CONFLUENCE_MODE: "mock", EMAIL_MODE: "mock", OPENAI_API_KEY: "", ANTHROPIC_API_KEY: "" }, stdio: "ignore", detached: true });
  const browser = await chromium.launch();
  try {
    for (let i = 0; i < 60; i++) {
      try { if ((await fetch(`${BASE}/api/health`)).ok) break; } catch {}
      await sleep(500);
    }
    const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: SCALE });
    await ctx.addInitScript(CURSOR);
    await ctx.addInitScript(() => localStorage.setItem("amda.ui_lang", "en"));
    const page = await ctx.newPage();
    global.__page = page;
    const api = (method, url, body) => page.evaluate(async ([m, u, b]) => (await fetch(u, { method: m, headers: { "Content-Type": "application/json" }, body: b ? JSON.stringify(b) : undefined })).json(), [method, url, body]);

    // --- screencast ---
    const cdp = await ctx.newCDPSession(page);
    const frames = [];
    cdp.on("Page.screencastFrame", async (f) => {
      const n = frames.length;
      fs.writeFileSync(path.join(FRAMES, `f${String(n).padStart(6, "0")}.jpg`), Buffer.from(f.data, "base64"));
      frames.push(f.metadata.timestamp);
      await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    });

    // move the visible cursor smoothly to an element, then click it
    let cur = { x: 800, y: 500 };
    async function moveTo(loc) {
      await loc.scrollIntoViewIfNeeded();
      const b = await loc.boundingBox();
      const target = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      await page.mouse.move(target.x, target.y, { steps: 18 });
      cur = target;
      await sleep(250);
    }
    async function click(loc, pause = 900) {
      await moveTo(loc);
      await loc.click();
      await sleep(pause);
    }
    async function type(loc, text) {
      await click(loc, 200);
      await loc.fill("");
      await loc.pressSequentially(text, { delay: 28 });
      await sleep(400);
    }
    const tab = (name) => page.locator(`role=tab[name=/${name}/]`);
    const field = (label) => page.locator(`label:has(span.field-label:text-is("${label}"))`).locator("input,select,textarea").first();
    async function scrollBy(dy, steps = 6) {
      for (let i = 0; i < steps; i++) {
        await page.mouse.wheel(0, dy / steps);
        await sleep(60);
      }
      await sleep(700);
    }

    await page.goto(`${BASE}/#/`);
    await page.waitForSelector(".tile");
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 88, everyNthFrame: 1 });
    t0 = Date.now();
    await page.mouse.move(cur.x, cur.y);
    await sleep(1500);

    // ===== 1. Create and start the meeting =====
    mark(1, "Home: start a new meeting");
    await click(page.locator(".tile").first(), 1200);
    mark(1, "Title, date, time zone");
    await type(field("Title"), "Points Redemption Refund – Rules & Delivery Sync");
    await field("Date").fill("2026-11-18");
    await field("Start time").fill("10:00");
    await type(field("Time zone"), "Asia/Shanghai");
    mark(1, "Participants");
    for (const name of ["Emily Chen", "Wang Lei", "Priya Nair", "Li Na", "Zhao Min", "David Park"]) {
      await click(page.getByRole("checkbox", { name: new RegExp(`^${name} \\(`) }), 250);
    }
    mark(1, "Languages: bilingual live translation and outputs");
    await moveTo(field("Live translation"));
    await field("Live translation").selectOption("bilingual");
    await sleep(500);
    await field("Requirements & criteria").selectOption("bilingual");
    await sleep(700);
    await click(page.locator("button:has-text('Create meeting')"), 2000);
    mark(1, "Choose the demo source");
    await moveTo(field("Input"));
    await field("Input").selectOption("demo_replay");
    await sleep(1800);
    mark(1, "Start meeting (consent)");
    await click(page.locator("button:has-text('● Start')"), 1200);
    await sleep(1500);
    await click(page.locator("button:has-text('I confirm – start')"), 800);
    const meetingId = page.url().split("/m/")[1].split("?")[0];

    // ===== 2. Live bilingual transcript, summary, mind map =====
    mark(2, "Live: transcript + translation + summary + mind map");
    for (let i = 0; i < 400; i++) {
      const b = await api("GET", `/api/meetings/${meetingId}`);
      if (b.meeting.replay_state?.status === "done") break;
      if (i === 30) mark(2, "Code-switched speech and Chinese → English");
      if (i === 70) mark(2, "Mind map grows as items are recognised");
      await sleep(1000);
    }
    await sleep(2500);
    mark(2, "Confirm speaker identities (human step)");
    await click(tab("Actions"), 1500);
    for (let i = 0; i < 6; i++) {
      const b = page.locator("button:has-text('Confirm')").first();
      if (!(await b.count())) break;
      await click(b, 500);
    }
    await sleep(1500);

    // ===== 3. End & finalize =====
    mark(3, "End meeting & finalize");
    await click(tab("Live"), 1200);
    await click(page.locator("button:has-text('End meeting & finalize')"), 300);
    mark(3, "Processing: real job states");
    await page.waitForSelector(".ws-head >> text=Finalized", { timeout: 120000 });
    await sleep(2000);

    // ===== 4. Review outputs =====
    mark(4, "Final summary and changes since live");
    await click(tab("Summary"), 1800);
    await scrollBy(500);
    mark(4, "Final mind map");
    await page.locator(".mm-wrap").scrollIntoViewIfNeeded();
    await click(page.locator("button:has-text('Fit')"), 2500);
    await scrollBy(-1200);
    mark(4, "Decisions, actions and owners");
    await click(tab("Actions"), 2200);
    await scrollBy(450);
    await sleep(1500);
    await scrollBy(-450);
    mark(4, "Requirements and acceptance criteria");
    await click(tab("Requirements"), 2500);
    mark(4, "Open a citation: original words");
    await click(page.locator(".chip >> text=S014").first(), 3500);
    await page.keyboard.press("Escape");
    await sleep(800);

    // ===== 5. Resolve + human correction + approve =====
    mark(5, "Blocking question: 500 what?");
    const q = page.locator(".item:has(.badge:text-is('Blocking')):has-text('500')").first();
    await moveTo(q);
    await sleep(1500);
    await type(q.locator("input"), "500 = CNY, confirmed by Priya Nair (Finance)");
    await click(q.locator("button:has-text('Resolve')"), 1800);
    mark(5, "Human correction of the criterion");
    const ac = page.locator(".item:has-text('above 500 needs a finance review')").first();
    await click(ac.locator("button:has-text('✎')"), 1200);
    const ta = page.locator(".modal label:has(span.field-label:text-is('Text')) textarea");
    await click(ta, 300);
    await ta.fill("");
    await ta.pressSequentially("Any refund above 500 CNY needs a finance review.", { delay: 30 });
    await sleep(600);
    await click(page.locator(".modal button:has-text('Save')"), 2200);
    mark(5, "Updated draft: new version, other language flagged for review");
    await moveTo(page.locator(".item:has-text('above 500 CNY')").first());
    await sleep(2500);

    // ===== 6. Confluence =====
    mark(6, "Confluence preview");
    await click(tab("Confluence"), 2500);
    await scrollBy(400);
    await scrollBy(-400);
    mark(6, "Approve this version and publish");
    await click(page.locator("button:has-text('Request approval')"), 1200);
    await click(page.locator("button:has-text('Approve')").first(), 1200);
    await click(page.locator("button:has-text('Execute')").first(), 2500);
    mark(6, "Open the created page (mock Confluence)");
    const href = await page.locator(".card a[href*='/mock/confluence/']").first().getAttribute("href");
    await moveTo(page.locator(".card a[href*='/mock/confluence/']").first());
    await page.goto(href.startsWith("http") ? href : `${BASE}${href}`);
    await sleep(2500);
    await scrollBy(700, 8);
    await sleep(1200);
    await scrollBy(700, 8);
    await sleep(1500);

    // ===== 7. Jira =====
    await page.goto(`${BASE}/#/m/${meetingId}?tab=jira`);
    await sleep(2500);
    const card = (bid) => page.locator(".card", { has: page.locator(".mono", { hasText: bid }) }).first();
    mark(7, "New issue: project, type, summary, description, criteria");
    const c2 = card("REQ-002");
    await moveTo(c2.locator("text=Proposed operation"));
    await sleep(1200);
    await moveTo(c2.locator("select[aria-label='Issue type']"));
    await sleep(800);
    await moveTo(c2.locator("text=Field changes"));
    await scrollBy(350);
    mark(7, "Approve and create");
    await click(c2.locator("button:has-text('Request approval')"), 1200);
    await click(c2.locator("button:has-text('Approve')"), 1200);
    await click(c2.locator("button:has-text('Execute')"), 2600);
    const newIssue = c2.locator("tr:has-text('jira.create') a[href*='/mock/jira/']").first();
    await moveTo(newIssue);
    const newKey = await newIssue.textContent();
    mark(7, `Returned key ${newKey}: open the issue`);
    await page.goto(`${BASE}/#/mock/jira/${newKey}`);
    await sleep(2500);
    await scrollBy(500);
    await sleep(1500);
    mark(7, "Existing issue: LOY-101 matched from the meeting");
    await page.goto(`${BASE}/#/m/${meetingId}?tab=jira`);
    await sleep(2500);
    const c1 = card("REQ-001");
    await moveTo(c1.locator("text=Matching existing issues"));
    await sleep(2500);
    mark(7, "Diff: append keeps existing text");
    await moveTo(c1.locator("text=Field changes"));
    await scrollBy(300);
    await sleep(2500);
    mark(7, "Approve and update");
    await click(c1.locator("button:has-text('Request approval')"), 1200);
    await click(c1.locator("button:has-text('Approve')"), 1200);
    await click(c1.locator("button:has-text('Execute')"), 2600);
    mark(7, "Check LOY-101 after the update");
    await page.goto(`${BASE}/#/mock/jira/LOY-101`);
    await sleep(2500);
    await scrollBy(450);
    await sleep(2000);

    // ===== 8. Emails =====
    mark(8, "Owner emails with real links");
    await page.goto(`${BASE}/#/m/${meetingId}?tab=emails`);
    await sleep(3000);
    for (const name of ["Wang Lei", "David Park"]) {
      const d = page.locator(".card", { has: page.locator(`strong:text-is("${name}")`) }).first();
      mark(8, `${name}: check recipient and body`);
      await moveTo(d);
      await scrollBy(250);
      await sleep(2500);
      await click(d.locator("button:has-text('Request approval')"), 1100);
      await click(d.locator("button:has-text('Approve')"), 1100);
      await click(d.locator("button:has-text('Execute')"), 2200);
    }
    mark(8, "Sent: mock outbox");
    await page.goto(`${BASE}/#/mock/outbox`);
    await sleep(1500);
    await click(page.locator("details summary").first(), 2500);
    await scrollBy(400);
    await sleep(1500);

    // ===== 9. Overview =====
    mark(9, "Delivery overview: one meeting, every result");
    await page.goto(`${BASE}/#/m/${meetingId}?tab=overview`);
    await sleep(3000);
    await scrollBy(500);
    await sleep(2500);
    await scrollBy(-500);
    await sleep(2000);
    markers[markers.length - 1].end = now();
    await cdp.send("Page.stopScreencast");
    await sleep(500);
    await ctx.close();

    // --- encode: frame durations from screencast timestamps (variable frame rate → constant 30 fps) ---
    const list = frames.map((ts, i) => `file '${path.join(FRAMES, `f${String(i).padStart(6, "0")}.jpg`)}'\nduration ${Math.max(0.001, (frames[i + 1] ?? ts + 0.5) - ts).toFixed(4)}`).join("\n");
    fs.writeFileSync(path.join(WORK, "frames.txt"), `${list}\nfile '${path.join(FRAMES, `f${String(frames.length - 1).padStart(6, "0")}.jpg`)}'\n`);
    const shift = frames[0] - 0; // markers are relative to t0; screencast starts ~at t0
    const out = path.join(OUT_DIR, "walkthrough-full.mp4");
    execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i ${path.join(WORK, "frames.txt")} -vf "fps=30,scale=2400:1500:flags=lanczos,format=yuv420p" -c:v libx264 -preset slow -crf 20 -movflags +faststart ${out}`);
    const dur = Number(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${out}`).toString().trim());
    fs.writeFileSync(path.join(OUT_DIR, "walkthrough-markers.json"), JSON.stringify({ app_commit: commit, recorded_at: new Date().toISOString(), meeting_id: meetingId, duration_s: dur, frames: frames.length, screencast_start_epoch: shift, viewport: VIEW, scale: SCALE, modes: { ai: "mock heuristic provider", transcript: "synthetic demo script replayed as live text (no audio)", jira: "mock", confluence: "mock", email: "mock outbox" }, overlay: "Cursor and click ripple drawn by the recorder (demo aid, not part of the product UI)", markers }, null, 2));
    console.log(`video ${out} ${dur.toFixed(1)}s, ${frames.length} frames`);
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
