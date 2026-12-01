# HANDOFF: Zhen Jia portfolio (state on 2026-12-01, migrated to Mac)

Read this file first. Then read `PROJECT_BRIEF.md` (the requirements) and `MAC_SETUP.md` (installation).
No earlier chat is needed. `docs/HANDOFF.md` is the old cloud-session log, kept for history only.

---

## ⚠️ Unfinished (未完成项) — read before starting

| # | Item | State | Where to start |
|---|---|---|---|
| 1 | **Bella voice replacement (Bella 配音替换)** | Approved EN voice is `af_bella`, but the 3D-tree tour narration (`prototypes/tree3d/audio/en-*.m4a`, script `voice/guide-lines.json`) and `voice/sample-lines.json` still use the old `af_heart`. ZH (`zf_xiaoxiao`) is correct. | §9 task 2 |
| 2 | **Real AI translation (真实 AI 翻译)** | Claude has **never run**. The 30–45 s sample pipeline works but was validated with mock AI only, so the recording shows "translation: NOT CONNECTED (mock)". | §9 task 1 |
| 3 | **Jira & Confluence real writes (实际写入)** | The real clients only **authenticated and read** (project AMDA, space AMDA, parent 425985). No issue has been created or updated, and no page published. | §9 task 5 |
| 4 | **Gmail** | Not set up. It must send from the Mac (SMTP + Gmail app password) to Zhen's own plus-aliases only. | §7, §9 task 5 |
| 5 | **Full demo video + subtitles (完整视频字幕)** | The 6–8 min live demo is not recorded; there is no chapter player; **no `.vtt`/`.srt` exists**. The narration text (EN/ZH, 17 chapters) is in `docs/FULL_DEMO_SCRIPT.md`. The 45–60 s narrated home preview is not made either. | §9 tasks 5–6 |
| 6 | **3D character motion (3D 人物动作)** | The guide is a **static 2D sprite** with 2 poses (wave, present) placed per station. There are no animation clips, no walking or transitions, and no rigged 3D model (that needs VRoid or Blender). | §9 task 7 |
| 7 | **PPTX / PDF (and web deck)** | Not started. | §9 task 8 |
| 8 | TPM-first full site | Not built. https://ajwz.com.au still serves the old AI-first page. | §9 task 4 |
| 9 | App branch merge | The app fixes are on branch `claude/fervent-carson-l77ir5`; the app's `main` is still `f4b194a`. | §9 task 3 |

The live site stays as it is until Zhen approves a replacement.

---

## 1. Repositories, local paths, branches

On the Mac the package unpacks to one folder (called `$ZP` below; for example `~/Projects/zhen-portfolio`):

| | Website / media | App |
|---|---|---|
| Local path | **`$ZP/ajwz-website`** | **`$ZP/ai-meeting-delivery-assistant`** |
| GitHub | https://github.com/ajwz622/ajwz-website (public) | https://github.com/ajwz622/ai-meeting-delivery-assistant (private) |
| Branch in package | `claude/fervent-carson-l77ir5` | `claude/fervent-carson-l77ir5` |
| `main` | `8c0beaf` (guide character), **deployed** | `f4b194a` |
| Branch vs main | `main` + handoff docs, high-res character PNGs and Mac portability fixes (`voice/tts.py`, `voice/sample_cut.py`). No site file changes. | `main` + AMDA scenario and the local-Whisper UI fixes (`16ad607`) |
| Uncommitted changes | None. The git-ignored media are restored into the package (§6). | None |
| Local tools | `$ZP/tools/tts` (Kokoro), `$ZP/tools/whisper` (Whisper). Install them with `MAC_SETUP.md`. | — |

The app repo also still tracks an old `portfolio/` folder from before the website split. Its `portfolio/video/public/walkthrough-full.mp4` is the 9-chapter mock walkthrough. Leave the folder alone unless Zhen agrees to clean it up.

## 2. URLs

| What | URL | Notes |
|---|---|---|
| Live home page | https://ajwz.com.au | `previews/src/pearl-rose-v2.html`. This is the old AI-first page, to be replaced (§8). |
| 3D life tree (current direction) | https://ajwz.com.au/preview/tree3d/ | Add `?debug` to expose `window.__garden` (`setStation(name, true)`). |
| 2D tree prototype | https://ajwz.com.au/preview/tree/ | Superseded |
| Review page (rounds 1–2) | https://ajwz.com.au/preview/review/ | History of options |
| Deploy | push to `ajwz-website` `main` | `.github/workflows/pages.yml` runs `node scripts/build-site.cjs` and publishes to GitHub Pages |
| Canva export design for the guide images | https://canva.link/cy6sa7ueerp38l8 | 3 pages: wave, present, avatar |

The HTTPS certificate was pending on GitHub's side on 2026-11-30.
- **Check:** open https://ajwz.com.au and look for a certificate warning.
- **Then:** enable "Enforce HTTPS" in the repo's Pages settings.

## 3. How to run each part (local)

All commands assume `MAC_SETUP.md` is done and `ZP` is set.

| Part | Where | Start |
|---|---|---|
| **Website build and preview** | `ajwz-website/scripts/build-site.cjs` → `_site/` | `cd "$ZP/ajwz-website" && node scripts/build-site.cjs && npx serve _site` |
| Current live home page | `previews/src/pearl-rose-v2.html`, media in `previews/media/` | Included in the site build |
| **3D life tree** (Three.js 0.160, vendored) | `prototypes/tree3d/`: `index.html` (UI, EN/ZH copy, tour), `scene.js` (all 3D), `img/`, `audio/` | `cd "$ZP/ajwz-website/prototypes/tree3d" && npx serve .` |
| **App** (Fastify + React + SQLite) | `ai-meeting-delivery-assistant/` | `npm ci && npm run build && npm start`, then open http://127.0.0.1:8787. Tests: `npx vitest run` (42 pass). Dev mode with hot reload: `npm run dev`. |
| **Whisper server** | `ai-meeting-delivery-assistant/tools/whisper-server/server.py` | See `MAC_SETUP.md` §5. Listens on :8765; `GET /health` should say `ready`. |
| **Screen recordings** (Playwright) | `ajwz-website/capture/`: `capture.cjs` (screenshots), `walkthrough.cjs` (9-chapter mock walkthrough), `sample-stt.cjs` (fake mic → Whisper → translation) | `cd "$ZP/ajwz-website" && node capture/<script>.cjs`. They find the app at `../ai-meeting-delivery-assistant`; build the app first. |
| **Voice** | `ajwz-website/voice/`: `tts.py` (lines JSON → WAVs + `timings.json`), `meeting_audio.py` (multi-speaker meeting) | `"$ZP/tools/tts/venv/bin/python" voice/tts.py <lines.json> <out_dir>` |
| **Video** (Remotion 4) | `ajwz-website/video/`; compositions `HomePreview`, `VoiceSampleEN` and `VoiceSampleZH` in `src/Root.tsx` | `cd "$ZP/ajwz-website/video" && node render.mjs HomePreview` → `video/out/` |
| Sample final cut (ffmpeg) | `ajwz-website/voice/sample_cut.py` | `python3 voice/sample_cut.py` → `media-src/recordings/sample-stt.mp4` |
| **Animation** | There is no separate animation project. Motion lives in three places: the camera stations and tween (`STATIONS`, `setStation` in `scene.js`); the guide's spot and pose per station (`GUIDE_AT`, `placeGuide` in `scene.js`); and the Remotion compositions. | — |
| Performance probe | `perf/scroll-perf.cjs`, results in `perf/results/`, notes in `perf/FINDINGS.md` | `node perf/scroll-perf.cjs` |

## 4. Status

### Done and verified
- **App in mock mode:** 42 automated tests pass.
- **Real Atlassian clients:** authenticated on 2026-11-30.
  - Jira: "Authenticated as Angel Jia; project AMDA has 5 issue types".
  - Confluence: space AMDA (id 262156) and parent page 425985 reachable.
  - Read only; nothing was written (see Unfinished #3).
- **Local Whisper medium:**
  - Upload: 56 s of EN/ZH became 11 segments.
  - Browser microphone: a 30 s clip became 8 segments, and "AMDA-1" was recognised in English (in Chinese it was misheard as "And the one"). The transcript is `media-src/recordings/sample-stt-transcript.json`.
- **App fixes (on the branch):**
  - The mic and the upload were disabled when `STT_PROVIDER=local-whisper`; fixed.
  - The header showed "STT · OFF" with local Whisper; it now shows "STT · LOCAL".
- **AMDA scenario variant:** `data/demo/scenarios/points-refund-amda.json` and its eval key (LOY-101 → AMDA-1, LOY-130 → AMDA-2).
- **3D life tree, deployed:**
  - scene matched to the approved reference;
  - guide avatar and 2 pose sprites;
  - Lite-mode still;
  - fixed the fallback layer that covered the canvas.
  - Measured: 55 draw calls, about 73k triangles; scene build about 1.2–1.5 s at 4× CPU throttle (software GPU).
- **Old home page:** 58.9 fps at 4× throttle.

### Known problems
1. **Old English voice:** the tree tour still uses the old voice `af_heart` (Unfinished #1).
2. **Sprite cut-outs made locally:** Canva's PNG export flattened transparency to a checkerboard, so the sprites were cut out locally. A small light patch remains inside the bag strap on `guide-present`.
3. **Style mismatch:** the character is a semi-realistic illustration and the scene is toon-shaded.
4. **Mobile hero:** the guide is small and partly behind the Lite button.
5. **Canopy look:** the canopy is still a little faceted compared with the reference.
6. **Whisper on CPU is slower than real time:** recordings speed up the wait and label the factor.

## 5. Local tools

Install them as described in `MAC_SETUP.md`. They are **not** in the package (venvs and models are re-downloadable):

| Tool | Location | Source |
|---|---|---|
| Kokoro TTS | `$ZP/tools/tts/` (`kokoro-v1.0.onnx`, `voices-v1.0.bin`, `venv/`) | GitHub release `thewh1teagle/kokoro-onnx` `model-files-v1.0`. `voice/tts.py` finds it automatically, or set `KOKORO_DIR`. |
| Whisper | `$ZP/tools/whisper/` (`venv/`, `models/medium.pt`) | `pip install torch openai-whisper`; the model downloads on the first server start |
| Playwright Chromium | managed by Playwright | `npx playwright install chromium` |
| ffmpeg | Homebrew | `brew install ffmpeg` |

## 6. Asset paths (all relative to `$ZP/ajwz-website` unless noted)

| Asset | Path | Note |
|---|---|---|
| **Character sheet (approved)** | Canva `MAHcZtQMF-0`; thumbnail `prototypes/review/media/thumb-sheet-v2.png` | Download the full-size image from Canva if needed |
| Guide avatar (web) | `prototypes/tree3d/img/guide-avatar.webp` (256 px) | |
| Guide sprites (web) | `prototypes/tree3d/img/guide-wave.webp`, `guide-present.webp` (640 px tall, alpha) | |
| **Guide high-res PNG** | `media-src/character/guide-wave-cutout.png`, `guide-present-cutout.png`, `guide-avatar.png` (about 1250 px) | Masters for new crops and sizes |
| Guide images in Canva | wave `MAHcbAzgxcE` → cut-out `MAHcbHS-zYM`; present `MAHcbKlI5Do` → cut-out `MAHcbNgcynY`; avatar `MAHcbE8nmpg` | |
| Superseded character art | sheet v1 `MAHcZQ_Tj8Y`; keyframes `MAHcZUIkhb0`, `MAHcZVATdqA`, `MAHcZnu_8rg` (thumbnails in `prototypes/review/media/`) | Do not use |
| Zhen's photo (identity reference) | Canva `MAHcZdsIZ7I` | **Never publish** |
| Scene reference | Canva `MAHcaIZAVEU` | |
| **3D model** | Procedural only: `prototypes/tree3d/scene.js`. There are no glTF, VRM or FBX files. | |
| Lite-mode still | `prototypes/tree3d/img/scene-still.webp` | Re-render after any scene change |
| **Motion** | Camera: `scene.js` `STATIONS`/`setStation`. Guide: `scene.js` `GUIDE_AT`. | No animation clips |
| **Voice: tour** | `prototypes/tree3d/audio/{en,zh}-{hero,roots,lb1,lb2,xgimi,starx,ai,how,contact}.m4a` + `timings.json`; script `voice/guide-lines.json` | EN is the old `af_heart` |
| **Voice: sample narration** | `voice/out/sample-stt/stt-{intro,mid,outro}.wav` + `timings.json` (Bella); script `voice/sample-stt-lines.json` | git-ignored; included in the package |
| Voice trials | `prototypes/review/media/voice-*.m4a`; `voice/trial*.json` | History |
| **Meeting audio** (synthetic, Kokoro) | `media-src/amda/meeting-amda-full.wav` (full AMDA meeting, about 4 min), `media-src/amda/sample-meeting.wav` (30 s) | git-ignored; included in the package |
| **Subtitles** | None yet. The EN/ZH source text is in `docs/FULL_DEMO_SCRIPT.md` and in `LINES` in `prototypes/tree3d/index.html`. | Unfinished #5 |
| **Screenshots** | `public/media/screens/*.png` (16 screens, mock mode, app `5d8c94d`; described in `media-src/manifest.json`); `previews/img/*.webp` | |
| **Recordings** | `media-src/recordings/sample-stt.mp4` (about 45 s cut) and `sample-stt-raw.mp4`, plus markers and transcript JSON | **Mock-AI validation only**: real Whisper, no translation. git-ignored; included in the package. |
| Older recordings | `previews/media/home-preview.mp4` (live, 26 s); app repo `portfolio/video/public/walkthrough-full.mp4` (9 chapters, mock) | |
| Remotion markers | `video/src/walkthrough-markers.json` | |

## 7. Integrations: cloud → Mac reconfiguration

In the cloud session, an **HTTPS proxy injected credentials**: the app ran with placeholder values and the proxy added the real token. **None of that exists on the Mac.** Each item below has to be reconfigured. Credentials go only in the app's git-ignored `.env` (copy `.env.example`), or in the macOS Keychain or a password manager. Never put them in git or chat.

| # | Item | Cloud (before) | Mac (now) |
|---|---|---|---|
| 1 | **Atlassian (Jira + Confluence) token** | Network secret "Atlassian API token (AMDA demo)" on cloud environment `ajwz-portfolio`, injected for `jiazhen8023.atlassian.net`. The app ran with placeholder `ATLASSIAN_EMAIL`/`ATLASSIAN_API_TOKEN` and `NODE_USE_ENV_PROXY=1`. | Create a **new** API token at id.atlassian.com → Security → API tokens; the cloud secret cannot be read back. Put the real `ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN` in `.env`. **Do not** set `NODE_USE_ENV_PROXY` or `NO_PROXY`. Optionally delete the cloud secret and revoke the old token once the Mac works. |
| 2 | **Claude** `ANTHROPIC_API_KEY` | An environment variable on `ajwz-portfolio`; only sessions started after it was saved could see it (it was never verified). | Put it in `.env` (or export it from the Keychain), and set `AI_PROVIDER=anthropic`. Verify with a short run (§9 task 1). Never print it. |
| 3 | **Network allowlist** | The proxy allowed only listed hosts (Canva, Atlassian, ajwz.com.au, GitHub Pages, `openaipublic.azureedge.net`, `download.pytorch.org`, package registries). `download-r2.pytorch.org` was blocked, so torch came from PyPI. | No allowlist. Normal internet. A company VPN or firewall may still need `api.anthropic.com`, `*.atlassian.net`, `openaipublic.azureedge.net` and `github.com`. |
| 4 | **GitHub** | Claude GitHub app through the proxy; pushes to the working branch. | `gh auth login` (or SSH key) with push rights to `ajwz622/*`. Pushing to `ajwz-website` `main` still deploys the live site. |
| 5 | **Gmail** | Not possible: no SMTP from the cloud. It was planned through Remote Control on the Mac. | In `.env`: `EMAIL_MODE=smtp`, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER=<Zhen's Gmail>`, `SMTP_PASSWORD=<Gmail app password>` (needs 2-step verification), `EMAIL_FROM`. Recipients: **only Zhen's own `+alias` addresses.** |
| 6 | **Canva** | The claude.ai Canva connector (generate, remove background, export through a design). | Not transferable. Use Canva directly with the media IDs in §6, or connect OpenDesign's own Canva access. Exported PNGs lose transparency: re-cut, or use Canva's own download with "transparent background". |
| 7 | **Whisper** | Server in the cloud container; the model came through the allowlist. | Local server (`MAC_SETUP.md` §5); `STT_PROVIDER=local-whisper`, `STT_LOCAL_URL=http://127.0.0.1:8765`. |
| 8 | **Cloud-only tools** | Remote Control, `request_computer_folder`, session scheduling, cloud artifacts | No longer apply |
| 9 | **Domain / DNS** | GitHub Pages and `ajwz.com.au` DNS | Unchanged (not tied to the cloud) |

**Confirmed test scope (unchanged):**
- **Jira:** project **AMDA** on `jiazhen8023.atlassian.net`.
  - **AMDA-1:** the "update existing issue" target. Updates are append-only.
  - **AMDA-2:** related; it **must not be updated**.
  - Seed label: `demo-seed`.
  - New issues go into AMDA only.
- **Confluence:** space **AMDA** (id 262156); publish only under the parent page **Meeting Notes** (425985).
- **Email:** Zhen's Gmail plus-aliases only.
- **Approval:** every write happens only after approval inside the app.
- **Public site:** recordings only. The live connection stays local.

**App `.env` for the live AMDA run** (in `$ZP/ai-meeting-delivery-assistant/.env`; values in `<>` are yours):

```bash
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=<from Anthropic console>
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

The full list of variable names, with defaults, is the app's `.env.example`.

## 8. Replaced plans → current plan

| Replaced | Use now |
|---|---|
| AI-product-first home page (`pearl-rose-v2`, still live) | TPM-first site with the life tree (`PROJECT_BRIEF.md` §4) |
| 2D SVG tree (`prototypes/tree/`) | 3D tree `prototypes/tree3d/` |
| First 3D garden (rose palette, pond, petals) | Reference-style scene (`MAHcaIZAVEU`), the current `scene.js` |
| Character sheet v1 (`MAHcZQ_Tj8Y`) and round-1 keyframes | Sheet v2 **`MAHcZtQMF-0`** and the generated poses |
| CSS placeholder avatar | `img/guide-avatar.webp` |
| Voices `af_heart`, `af_emma`, `zf_xiaoyi`, Heart+Nova blend | **`af_bella`** (EN), **`zf_xiaoxiao`** (ZH) |
| OpenAI transcription | Local Whisper medium |
| Text-only demo replay; mock Jira and Confluence | Synthetic meeting audio fed to the mic; real AMDA Jira and Confluence |
| `LOY-101` / `LOY-130` | Scenario `points-refund-amda`: **AMDA-1** / **AMDA-2** |
| 26 s home preview at 2–9×, no voice | 45–60 s narrated preview, footage ≤2×, speed labelled |
| Jira project KAN; SMTP from the cloud | Project AMDA; Gmail SMTP from the Mac |
| Cloud proxy credentials | Local `.env` and Keychain (§7) |

## 9. Next tasks (in order), with how to verify each

1. **Real AI translation sample (30–45 s).**
   - Start Whisper.
   - Put `ANTHROPIC_API_KEY` in `.env`, or export it in the shell that runs the recorder. The recorder passes the environment through to the app it starts.
   - Run `cd "$ZP/ajwz-website" && node capture/sample-stt.cjs && python3 voice/sample_cut.py`.
   - **Verify:**
     - `media-src/recordings/sample-stt-markers.json` has a `modes.ai` that starts with "Claude";
     - every segment in `sample-stt-transcript.json` has a translation with `status: "ok"`;
     - the on-video badge reads "Claude translation";
     - the length is 30–45 s.
2. **Re-voice the tour in Bella.**
   - Set `"voice": "af_bella"` for the EN lines in `voice/guide-lines.json` and in `voice/sample-lines.json`.
   - Run `tts.py` into a temporary folder.
   - Convert to m4a: `ffmpeg -i x.wav -c:a aac -b:a 96k prototypes/tree3d/audio/en-<id>.m4a`.
   - Update the EN durations in `prototypes/tree3d/audio/timings.json`.
   - **Verify:** listen to every line in the tree tour, and check that `timings.json` changed.
3. **Merge the app branch** after `npx vitest run` passes. Ask Zhen first.
4. **TPM-first site** (`PROJECT_BRIEF.md` §4).
   - **Verify:**
     - every claim maps to `docs/FEATURE_EVIDENCE.md`;
     - Playwright screenshots at 1280 and 390 px show no horizontal scroll;
     - `node perf/scroll-perf.cjs` gives about 60 fps at 4× throttle;
     - Zhen approves before anything is pushed to `main`.
5. **Full live demo (6–8 min)** following `docs/FULL_DEMO_SCRIPT.md`, against AMDA, with Gmail from the Mac.
   - **Verify through the APIs:**
     - the new AMDA issue exists;
     - AMDA-1 shows the appended text;
     - **AMDA-2 is unchanged**;
     - the page exists under 425985;
     - the emails arrived at the plus-aliases.
6. **Subtitles, player and home preview.**
   - WebVTT in EN and ZH, timed from the narration `timings.json`.
   - A chapter player.
   - The 45–60 s preview (chapters 2–4, 11–12, 14 and 17).
   - **Verify:** the subtitles stay in sync on every chapter boundary.
7. **Character motion and polish.**
   - More poses from `MAHcZtQMF-0` (Canva).
   - Simple motion: idle bob, pose cross-fade, and walking between stations by tweening `guide.position`.
   - Optionally a VRoid or Blender rigged model.
   - Fix the mobile placement.
   - **Verify:** screenshots of every station at 1280 and 390 px, and frame rate unchanged.
8. **Deck, then PPTX and PDF.** Final check; deploy only after Zhen approves. After deploying, check that the GitHub Actions run succeeded and the URLs return 200.

## 10. Conventions

- **Deploying:** a push to the website `main` is live within about a minute. Always ask Zhen first.
- **Honesty rules:** every mock is labelled MOCK, every synthetic voice is labelled as AI-generated, every speed change is shown on screen, and no efficiency numbers are quoted (`docs/FEATURE_EVIDENCE.md`).
- **Image prompts:** no film or studio names; the reference's flying character is never included.
