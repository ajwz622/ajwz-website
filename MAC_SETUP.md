# Mac setup (macOS, Apple Silicon or Intel)

This sets up the migrated project on a Mac. Read `HANDOFF.md` first for the project state.

## 0. Folder layout

The migration package unpacks to this layout. Keep it: the scripts find each other by relative path.

```
~/Projects/zhen-portfolio/              ← $ZP below (any location works)
├── ajwz-website/                       app demo assets, character assets, profile content, capture, voice, video (git repo)
├── ai-meeting-delivery-assistant/      the app (git repo)
└── tools/
    ├── tts/                            Kokoro model files + Python venv (you create these)
    └── whisper/                        Whisper venv + model cache (you create these)
```

Set the root once per shell, for example in `~/.zshrc`:

```bash
export ZP="$HOME/Projects/zhen-portfolio"
```

## 1. Base tools (Homebrew)

```bash
brew install node@22 python@3.12 ffmpeg git gh
```

```bash
brew link --overwrite node@22
```

- **Node:** check it with `node -v`; you need ≥ 20.11 (22 recommended).
- **Python:** use 3.12 for the Whisper and TTS virtual environments. Brew's default Python can be newer than the wheels support.
- **ffmpeg / ffprobe:** used by the recorders and `voice/sample_cut.py`.

## 2. App (AI Meeting & Delivery Assistant)

```bash
cd "$ZP/ai-meeting-delivery-assistant" && npm ci && npm run build && npx vitest run
```

The tests should report **42 passed**. Start the app in mock mode:

```bash
cd "$ZP/ai-meeting-delivery-assistant" && npm start
```

Open http://127.0.0.1:8787. With no `.env`, the AI, Jira, Confluence and email all run in labelled MOCK mode. For the real services, see `HANDOFF.md` §7.

## 3. Website, recorders, video

```bash
cd "$ZP/ajwz-website" && npm ci && npx playwright install chromium
```

```bash
cd "$ZP/ajwz-website/video" && npm ci
```

- **Build and preview the site:**
  ```bash
  cd "$ZP/ajwz-website" && node scripts/build-site.cjs && npx serve _site
  ```
  This builds only the **current live page** (`site/index.html`). Its design is cancelled; the new site is OpenDesign's work.
- **Open the assets:** open `assets/` in Finder. Each folder's `README.md` explains its files. The videos play in QuickTime.
- **Remotion:** `cd video && node render.mjs HomePreview`. On a Mac, Remotion downloads its own headless browser on the first run; the Linux paths in `render.mjs` are skipped automatically.

## 4. TTS: Kokoro (app demo narration: `af_bella` EN, `zf_xiaoxiao` ZH)

```bash
mkdir -p "$ZP/tools/tts" && cd "$ZP/tools/tts" && python3.12 -m venv venv && ./venv/bin/pip install kokoro-onnx soundfile "misaki[zh]"
```

```bash
cd "$ZP/tools/tts" && curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx && curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```

- **Do not** install `misaki[en]`: it pulls in spaCy and fails to build. English phonemes come from kokoro-onnx itself.
- **Model location:** `voice/tts.py` finds the models in `$ZP/tools/tts` automatically. If you keep them elsewhere, set `KOKORO_DIR`.
- **Test it:**

```bash
cd "$ZP/ajwz-website" && "$ZP/tools/tts/venv/bin/python" voice/tts.py voice/sample-stt-lines.json voice/out/sample-stt
```

This should print one duration per line and write the WAVs plus `timings.json`.

## 5. Speech-to-text: local Whisper (medium)

```bash
mkdir -p "$ZP/tools/whisper/models" && cd "$ZP/tools/whisper" && python3.12 -m venv venv && ./venv/bin/pip install torch openai-whisper
```

Start the server (keep this terminal open):

```bash
cd "$ZP/ai-meeting-delivery-assistant/tools/whisper-server" && WHISPER_MODEL=medium WHISPER_DIR="$ZP/tools/whisper/models" "$ZP/tools/whisper/venv/bin/python" server.py
```

- **First start:** the model (about 1.5 GB) downloads from `openaipublic.azureedge.net` into `tools/whisper/models`.
- **Check it:** `curl http://127.0.0.1:8765/health` should report `"state": "ready"`.
- **Apple Silicon:** the server detects MPS but runs Whisper on the CPU, because Whisper's MPS support is incomplete. An M-series CPU is much faster than the old 4-core cloud container.
- **Faster option:** use `WHISPER_MODEL=small`. Its Chinese is noticeably worse, so keep `medium` for recordings.
- **App setting:** set `STT_PROVIDER=local-whisper` in the app (see `HANDOFF.md` §7).

## 6. Regenerate the meeting audio (copies are already committed in `assets/app-demo/audio/`)

```bash
cd "$ZP/ajwz-website" && "$ZP/tools/tts/venv/bin/python" voice/meeting_audio.py ../ai-meeting-delivery-assistant/data/demo/scenarios/points-refund-amda.json assets/app-demo/audio/meeting-amda-full.wav
```

```bash
cd "$ZP/ajwz-website" && "$ZP/tools/tts/venv/bin/python" voice/meeting_audio.py ../ai-meeting-delivery-assistant/data/demo/scenarios/points-refund-amda.json assets/app-demo/audio/meeting-amda-sample-30s.wav --lines 0,1,5,6,7 --gap 0.7
```

## 7. Git and GitHub on the Mac

The cloud session pushed through the Claude GitHub app. On the Mac, sign in yourself:

```bash
gh auth login
```

Both repos in the package are full clones on branch `claude/fervent-carson-l77ir5`, with `origin` set to GitHub.
- **Before working,** run `git fetch && git status`. GitHub may have newer commits than the package.
- **Deploying:** a push to `ajwz-website` `main` deploys https://ajwz.com.au through GitHub Pages, exactly as before.
