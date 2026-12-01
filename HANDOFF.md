# HANDOFF: Zhen Jia portfolio (state on 2026-12-01)

Read this file first, then `PROJECT_BRIEF.md` (the requirements). Together they cover everything; no
earlier chat is needed. `docs/HANDOFF.md` is the older session log, kept for history.

---

## 1. Repositories, paths, branches

| | Website / media (this repo) | App |
|---|---|---|
| Local absolute path (cloud container) | **`/home/user/ajwz-website`** | **`/home/user/ai-meeting-delivery-assistant`** |
| GitHub | https://github.com/ajwz622/ajwz-website (public) | https://github.com/ajwz622/ai-meeting-delivery-assistant (private) |
| Default branch | `main` (push = deploy) | `main` |
| Working branch | `claude/fervent-carson-l77ir5` | `claude/fervent-carson-l77ir5` |
| Latest commit | Working branch: this handoff commit (`git log -1`). `main` = `8c0beaf` (guide character, deployed). The working branch is `main` plus the handoff docs and character PNGs; it changes no site files. | Working branch `16ad607` (AMDA scenario and local-Whisper UI fixes). **Not merged:** `main` is still `f4b194a`. |
| Uncommitted changes | None after the handoff commit. Generated, git-ignored files exist locally (see §6). | None |

- **Layout:** clone both side by side. The capture scripts find the app through `APP_DIR=../ai-meeting-delivery-assistant`.
- **Ephemeral container:** the container under `/home/user` is a temporary cloud machine. Anything not pushed to GitHub, including `/home/user/tts` and `/home/user/whisper`, is lost when it is recycled. §5 shows how to rebuild them.

## 2. URLs

| What | URL | Notes |
|---|---|---|
| Live home page | https://ajwz.com.au | `previews/src/pearl-rose-v2.html`. This is the **old AI-first page** and is to be replaced (§8). |
| 3D life tree, new scene and guide character | https://ajwz.com.au/preview/tree3d/ | Current direction. Add `?debug` to expose `window.__garden`. |
| 2D tree prototype | https://ajwz.com.au/preview/tree/ | Superseded by tree3d |
| Review page, rounds 1–2 | https://ajwz.com.au/preview/review/ | Holds the history of options; see §8 for what was chosen |
| GitHub Pages workflow | `.github/workflows/pages.yml` | Runs `node scripts/build-site.cjs`, which builds `_site/` and deploys |
| Canva export design (guide images) | https://canva.link/cy6sa7ueerp38l8 | 3 pages: wave, present, avatar |

The HTTPS certificate for `ajwz.com.au` was pending on GitHub's side on 2026-11-30; see `docs/AUDIT-2026-11-30.md` §1.
**To check:** open https://ajwz.com.au and confirm there is no certificate warning, then enable "Enforce HTTPS" in the repo Pages settings.

## 3. Directories and how to run each part

| Part | Directory | Run |
|---|---|---|
| **Website build** | `scripts/build-site.cjs` → `_site/` | `cd /home/user/ajwz-website && node scripts/build-site.cjs && npx serve _site` |
| Home page (current live) | `previews/src/pearl-rose-v2.html`, media in `previews/media/` | Open the file, or `node previews/build.cjs` for single-file versions in `previews/dist/` |
| **3D life tree** (Three.js 0.160, self-hosted in `vendor/`) | `prototypes/tree3d/`: `index.html` (UI, copy EN/ZH, tour), `scene.js` (all 3D), `img/`, `audio/` | Static. Serve the folder with any static server and open `index.html`. ES modules need http, not `file://`. |
| **App** (Fastify, React, SQLite) | `/home/user/ai-meeting-delivery-assistant` | `npm install && npm run build && npm start`. The UI is at http://127.0.0.1:8787. Without keys everything runs in labelled MOCK mode. Tests: `npx vitest run` (42 pass). |
| Local Whisper server | app `tools/whisper-server/server.py` | `WHISPER_MODEL=medium WHISPER_DIR=/home/user/whisper/models /home/user/whisper/venv/bin/python server.py`. It listens on :8765; `GET /health` should report `state: ready`. |
| **Screen recordings** | `capture/capture.cjs` (screenshots), `capture/walkthrough.cjs` (9-chapter mock walkthrough), `capture/sample-stt.cjs` (real mic → Whisper → translation sample) | `APP_DIR=../ai-meeting-delivery-assistant node capture/<script>.cjs` (build the app first) |
| **Voice / TTS** | `voice/tts.py` (lines JSON → WAVs + `timings.json`), `voice/meeting_audio.py` (multi-speaker meeting) | `/home/user/tts/venv/bin/python voice/tts.py <lines.json> <out_dir>` |
| **Video (Remotion 4)** | `video/`: `src/Root.tsx` has the compositions `HomePreview`, `VoiceSampleEN` and `VoiceSampleZH` | `cd video && npm install && node render.mjs HomePreview` → `video/out/` |
| Sample final cut (ffmpeg) | `voice/sample_cut.py` | `python3 voice/sample_cut.py` → `media-src/recordings/sample-stt.mp4` |
| **Animation** | No separate animation project yet. Motion lives in three places: (1) the camera stations and tween in `scene.js` (`STATIONS`, `setStation`); (2) the guide sprite placement (`GUIDE_AT` and `placeGuide` in `scene.js`); (3) Remotion compositions in `video/src/`. | — |
| Performance probe | `perf/scroll-perf.cjs`, results in `perf/results/`, findings in `perf/FINDINGS.md` | `node perf/scroll-perf.cjs` |

## 4. Status

### Done and verified
- **App, mock mode:** 42 automated tests pass. Real Jira and Confluence clients authenticated against AMDA (2026-11-30): "Authenticated as Angel Jia; project AMDA has 5 issue types"; space AMDA and parent 425985 reachable. **No issue or page has been created live yet.**
- **Local Whisper medium:**
  - upload path: 56 s of EN/ZH became 11 segments in 105 s on 4 CPU cores;
  - **browser-mic path** (2026-11-30): a 30 s clip became 8 segments, and "AMDA-1" was recognised in English. In Chinese it was misheard as "And the one". The transcript is in `media-src/recordings/sample-stt-transcript.json`.
- **App fixes on the working branch, not merged:**
  - mic capture and upload were disabled when `STT_PROVIDER=local-whisper`;
  - the header now shows "STT · LOCAL" instead of "OFF".
- **AMDA scenario variant:** `data/demo/scenarios/points-refund-amda.json` and the eval key (LOY-101 → AMDA-1, LOY-130 → AMDA-2).
- **3D life tree, deployed:**
  - new scene to the approved reference (giant tree, root arch over a stream, stone steps, lantern house, seaside town, clouds, dappled light, toon shading);
  - guide character (avatar plus wave and present sprites);
  - Lite-mode still;
  - fixed a bug where the fallback layer always covered the canvas.
  - Measured: 55 draw calls, about 73k triangles; scene build about 1.2–1.5 s main thread at 4× CPU throttle (SwiftShader, no GPU).
- **Scroll performance:** the v2 home page measured 58.9 fps at 4× throttle.

### Built, not finished
- **30–45 s real sample:** the pipeline works end to end, but only with **mock AI**, so translations show "unavailable" and the badge says "translation: NOT CONNECTED (mock)". It needs `ANTHROPIC_API_KEY` in the session (§7).
- **Full demo narration:** 17 chapters, EN and ZH, in `docs/FULL_DEMO_SCRIPT.md`. Not recorded with live services.

### Not started
- The full TPM-first site (STAR, ESTJ, AI functions 1–14, contact) replacing the live home page.
- The full live demo recording (6–8 min), the chapter player and EN and ZH **subtitles**: no `.vtt` or `.srt` exists yet.
- The 45–60 s narrated home preview.
- The deck, PPTX and PDF.
- More guide poses; a true 3D character model.
- The Gmail live run.

### Known problems
1. **Claude has not been verified:** the key is set on the environment, but the 2026-11-30 session started without it.
2. **Old voices in the tree tour:** the tour narration (`prototypes/tree3d/audio/*.m4a`, from `voice/guide-lines.json`) and `voice/sample-lines.json` still use **`af_heart`**. The approved English voice is **`af_bella`**. Regenerate both (§9).
3. **Cut-out remnant:** the guide sprites were cut out locally, because the Canva export flattened transparency to a checkerboard. A small light patch remains inside the bag strap on `guide-present`.
4. **Style mismatch:** the character is semi-realistic illustration; the scene is toon-shaded. Zhen may want the two styles closer.
5. **Mobile hero:** the guide sprite is small and partly behind the Lite button.
6. **Canopy look:** the canopy is still somewhat faceted/blobby compared with the reference.
7. **Slow Whisper:** Whisper on CPU is about 3–6× slower than real time. Recordings speed up the wait, and label the speed.
8. **Live home page:** https://ajwz.com.au is still the old AI-first page.

## 5. Local tools outside the repo (rebuild after a container reset)

```bash
python3 -m venv /home/user/tts/venv && /home/user/tts/venv/bin/pip install kokoro-onnx soundfile "misaki[zh]"
```

```bash
cd /home/user/tts && curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx && curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```

```bash
python3 -m venv /home/user/whisper/venv && /home/user/whisper/venv/bin/pip install torch openai-whisper
```

- **Kokoro:** do not install `misaki[en]`; it fails to build spaCy.
- **PyTorch:** install it from PyPI as above. The CPU index redirects to `download-r2.pytorch.org`, which this environment's network blocks.
- **Whisper model:** about 1.5 GB, downloaded on first start from `openaipublic.azureedge.net`, which is allowed.

## 6. Asset paths

| Asset | Path | In git? |
|---|---|---|
| **Character sheet (approved)** | Canva `MAHcZtQMF-0`; thumbnail `prototypes/review/media/thumb-sheet-v2.png` | thumbnail only |
| Guide avatar (web) | `prototypes/tree3d/img/guide-avatar.webp` (256 px) | yes |
| Guide sprites (web) | `prototypes/tree3d/img/guide-wave.webp`, `guide-present.webp` (640 px tall, alpha) | yes |
| Guide high-res PNGs | `media-src/character/guide-wave-cutout.png`, `guide-present-cutout.png`, `guide-avatar.png` (about 1250 px) | yes |
| Guide originals in Canva | wave `MAHcbAzgxcE` → cut-out `MAHcbHS-zYM`; present `MAHcbKlI5Do` → cut-out `MAHcbNgcynY`; avatar `MAHcbE8nmpg` | Canva |
| Superseded character art | sheet v1 `MAHcZQ_Tj8Y`; keyframes `MAHcZUIkhb0`, `MAHcZVATdqA`, `MAHcZnu_8rg` (thumbnails in `prototypes/review/media/`) | thumbnails |
| Zhen's photo (identity reference) | Canva `MAHcZdsIZ7I`. **Never publish.** | no |
| Scene reference | Canva `MAHcaIZAVEU` | no |
| **3D model** | Procedural Three.js only: `prototypes/tree3d/scene.js`. No glTF, VRM or FBX files exist. | yes |
| Lite still | `prototypes/tree3d/img/scene-still.webp` (re-render with a screenshot of the canvas, UI hidden) | yes |
| **Motion** | Camera stations and tween: `scene.js` `STATIONS`/`setStation`. Guide spots and poses: `scene.js` `GUIDE_AT`. No character animation clips exist. | yes |
| **Voice: tour narration** | `prototypes/tree3d/audio/{en,zh}-{hero,roots,lb1,lb2,xgimi,starx,ai,how,contact}.m4a` + `timings.json`; script `voice/guide-lines.json` (**EN uses old `af_heart`**) | yes |
| Voice: sample narration | `voice/sample-stt-lines.json` (Bella) → `voice/out/sample-stt/*.wav` | script yes, WAV no |
| Voice trials | `prototypes/review/media/voice-*.m4a`; `voice/trial*.json` | yes |
| Meeting audio (synthetic) | `media-src/amda/meeting-amda-full.wav`, `media-src/amda/sample-meeting.wav` (built by `voice/meeting_audio.py`) | no (regenerate) |
| **Subtitles** | None yet. EN and ZH text is in `docs/FULL_DEMO_SCRIPT.md` and in `LINES` in `prototypes/tree3d/index.html`. | — |
| **Screenshots** | `public/media/screens/*.png` (16 screens, mock mode, app `5d8c94d`; described in `media-src/manifest.json`); site previews `previews/img/*.webp` | yes |
| **Recordings** | `media-src/recordings/`: `sample-stt-raw.mp4`, `sample-stt.mp4` (**mock-AI validation cut**), markers and transcript JSON. The walkthrough comes from `capture/walkthrough.cjs` → `walkthrough-full.mp4`. | no (git-ignored, regenerate) |
| Home preview video (live) | `previews/media/home-preview.mp4` + poster | yes |
| Remotion markers | `video/src/walkthrough-markers.json` | yes |

## 7. Integrations and environment

Credentials are never in code, `.env` files in git, or chat.

| System | State | Scope Zhen confirmed |
|---|---|---|
| **Jira** `jiazhen8023.atlassian.net` | The real client authenticated. Project **AMDA**; seed issues **AMDA-1** (to be updated by the demo) and **AMDA-2** (related, must not be updated); label `demo-seed`. | Create and update only in project AMDA, only after in-app approval |
| **Confluence** | Real client reached space **AMDA** (id 262156), parent **Meeting Notes** 425985 | Publish only under that parent page |
| **Gmail** | Not set up. It has to be recorded on Zhen's Mac (Remote Control → `list_computer_folders` / `request_computer_folder`). SMTP cannot leave this container. | Zhen's own Gmail plus-aliases only |
| **Whisper** | Local medium on CPU, verified (§4) | Local only; no audio leaves the machine |
| **Claude** | **Not verified.** The key is saved on the environment, but only a session started after it was saved sees it. | Translation, summary and extraction for synthetic demo data |
| **Canva** | Connected; AI image credits restored on 2026-11-30. To get files out, place the media in a design and run `export-design` (PNG); assets cannot be exported directly. Exported PNGs lose transparency: re-cut them locally. | Zhen's account |

**Where configuration lives:** cloud environment **`ajwz-portfolio`** (claude.ai → environment settings).
- **Network secret:** "Atlassian API token (AMDA demo)" for host `jiazhen8023.atlassian.net`. The proxy injects it, so the app runs with **placeholder** `ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN` and `NODE_USE_ENV_PROXY=1 NO_PROXY=localhost,127.0.0.1`.
- **Environment variable:** `ANTHROPIC_API_KEY`. Check it with `[ -n "$ANTHROPIC_API_KEY" ]`; never print it. Network secrets cannot be used for `api.anthropic.com`.
- **Allowed hosts:**
  - `www.canva.com`, `export-download.canva.com`;
  - `jiazhen8023.atlassian.net`;
  - `ajwz.com.au`, `www.ajwz.com.au`, `ajwz622.github.io`;
  - `openaipublic.azureedge.net`, `download.pytorch.org`;
  - package registries.

**App environment variable names** (the template is the app's `.env.example`; `.env` is git-ignored):

| Group | Variables |
|---|---|
| Server | `HOST`, `PORT`, `DATA_DIR`, `APP_ACCESS_TOKEN`, `PUBLIC_BASE_URL` |
| AI | `AI_PROVIDER` (`anthropic` or `mock`), `ANTHROPIC_API_KEY`, `AI_MODEL`, `AI_EFFORT`, `AI_TIMEOUT_MS`, `AI_MAX_ATTEMPTS`, `ANALYSIS_CHUNK_SEGMENTS` |
| STT | `STT_PROVIDER` (`local-whisper` or `openai`), `STT_LOCAL_URL` (default `http://127.0.0.1:8765`), `WHISPER_MODEL`, `STT_MODEL`, `OPENAI_API_KEY` (unused), `KEEP_AUDIO` |
| Atlassian | `JIRA_MODE`, `CONFLUENCE_MODE` (`real` or `mock`), `ATLASSIAN_EMAIL`, `ATLASSIAN_API_TOKEN` (placeholders; the proxy injects the real one), `JIRA_BASE_URL`, `JIRA_PROJECT_KEY`, `JIRA_AC_FIELD`, `CONFLUENCE_BASE_URL`, `CONFLUENCE_SPACE_KEY`, `CONFLUENCE_PARENT_PAGE_ID` |
| Email | `EMAIL_MODE`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` |

Live AMDA run:

```bash
JIRA_MODE=real CONFLUENCE_MODE=real JIRA_BASE_URL=https://jiazhen8023.atlassian.net CONFLUENCE_BASE_URL=https://jiazhen8023.atlassian.net JIRA_PROJECT_KEY=AMDA CONFLUENCE_SPACE_KEY=AMDA CONFLUENCE_PARENT_PAGE_ID=425985 ATLASSIAN_EMAIL=placeholder@example.com ATLASSIAN_API_TOKEN=placeholder NODE_USE_ENV_PROXY=1 NO_PROXY=localhost,127.0.0.1 AI_PROVIDER=anthropic STT_PROVIDER=local-whisper npm start
```

## 8. Replaced plans → what to use now

| Replaced | Use now |
|---|---|
| AI-product-first home page (`pearl-rose-v2`, live now) | TPM-first site with the life tree (`PROJECT_BRIEF.md` §4). The AI tool is a case study. |
| 2D SVG tree (`prototypes/tree/`) | 3D tree `prototypes/tree3d/` |
| First 3D garden (rose palette, pond, petals) | Reference-style scene (`MAHcaIZAVEU`), the current `scene.js` |
| Character sheet v1 (pearl-white tweed jacket, `MAHcZQ_Tj8Y`) and the round-1 keyframes | Sheet v2 **`MAHcZtQMF-0`** (pink cardigan, black tweed skirt, black bow) and the generated poses |
| CSS placeholder avatar ("Guide art pending") | `img/guide-avatar.webp` |
| Voices `af_heart`, `af_emma`, `zf_xiaoyi`, and the Heart+Nova blend | **`af_bella`** (EN), **`zf_xiaoxiao`** (ZH) |
| OpenAI transcription | Local Whisper medium (`STT_PROVIDER=local-whisper`) |
| Demo replay as text (no audio), Jira/Confluence mock | Synthetic meeting **audio** played into the mic; real AMDA Jira and Confluence |
| `LOY-101` / `LOY-130` in the live demo | `points-refund-amda` scenario: **AMDA-1** / **AMDA-2** |
| 26 s home preview at 2–9× with no voice | 45–60 s narrated preview; footage ≤2× and every speed labelled |
| Jira project KAN, SMTP from the container | Project AMDA; Gmail recorded on Zhen's Mac |

## 9. Next tasks, in order, with how to verify each

1. **Finish the 30–45 s real sample**, in a session where `ANTHROPIC_API_KEY` is set.
   - First merge or check out the app branch `claude/fervent-carson-l77ir5`, because it has the local-Whisper UI fix.
   - Rebuild the tools (§5) and start Whisper.
   - Generate the clip: `/home/user/tts/venv/bin/python voice/meeting_audio.py ../ai-meeting-delivery-assistant/data/demo/scenarios/points-refund-amda.json media-src/amda/sample-meeting.wav --lines 0,1,5,6,7 --gap 0.7`
   - Generate the narration: `/home/user/tts/venv/bin/python voice/tts.py voice/sample-stt-lines.json voice/out/sample-stt`
   - Record: `APP_DIR=../ai-meeting-delivery-assistant node capture/sample-stt.cjs`
   - Cut: `python3 voice/sample_cut.py`
   - **Verify:**
     - `sample-stt-markers.json` shows `modes.ai` starting with "Claude";
     - every segment in `sample-stt-transcript.json` has a translation with `status: "ok"`;
     - the badge reads "Claude translation";
     - the length is 30–45 s.
2. **Re-voice the tree tour in Bella:**
   - set `voice` to `af_bella` for EN in `voice/guide-lines.json`;
   - regenerate;
   - convert to m4a in `prototypes/tree3d/audio/` and update `timings.json`.
   - **Verify:** listen to each line, and check that the durations in `timings.json` changed.
3. **Merge the app branch** after `npx vitest run` passes (42 tests). Ask Zhen first: it is a private repo `main`.
4. **Build the TPM-first site** (`PROJECT_BRIEF.md` §4): experience, STAR, ESTJ, functions 1–14 with status, demo, certifications and contact; EN and ZH. Make it the home page in `scripts/build-site.cjs`.
   - **Verify:**
     - every claim maps to a row in `docs/FEATURE_EVIDENCE.md`;
     - Playwright screenshots at 1280 and 390 px wide show no horizontal scroll;
     - `node perf/scroll-perf.cjs` gives about 60 fps at 4× throttle;
     - the build passes;
     - Zhen approves before pushing to main.
5. **Full live demo** (6–8 min), following `docs/FULL_DEMO_SCRIPT.md`, against AMDA.
   - Jira and Confluence: verify the created and updated items exist through the REST API, and that AMDA-2 is unchanged.
   - Gmail: chapter 16 on Zhen's Mac.
   - **Verify:** the chapter markers file and the live links all open.
6. **Player, subtitles and home preview:**
   - WebVTT EN and ZH from the script timings;
   - the 45–60 s preview made from the chapters listed in `PROJECT_BRIEF.md` §8.
7. **Polish the character:**
   - more poses (generate in Canva with `MAHcZtQMF-0` as the reference, place them in a design, export a PNG, re-cut locally);
   - optionally a closer style match;
   - fix the mobile placement.
   - **Verify:** screenshots of every station at 1280 and 390 px.
8. **Deck, PPTX and PDF**; final verification; deploy by pushing to `main`, then check that the GitHub Actions run succeeded and the files return 200.

## 10. Conventions

- **Deploying:** any push to the website `main` is live within about 1 minute. Ask Zhen before pushing to `main`.
- **Commits:** end each message with `Co-Authored-By` and `Claude-Session` lines.
- **Screenshot helper:** prototypes can be screenshotted without an HTTP server through Playwright request interception. A local `python -m http.server` was blocked by the session's permission rules.
