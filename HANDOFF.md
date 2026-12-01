# HANDOFF: Zhen Jia portfolio (state on 2026-12-01, after the scope reset)

Read this file first, then `PROJECT_BRIEF.md` (requirements) and `MAC_SETUP.md` (installation on a Mac).
No earlier chat is needed.

> **Scope reset on 2026-12-01 (Zhen):**
> - **Cancelled:** the website visual design, the 2D and 3D life tree with all its scenes, and the website voice tour.
> - **Kept:** the character assets, the app, and all app demo and test material.
> - **Next:** OpenDesign designs the new site.
>
> Cancelled work is removed from the code and from this to-do list. It survives only in git history.

---

## ⚠️ Open items (未完成项)

| # | Item | State now | Task |
|---|---|---|---|
| 1 | **New website** | **v2 live** on https://ajwz.com.au since 2026-12-01 (main `4fffb33`), with the live AI chat switched on: unified girlish + cyberpunk dark style; multi-level two-sided mind map (`content/mindmap.json`; the ESTJ branch uses Zhen's own copy); AI avatar chat in Zhen's voice (`content/avatar.json`, 41 intents incl. PM situations such as delays, scope and conflict, scripted; **plus an optional live AI mode**: `chat-api/` Cloudflare Worker with Claude, persona generated from the site content, off until Zhen deploys it and sets `content/chat.json`, see `chat-api/README.md`) with pose-based motion (greet, smile, laptop scan, think, talk, bye) using the v3 character (wave: only the forearm and hand move) (`assets/character/`); the project page is re-themed to match. Wording marked `"draft": true` in `content/mindmap.json` and `content/avatar.json` needs Zhen's review. Routing check: `node tests/avatar-routing.cjs`. | Review the live AI chat's tone and the `"draft": true` wording |
| 2 | **Real AI translation (真实 AI 翻译)** | Claude has **never run**. The 42 s sample has real Whisper output but **mock** translation ("Translation not available"). | §9 task 1 |
| 3 | **Bella voice for app narration (Bella 配音替换)** | `voice/sample-lines.json` is now set to `af_bella`, but the EN voice-sample video was **not re-rendered** and still has the old `af_heart`. The 42 s STT sample already uses Bella. | §9 task 2 |
| 4 | **Jira and Confluence real writes (实际写入)** | The real clients only **authenticated and read** (AMDA project, AMDA space, parent page 425985). No issue has been created or updated, and no page published. | §9 task 5 |
| 5 | **Gmail** | Not set up. It must send from the Mac (SMTP plus a Gmail app password), only to Zhen's plus-aliases. | §7, §9 task 5 |
| 6 | **Full demo video and subtitles (完整视频字幕)** | The 6–8 min live demo is not recorded, and **no WebVTT exists**. The script (17 chapters, EN and ZH) is ready in `docs/FULL_DEMO_SCRIPT.md`. The 45–60 s narrated preview is not made either. | §9 tasks 5–6 |
| 7 | **PPTX / PDF (and web deck)** | Not started. | §9 task 7 |
| 8 | App branch merge | The app's `main` is `f4b194a`; the branch carries the AMDA scenario and local-Whisper UI fixes. | §9 task 3 |
| 9 | Live site replacement | Needs Zhen's separate approval. Do not push to the website `main` until then. | — |

**Removed from the to-do list (cancelled):**
- the life tree;
- 3D scenes;
- 3D character motion and placing the character in a scene;
- the guide tour and its voice re-recording;
- scene performance work.

How the character appears on the new site is now a design decision for OpenDesign. It is no longer a to-do.

---

## 1. Repositories, local paths, branches

The package unpacks to one folder, called `$ZP` below (for example `~/Projects/zhen-portfolio`).

| | Website workspace (assets, tooling, content) | App |
|---|---|---|
| Local path | **`$ZP/ajwz-website`** | **`$ZP/ai-meeting-delivery-assistant`** |
| GitHub | https://github.com/ajwz622/ajwz-website (public) | https://github.com/ajwz622/ai-meeting-delivery-assistant (private) |
| Working branch | `claude/fervent-carson-l77ir5` (cleanup done here) | `claude/fervent-carson-l77ir5` |
| `main` | Same as the working branch (website v1, deployed) | `f4b194a` |
| Uncommitted changes | None | None |
| Local tools | `$ZP/tools/tts` (Kokoro), `$ZP/tools/whisper` (Whisper); see `MAC_SETUP.md` | — |

On the branch, use `git log --oneline main..HEAD` to see the cleanup commits:
1. profile content saved;
2. character assets moved;
3. app demo assets collected;
4. cancelled features removed;
5. docs updated.

The app branch adds `62cb494`, which removes the leftover `portfolio/` folder; its videos now live in the website `assets/app-demo/`.

## 2. URLs

| What | URL | Note |
|---|---|---|
| Live site | https://ajwz.com.au | Website v1 (node map). Project page: https://ajwz.com.au/projects/ai-meeting-delivery-assistant/ . The old `/preview/*` pages are gone. |
| Deploy | Push to the website `main` | `.github/workflows/pages.yml` runs `node scripts/build-site.cjs`, and the result goes to GitHub Pages |
| Canva designs used for exports | https://canva.link/cy6sa7ueerp38l8 (sprites, avatar), https://canva.link/gdyly29kbnevx1b (pose originals), https://canva.link/1az10itnxxnyeyb (character sheet) | Export helpers only |

## 3. Directory layout and how to run each part

```
ajwz-website/
├── HANDOFF.md  PROJECT_BRIEF.md  MAC_SETUP.md  README.md
├── content/             profile.json + profile.md (verified EN/ZH copy)
├── assets/
│   ├── character/       sheet, originals, cut-outs, avatar, web sizes, README (prompts, IDs)
│   └── app-demo/        videos/ data/ audio/ narration/ screenshots/, README (true status per video)
├── capture/             Playwright recorders of the real app
├── voice/               tts.py, meeting_audio.py, sample_cut.py, narration line files
├── video/               Remotion (HomePreview, VoiceSampleEN/ZH)
├── docs/                FULL_DEMO_SCRIPT, DEMO_STORYBOARD, FEATURE_EVIDENCE, INTEGRATIONS
├── site/                index.html (CURRENT LIVE PAGE, cancelled design) + 404.html
├── scripts/             build-site.cjs
└── perf/                scroll-perf.cjs (generic probe)
```

| Part | Start |
|---|---|
| **App** | `cd "$ZP/ai-meeting-delivery-assistant" && npm ci && npm run build && npm start` → http://127.0.0.1:8787 (mock mode without `.env`). Tests: `npx vitest run` (42 pass). Dev mode: `npm run dev`. |
| **Whisper server** | `MAC_SETUP.md` §5. Listens on :8765; `GET /health` reports `ready`. |
| **Screenshots** | `cd "$ZP/ajwz-website" && node capture/capture.cjs` → `assets/app-demo/screenshots/` + `manifest.json` |
| **9-chapter walkthrough** (mock) | `node capture/walkthrough.cjs` → `media-src/recordings/walkthrough-full.mp4` (git-ignored scratch; copy keepers into `assets/app-demo/videos/`) |
| **STT sample** | Start Whisper. Run `node capture/sample-stt.cjs`, then `python3 voice/sample_cut.py` → `media-src/recordings/sample-stt.mp4` |
| **Narration / meeting audio** | `"$ZP/tools/tts/venv/bin/python" voice/tts.py <lines.json> <out_dir>`; `voice/meeting_audio.py <scenario.json> <out.wav> [--lines …] [--gap …]` |
| **Remotion videos** | `cd video && npm ci && node render.mjs HomePreview` (or `VoiceSampleEN` / `VoiceSampleZH`). It uses the committed walkthrough unless a fresh one exists. VoiceSample needs `voice/out/sample` from `voice/tts.py voice/sample-lines.json voice/out/sample`. |
| **Site build** (old live page only) | `node scripts/build-site.cjs && npx serve _site` |

## 4. Status

### Verified
- **App tests:** 42 automated tests pass (mock services). The production build and type-check pass.
- **Local Whisper medium:**
  - upload: 56 s of audio → 11 segments;
  - browser microphone: 30 s → 8 segments, with "AMDA-1" recognised in English.
- **Real Atlassian clients:** authenticated and read only. Jira: "project AMDA has 5 issue types". Confluence: space 262156 and parent 425985 reachable.
- **App fixes on the branch:**
  - the microphone and upload are now enabled in `local-whisper` mode;
  - the header shows "STT · LOCAL".

### Videos: true status
Full table: `assets/app-demo/README.md`.

| Video | Real | Mock / missing |
|---|---|---|
| `stt-sample-42s__whisper-real__translation-mock.mp4` | App UI, mic capture, **Whisper transcription** | **Translation (mock: "not available")**. No Jira, Confluence or Gmail. Not for public use. |
| `walkthrough-9ch__mock-all__text-replay.mp4` (4:44) | App UI and flow | Text replay with no audio. AI, STT, Jira, Confluence and email all mock. |
| `home-preview-26s__mock-all.mp4` | App UI | All mock. Sped up 2–9×. No voice. Live on the old home page. |
| `voice-sample-30s-{en,zh}__mock-all.mp4` | App UI | All mock. EN uses the old `af_heart` voice and the cancelled guide wording; the source is fixed but the video is not re-rendered. |

### Known problems
1. The `guide-present` cut-out has a small light patch inside the bag strap (see `assets/character/README.md`).
2. The exported character sheet is 3:2 at 3000×2000, while the original is 2:1. The edges may be slightly cropped; for the exact original, download it from Canva.
3. Whisper on CPU runs slower than real time. Recordings speed up the wait and label it.

## 5. Local tools

Install with `MAC_SETUP.md`. They are not shipped because they can be downloaded again.

| Tool | Location |
|---|---|
| Kokoro TTS | `$ZP/tools/tts/`. `voice/tts.py` finds it automatically, or set `KOKORO_DIR`. |
| Whisper | `$ZP/tools/whisper/` (`venv/`, `models/`) |
| Playwright Chromium | `npx playwright install chromium` |
| ffmpeg | `brew install ffmpeg`. `voice/sample_cut.py` picks a macOS system font, or set `FONT`. |

## 6. Asset locations

| Asset | Path |
|---|---|
| **Profile content** (EN/ZH) | `content/profile.json`, `content/profile.md` |
| **Character sheet** (approved) | `assets/character/sheet/character-sheet-v2.png` (+ `-thumb.png`); Canva `MAHcZtQMF-0` |
| **High-res originals** | `assets/character/originals/guide-wave-original.png`, `guide-present-original.png` (1584×2448) |
| **Transparent cut-outs** | `assets/character/cutouts/guide-wave.png`, `guide-present.png` |
| **Avatar** (transparent outside the circle) | `assets/character/avatar/guide-avatar.png`; web: `assets/character/web/guide-avatar-256.webp` |
| Web sizes | `assets/character/web/*.webp` |
| Prompts, Canva IDs, provenance | `assets/character/README.md` |
| **App videos** | `assets/app-demo/videos/` (file names carry the status) |
| Recording data | `assets/app-demo/data/`: sample markers and transcript, Whisper upload result, walkthrough markers |
| **Meeting audio** (synthetic) | `assets/app-demo/audio/meeting-amda-full.wav`, `meeting-amda-sample-30s.wav`, `meeting-56s-upload-test.m4a` |
| **App narration** | `assets/app-demo/narration/stt-sample/` (Bella WAVs + timings); scripts `voice/sample-stt-lines.json`, `voice/sample-lines.json` |
| **Screenshots** | `assets/app-demo/screenshots/*.png` (16, mock mode) + `manifest.json`; `screenshots/web/*.webp` |
| **Demo script and subtitle source** | `docs/FULL_DEMO_SCRIPT.md` (no `.vtt` yet) |
| Feature evidence | `docs/FEATURE_EVIDENCE.md` |
| Scenario used for the live demo | App repo `data/demo/scenarios/points-refund-amda.json` (+ `data/eval-keys/points-refund-amda.key.json`) |
| Whisper server | App repo `tools/whisper-server/` |

## 7. Integrations: moving from the cloud to the Mac

In the cloud session an **HTTPS proxy injected credentials**. None of that exists on the Mac, so reconfigure each item below. Secrets go only in the app's git-ignored `.env` or in the macOS Keychain. Never put them in git or chat.

| # | Item | Cloud (before) | Mac (now) |
|---|---|---|---|
| 1 | **Atlassian token** (Jira and Confluence) | Network secret "Atlassian API token (AMDA demo)" on the cloud environment `ajwz-portfolio`, injected for `jiazhen8023.atlassian.net`. The app used placeholder values and `NODE_USE_ENV_PROXY=1`. | Create a **new** token at id.atlassian.com → Security → API tokens (the cloud secret cannot be read back). Put `ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN` in `.env`. Do **not** set `NODE_USE_ENV_PROXY` or `NO_PROXY`. Once the Mac works, optionally delete the cloud secret and revoke the old token. |
| 2 | **Claude** (`ANTHROPIC_API_KEY`) | A cloud environment variable, never seen by a running session | `.env` (or the Keychain) plus `AI_PROVIDER=anthropic` |
| 3 | **Network** | Proxy allowlist (`download-r2.pytorch.org` was blocked) | Normal internet. On a VPN, allow `api.anthropic.com`, `*.atlassian.net`, `openaipublic.azureedge.net` and `github.com`. |
| 4 | **GitHub** | Claude GitHub app through the proxy | `gh auth login` or an SSH key with push rights to `ajwz622/*`. A push to the website `main` deploys the site. |
| 5 | **Gmail** | Not possible (no SMTP from the cloud) | `.env`: `EMAIL_MODE=smtp`, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER`, `SMTP_PASSWORD` (a Gmail app password; needs 2-step verification), `EMAIL_FROM`. Send only to Zhen's own plus-aliases. |
| 6 | **Canva** | claude.ai Canva connector | Not transferable. Use the Canva app with the IDs in `assets/character/README.md`, or OpenDesign's own Canva access. |
| 7 | **Whisper** | Cloud container | Local server; `STT_PROVIDER=local-whisper`, `STT_LOCAL_URL=http://127.0.0.1:8765` |
| 8 | **Cloud-only features** | Remote Control, computer-folder requests, scheduled wake-ups, artifacts | Not applicable on the Mac |
| 9 | **Domain and DNS** | GitHub Pages | Unchanged |

**Confirmed test scope:**
- **Jira:** project **AMDA** only.
  - **AMDA-1:** update, append only.
  - **AMDA-2:** must not change.
  - Seed label: `demo-seed`.
- **Confluence:** space **AMDA** (262156). Publish only under **Meeting Notes** (425985).
- **Email:** Zhen's Gmail plus-aliases only.
- **Approval:** every write happens only after approval inside the app.

**App `.env` for the live AMDA run.** Create it at `$ZP/ai-meeting-delivery-assistant/.env`; the variable names are documented in `.env.example`.

```bash
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=<from the Anthropic console>
STT_PROVIDER=local-whisper
STT_LOCAL_URL=http://127.0.0.1:8765
JIRA_MODE=real
CONFLUENCE_MODE=real
ATLASSIAN_EMAIL=<Atlassian account email>
ATLASSIAN_API_TOKEN=<new token>
JIRA_BASE_URL=https://jiazhen8023.atlassian.net
CONFLUENCE_BASE_URL=https://jiazhen8023.atlassian.net
JIRA_PROJECT_KEY=AMDA
CONFLUENCE_SPACE_KEY=AMDA
CONFLUENCE_PARENT_PAGE_ID=425985
EMAIL_MODE=smtp
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=<gmail address>
SMTP_PASSWORD=<gmail app password>
EMAIL_FROM="AI Meeting Assistant <gmail address>"
```

## 8. Replaced or cancelled → current

| Before | Now |
|---|---|
| Pearl & Rose site and the earlier previews | **Cancelled.** The live page is kept only until the OpenDesign site is approved. |
| 2D/3D life tree, scenes, camera route, guide tour, tour voice and trials | **Cancelled and removed** (the commit "Remove life tree, …") |
| Guide character in the page | Character assets kept in `assets/character/`; usage open |
| Voices `af_heart`, `af_emma`, `zf_xiaoyi`, blends | **`af_bella`** (EN) and **`zf_xiaoxiao`** (ZH) for app narration |
| OpenAI STT | Local Whisper medium |
| Text-only replay with mock Jira and Confluence | Synthetic meeting **audio** into the microphone; real AMDA Jira and Confluence |
| LOY-101 / LOY-130 | AMDA-1 / AMDA-2 (`points-refund-amda`) |
| 26 s silent mock preview | 45–60 s narrated preview (to make) |
| Cloud proxy credentials | Mac `.env` and Keychain (§7) |

## 9. Next tasks, in order, with how to verify each

1. **Real AI translation sample (30–45 s).**
   - Set `ANTHROPIC_API_KEY` and start Whisper.
   - Run `cd "$ZP/ajwz-website" && node capture/sample-stt.cjs && python3 voice/sample_cut.py`.
   - **Verify:**
     - in `media-src/recordings/sample-stt-markers.json`, `modes.ai` starts with "Claude";
     - in `sample-stt-transcript.json`, every segment has a translation with `status: "ok"`;
     - the badge reads "Claude translation";
     - the length is 30–45 s.
   - Copy the result into `assets/app-demo/videos/` with a status name such as `stt-sample-XXs__whisper-real__claude-translation.mp4`, then update `assets/app-demo/README.md`.
2. **Bella for the app voice sample.**
   - Run `voice/tts.py voice/sample-lines.json voice/out/sample`, then `cd video && node render.mjs VoiceSampleEN`.
   - **Verify:** listen to the result, and check that it no longer has the guide wording.
   - Replace the old file in `assets/app-demo/videos/`.
3. **Merge the app branch** after `npx vitest run` passes (42). Ask Zhen first.
4. **New website with OpenDesign.**
   - Content comes from `content/profile.*` and `PROJECT_BRIEF.md` §3.
   - Media comes from `assets/`.
   - Put the build in `scripts/build-site.cjs`, replacing `site/index.html`.
   - **Verify:**
     - every claim matches `docs/FEATURE_EVIDENCE.md`;
     - screenshots at 1280 and 390 px show no horizontal scroll;
     - `node perf/scroll-perf.cjs <url> <label>` gives about 60 fps at 4× throttle;
     - Zhen approves before anything is pushed to `main`.
5. **Full live demo (6–8 min)** against AMDA, with Gmail from the Mac, following `docs/FULL_DEMO_SCRIPT.md`.
   - **Verify through the APIs:**
     - the new AMDA issue exists;
     - AMDA-1 shows the appended text;
     - **AMDA-2 is unchanged**;
     - the page exists under 425985;
     - the emails reached the plus-aliases.
   - Update `docs/FEATURE_EVIDENCE.md`.
6. **Subtitles and preview.**
   - Write EN and ZH WebVTT from the narration timings.
   - Make the 45–60 s narrated preview.
   - **Verify:** the subtitles stay in sync at every chapter boundary.
7. **Deck, PPTX and PDF** from the same material. Before any deploy, get Zhen's approval; afterwards, check that the Actions run succeeded and the URLs return 200.

## 10. Conventions
- **Never push the website `main` without Zhen's approval.** It deploys at once.
- **Honesty rules:**
  - label every mock;
  - label every synthetic voice and AI image;
  - show every speed change;
  - quote no efficiency numbers.
- **Image prompts:** never name films or studios.
