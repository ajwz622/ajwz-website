/**
 * Repeatable capture of REAL application screens for the portfolio, deck and video.
 *
 * - Starts the app (production build) on a fresh, throw-away database seeded only with
 *   SYNTHETIC demo data. All external services run in MOCK mode (no credentials are used).
 * - Drives the normal user interface with Playwright (no DOM manipulation of results).
 * - Writes PNG screenshots (2x) to public/media/screens, WebM recordings to
 *   media-src/recordings, and a manifest with what each asset shows.
 *
 * Usage (from repo root, after `npm run build`):  APP_DIR=../ai-meeting-delivery-assistant node capture/capture.cjs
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
const OUT = path.join(SITE, "public/media/screens");
const REC = path.join(SITE, "media-src/recordings");
const DATA = path.join(SITE, "var/capture-db");
const PORT = 8899;
const BASE = `http://127.0.0.1:${PORT}`;
const VIEW = { width: 1600, height: 1000 };
const manifest = [];
const commit = execSync("git rev-parse --short HEAD", { cwd: ROOT }).toString().trim();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function shot(page, name, shows, opts = {}) {
  const file = path.join(OUT, `${name}.png`);
  if (opts.clip) await page.screenshot({ path: file, clip: opts.clip });
  else await page.screenshot({ path: file, fullPage: Boolean(opts.full) });
  manifest.push({ file: `media/screens/${name}.png`, kind: "screenshot", page: page.url().replace(BASE, ""), ui_language: opts.lang ?? "en", shows, source: "real application UI (production build)", data: "synthetic demo data, mock external services", commit });
  console.log("  ✓", name);
}
const api = (page, method, url, body) => page.evaluate(async ([m, u, b]) => (await fetch(u, { method: m, headers: { "Content-Type": "application/json" }, body: b ? JSON.stringify(b) : undefined })).json(), [method, url, body]);

async function main() {
  fs.rmSync(DATA, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(REC, { recursive: true });
  try { execSync(`kill $(lsof -t -i:${PORT}) 2>/dev/null || true`); } catch {}
  const server = spawn("npx", ["tsx", "server/index.ts"], { cwd: ROOT, env: { ...process.env, PORT: String(PORT), DATA_DIR: DATA, NODE_ENV: "production", AI_PROVIDER: "mock", JIRA_MODE: "mock", CONFLUENCE_MODE: "mock", EMAIL_MODE: "mock", OPENAI_API_KEY: "", ANTHROPIC_API_KEY: "" }, stdio: "ignore", detached: true });
  try {
    for (let i = 0; i < 40; i++) {
      try {
        if ((await fetch(`${BASE}/api/health`)).ok) break;
      } catch {}
      await sleep(500);
    }
    const browser = await chromium.launch();

    // ---------- Recording 1: live replay of the bilingual demo meeting ----------
    console.log("recording: live replay");
    let ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, recordVideo: { dir: REC, size: VIEW } });
    let page = await ctx.newPage();
    await page.goto(`${BASE}/#/`);
    await page.evaluate(() => localStorage.setItem("amda.ui_lang", "en"));
    await page.reload();
    await page.waitForSelector(".tile");
    await sleep(1200);
    await page.click(".tile >> nth=1"); // Live demo tile
    await page.waitForSelector(".demo-banner");
    await sleep(800);
    await page.click("text=● Start");
    await sleep(700);
    await page.click("text=I confirm – start");
    await sleep(26000);
    const replayUrl = page.url();
    const replayId = replayUrl.split("/m/")[1].split("?")[0];
    await shot(page, "live-replay", "Live capture of the synthetic bilingual meeting: interim + stable segments, side-by-side translation, live summary and mind map updating");
    await page.click("text=Pause").catch(() => {});
    const v1 = page.video();
    await ctx.close();
    fs.renameSync(await v1.path(), path.join(REC, "01-live-replay.webm"));
    manifest.push({ file: "media-src/recordings/01-live-replay.webm", kind: "recording", shows: "Starting the live demo replay from the home page; transcript, translation, live summary and mind map update in real time", data: "synthetic", commit });

    // ---------- Main walkthrough on an imported copy (deterministic) ----------
    ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 2 });
    page = await ctx.newPage();
    await page.goto(`${BASE}/#/`);
    await page.evaluate(() => localStorage.setItem("amda.ui_lang", "en"));
    const m = await api(page, "POST", "/api/demo/meetings", { scenario_id: "points-refund", mode: "import" });
    await page.goto(`${BASE}/#/m/${m.id}?tab=actions`);
    await page.waitForSelector("text=Speaker identities");
    await sleep(1500);
    for (let i = 0; i < 6; i++) {
      const b = page.locator("button:has-text('Confirm')").first();
      if (!(await b.count())) break;
      await b.click();
      await sleep(500);
    }
    await sleep(2500);
    await page.goto(`${BASE}/#/m/${m.id}?tab=live`);
    await sleep(1500);
    await shot(page, "transcript-bilingual", "Transcript with original and translation side by side; code-switched Chinese/English segment S002", { clip: { x: 0, y: 330, width: 820, height: 670 } });
    await page.click("text=■ End meeting & finalize");
    await page.waitForSelector("text=Finalized", { timeout: 60000 });
    await sleep(2500);

    await page.goto(`${BASE}/#/`);
    await sleep(1500);
    await shot(page, "home", "Home page: launcher tiles, recent meetings, synthetic demo scenarios, mock-mode service badges");

    const tab = async (t) => {
      await page.goto(`${BASE}/#/m/${m.id}?tab=${t}`);
      await sleep(1800);
    };
    await tab("summary");
    await shot(page, "summary", "Final summary with discussion by topic and changes since the live version");
    await page.locator(".mm-wrap").scrollIntoViewIfNeeded();
    await page.click("text=Fit");
    await sleep(800);
    const mm = await page.locator(".mm-wrap").boundingBox();
    await shot(page, "mindmap", "Final mind map: topics, decisions, rejected/superseded items, actions, questions, conflicts and requirements", { clip: { x: mm.x - 10, y: mm.y - 70, width: mm.width + 20, height: mm.height + 80 } });

    await tab("actions");
    await shot(page, "actions-owners", "Speaker identities confirmed by a human; action items with explicit owners, pending assignment, and due dates resolved from 'next Friday / 下周五'");

    await tab("requirements");
    await shot(page, "requirements", "Requirements with Given/When/Then criteria, per-fact citations, blocking questions and conflicts");
    await page.locator(".chip >> text=S014").first().click();
    await page.waitForSelector(".drawer");
    await sleep(800);
    await shot(page, "source-drawer", "Clicking a citation opens the original segment with speaker, timestamp, translation and highlight");
    await page.keyboard.press("Escape");

    await tab("jira");
    await shot(page, "jira-candidates", "Jira candidates: LOY-101 mentioned in the meeting (update) vs LOY-130 mentioned as separate work; similarity with stated uncertainty");
    await page.locator("text=Field changes").first().scrollIntoViewIfNeeded();
    await sleep(500);
    await shot(page, "jira-diff", "Proposed update for LOY-101: description is appended (existing human content kept); validation warnings; execution blocked by a question");

    await tab("emails");
    await shot(page, "emails", "Per-recipient email drafts: different focus and language per owner; unverified recipient blocked; items waiting for an owner", { full: false });

    await tab("confluence");
    await shot(page, "confluence-preview", "Confluence page preview in storage format (mock Confluence), awaiting approval");

    // Approval flow: blocked -> resolve -> execute (REQ-001 update LOY-101)
    await tab("jira");
    const reqBtn = page.locator("button:has-text('Request approval')").first();
    await reqBtn.click();
    await sleep(700);
    await page.locator("button:has-text('Approve')").first().click();
    await sleep(700);
    await page.locator("button:has-text('Execute')").first().click();
    await sleep(1200);
    await shot(page, "execution-blocked", "Approved Jira update refused at execution: blocking open question OQ-002 must be resolved first");
    await tab("requirements");
    const q = page.locator(".item:has(.badge:text-is('Blocking'))").first();
    await q.locator("input").fill("500 means CNY – confirmed by Finance (Priya)");
    await q.locator("button:has-text('Resolve')").click();
    await sleep(1500);
    await tab("approvals");
    await page.locator("button:has-text('Execute')").first().click();
    await sleep(2500);
    await shot(page, "approvals-audit", "Approvals & results: executed Jira update, execution record, external link, audit log", { full: true });

    // Evaluation
    await page.goto(`${BASE}/#/evaluation`);
    await sleep(1000);
    await shot(page, "evaluation", "Evaluation page: manual vs AI-assisted runs, scoring definitions");

    // Chinese UI variant of requirements
    await page.evaluate(() => localStorage.setItem("amda.ui_lang", "zh"));
    await page.goto(`${BASE}/#/m/${m.id}?tab=requirements`);
    await page.reload();
    await sleep(2000);
    await shot(page, "requirements-zh", "Same requirements screen with the Simplified Chinese interface", { lang: "zh" });
    await page.evaluate(() => localStorage.setItem("amda.ui_lang", "en"));
    await ctx.close();

    // ---------- Recording 2: citation -> approval -> blocked -> resolve -> execute ----------
    console.log("recording: review & approval");
    ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, recordVideo: { dir: REC, size: VIEW } });
    page = await ctx.newPage();
    await page.goto(`${BASE}/#/`);
    await page.evaluate(() => localStorage.setItem("amda.ui_lang", "en"));
    const m2 = await api(page, "POST", "/api/demo/meetings", { scenario_id: "points-refund", mode: "import" });
    await page.goto(`${BASE}/#/m/${m2.id}?tab=actions`);
    await page.waitForSelector("text=Speaker identities");
    await sleep(1200);
    for (let i = 0; i < 6; i++) {
      const b = page.locator("button:has-text('Confirm')").first();
      if (!(await b.count())) break;
      await b.click();
      await sleep(350);
    }
    await sleep(1500);
    await page.goto(`${BASE}/#/m/${m2.id}?tab=live`);
    await sleep(1200);
    await page.click("text=■ End meeting & finalize");
    await page.waitForSelector("text=Finalized", { timeout: 60000 });
    await sleep(1500);
    await page.click("role=tab[name=/Requirements/]");
    await sleep(2500);
    await page.locator(".chip >> text=S014").first().click();
    await sleep(3500);
    await page.keyboard.press("Escape");
    await sleep(800);
    await page.mouse.wheel(0, 600);
    await sleep(2000);
    await page.mouse.wheel(0, -600);
    await page.click("role=tab[name=/Jira/]");
    await sleep(3500);
    await page.locator("button:has-text('Request approval')").first().click();
    await sleep(1200);
    await page.locator("button:has-text('Approve')").first().click();
    await sleep(1200);
    await page.locator("button:has-text('Execute')").first().click();
    await sleep(3500);
    await page.click("role=tab[name=/Requirements/]");
    await sleep(1500);
    const q2 = page.locator(".item:has(.badge:text-is('Blocking'))").first();
    await q2.locator("input").pressSequentially("500 means CNY – confirmed by Finance", { delay: 35 });
    await sleep(500);
    await q2.locator("button:has-text('Resolve')").click();
    await sleep(1500);
    await page.click("role=tab[name=/Approvals/]");
    await sleep(2000);
    await page.locator("button:has-text('Execute')").first().click();
    await sleep(4000);
    await page.click("role=tab[name=/Emails/]");
    await sleep(4000);
    await page.mouse.wheel(0, 700);
    await sleep(3000);
    const v2 = page.video();
    await ctx.close();
    fs.renameSync(await v2.path(), path.join(REC, "02-review-approve-execute.webm"));
    manifest.push({ file: "media-src/recordings/02-review-approve-execute.webm", kind: "recording", shows: "Finalize → requirements → open citation → request/approve Jira update → execution blocked → resolve question → execute → per-recipient emails", data: "synthetic", commit });

    await browser.close();
  } finally {
    try { process.kill(-server.pid, "SIGTERM"); } catch {}
  }
  fs.writeFileSync(path.join(SITE, "media-src/manifest.json"), JSON.stringify({ captured_at: new Date().toISOString(), app_commit: commit, viewport: VIEW, notes: "All screens are from the running application with synthetic demo data; Jira, Confluence, email and AI run in clearly labelled MOCK mode.", assets: manifest }, null, 2));
  console.log(`done: ${manifest.length} assets`);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
