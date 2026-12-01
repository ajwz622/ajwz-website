# Handoff: state on 2026-11-30 and next steps (historical)

> **Superseded.** The current handoff is `/HANDOFF.md` and the requirements are `/PROJECT_BRIEF.md`, both at the repository root. This file is the session log from 2026-11-30, kept for history.

Read this first in a new session. The full requirements are in Zhen's latest brief (TPM-first site, 3D career tree, guide character, voice, full product demo). The decisions already made are below.

## Repositories
- App: `ajwz622/ai-meeting-delivery-assistant` (private). Last commit: `f4b194a`, which added the local Whisper STT. 42 tests pass.
- Website: `ajwz622/ajwz-website` (public). It deploys to https://ajwz.com.au through GitHub Pages: push to main triggers `.github/workflows/pages.yml`.
- Clone both side by side under `/home/user/`. The website's capture scripts use `APP_DIR=../ai-meeting-delivery-assistant`.

## Decisions confirmed by Zhen
- **Positioning:** "Zhen Jia — Technical Project Manager". Tagline: "Structured thinking. Clear communication. AI-enabled delivery." English first, with full Chinese.
- **Character:** the character sheet is approved. It is Canva media `MAHcZtQMF-0`: dark tea-brown half-up hair with a black bow, sakura-pink knit cardigan, black tweed A-line skirt, and Mary Janes. The identity comes from Zhen's photo (Canva media `MAHcZdsIZ7I`; never publish the photo).
- **Scene style:** follow Zhen's reference image (Canva media `MAHcaIZAVEU`). It is a warm, hand-painted Japanese anime-film look:
  - a giant tree with sprawling roots, stone steps and a stream;
  - a small lantern-lit house tucked into the roots;
  - a seaside town in the distance, clear blue sky and cumulus clouds, dappled sunlight.
  - Make it original. Do **not** name films in image prompts (that tripped the safety filter), and do not include the reference's flying character.
- **Voices:** Kokoro `af_bella` (EN) and `zf_xiaoxiao` (ZH), labelled "AI-generated voice". The script is `voice/tts.py`; models are in `/home/user/tts` (rebuild: see below).
- **Jira project:** **AMDA**. **Confluence space:** **AMDA**, parent page 425985. Test inboxes: Zhen's Gmail plus-aliases.

## Integrations (see `docs/INTEGRATIONS.md`)
- **Jira and Confluence:** live and verified through the app's real clients. The credential is a network secret on the `ajwz-portfolio` environment. Run the app with `NODE_USE_ENV_PROXY=1 NO_PROXY=localhost,127.0.0.1` and placeholder values for `ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN`.
  - Seed issues: AMDA-1 (refund rules, to be updated) and AMDA-2 (points adjustment tool, related).
- **Claude:** `ANTHROPIC_API_KEY` is now set as an environment variable on `ajwz-portfolio`. A new session should see it. Verify with `[ -n "$ANTHROPIC_API_KEY" ]` and never print it. Run the app with `AI_PROVIDER=anthropic`.
- **Whisper:** run locally. `tools/whisper-server/server.py` in the app repo uses openai-whisper `medium` on CPU. Setup:
  - `python3 -m venv /home/user/whisper/venv && /home/user/whisper/venv/bin/pip install torch --index-url https://download.pytorch.org/whl/cpu && /home/user/whisper/venv/bin/pip install openai-whisper`
  - Start: `WHISPER_MODEL=medium WHISPER_DIR=/home/user/whisper/models python server.py`. The model downloads about 1.5 GB once.
  - App env: `STT_PROVIDER=local-whisper`.
- **TTS (Kokoro):**
  - Create a venv at `/home/user/tts/venv` and install `kokoro-onnx soundfile "misaki[zh]"`. Do not use `misaki[en]`; it fails to build spaCy.
  - Download `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the GitHub release `thewh1teagle/kokoro-onnx` `model-files-v1.0` into `/home/user/tts`.
- **Gmail:** must be recorded on Zhen's Mac through Remote Control; it is not set up yet. Use `list_computer_folders` and `request_computer_folder` once Zhen enables it.
- **Canva:** AI image credits are exhausted, so image generation is blocked until they refresh. The connector cannot export full-resolution files; Zhen downloads the originals from Canva.

## Done
- Review pages: https://ajwz.com.au/preview/review/
- 2D tree: `/preview/tree/`
- 3D tree: `/preview/tree3d/` (Three.js, procedural, self-hosted three 0.160)
- Narration scripts: `docs/FULL_DEMO_SCRIPT.md`, 17 chapters EN/ZH. Extend it to the function list in the latest brief.
- Measured scroll performance on v2: 58.9 fps at 4× CPU throttle.

## Progress on 2026-11-30 (second session)
- **Done: step 1.** The scenario variant `points-refund-amda` is in the app (`data/demo/scenarios/points-refund-amda.json` and `data/eval-keys/points-refund-amda.key.json`). It is generated from `points-refund` with LOY-101 → AMDA-1 and LOY-130 → AMDA-2. All 42 tests pass.
  - Meeting audio: `media-src/amda/meeting-amda-full.wav` (full meeting) and `media-src/amda/sample-meeting.wav` (30 s: lines 0, 1, 5, 6 and 7, packed with `--lines 0,1,5,6,7 --gap 0.7`). Both are git-ignored; regenerate them with `voice/meeting_audio.py`.
- **App fixes found while recording:**
  - `LivePanel` treated only `stt.mode === "real"` as available, so in `local-whisper` mode both the microphone and the upload were disabled.
  - The header badge showed "STT · OFF"; it now shows "STT · LOCAL".
- **Step 2 is built but not finished:** the Claude part still needs a session that has the key.
  - `capture/sample-stt.cjs` records the real app. Chromium's fake mic plays the meeting audio into browser-mic capture, which goes to local Whisper and then to the translation jobs.
  - `voice/sample_cut.py` makes the final cut, about 45 s: intro, meeting in real time, the Whisper wait sped up with the factor shown on screen, then the result. Narration is in Bella (`voice/sample-stt-lines.json`).
  - Validated with mock AI: the badge reads "translation: NOT CONNECTED (mock)". **To finish, in a new session where the key is present:**
    1. Start Whisper.
    2. Run `APP_DIR=../ai-meeting-delivery-assistant node capture/sample-stt.cjs`.
    3. Run `python3 voice/sample_cut.py`.
    4. Check `media-src/recordings/sample-stt.mp4`.
- **Step 3 has a first version:** `prototypes/tree3d/scene.js` is rewritten to the approved reference. Lite mode now shows a painted still (`img/scene-still.webp`) instead of a plain gradient. A pre-existing bug is fixed: `.fallback{display:grid}` overrode `[hidden]`, so a haze always covered the canvas. Measured: 55 draw calls and about 73k triangles; scene build is about 1.2–1.5 s of main thread at 4× CPU throttle (SwiftShader, no GPU here).

## Next steps, in order
1. **Scenario variant `points-refund-amda`:** replace LOY-101 → AMDA-1 and LOY-130 → AMDA-2 in the app's demo scenario and its references.
   - Regenerate the meeting audio: `voice/meeting_audio.py`. Speaker 4 uses `zf_xiaobei`, which Whisper transcribed better.
2. **Real 30–45 s sample "meeting → transcription → translation":**
   - App with local Whisper and Claude.
   - Upload or stream the audio, record the UI, and narrate in Bella.
3. **Restyle the 3D tree scene to the approved reference:**
   - Painterly textures and a warmer palette.
   - Roots, steps, a stream, a lantern house and a distant town.
   - Keep the performance rules and the lite mode.
4. **Character assets:** once Canva credits return and Zhen supplies the full-resolution sheet, create pose sprites for 2D-in-3D. For true 3D, a VRoid/Blender pipeline is needed (see the audit).
5. **Full site.** It needs:
   - experience;
   - STAR strengths;
   - ESTJ;
   - AI functions 1–14, each with problem, action, output, design choice, value and verification status;
   - contact.
6. **Full live demo recording**, 6–8 min, against real AMDA Jira and Confluence. Gmail on the Mac.
7. Deck, PPTX and PDF; final verification; commit and deploy.
