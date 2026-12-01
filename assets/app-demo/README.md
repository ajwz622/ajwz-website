# App demo assets: AI Meeting & Delivery Assistant

This folder holds every recording, screenshot, audio file and data file made from the **real app**
(`ajwz622/ai-meeting-delivery-assistant`), each with its **true verification state**.

Status tokens are built into the file names:
- `mock-all`: AI, STT, Jira, Confluence and email all ran in mock mode.
- `whisper-real`: local Whisper transcribed real audio.
- `translation-mock`: no Claude, so there is no real translation.
- `text-replay`: the meeting was replayed as text, with no audio.

## Videos (`videos/`)

| File | Length | What it shows | Real | Mock / not done | Narration / subtitles | Status |
|---|---|---|---|---|---|---|
| `amda-release-61s-v8.mp4` (+ `-poster.webp`, the 0:05 frame) | 61 s | **Final app trailer, v8** (dark motion design with sound, supplied by Zhen 2026-12-02; replaces v3): five capabilities, workflow illustrations, real app screenshots | Real app screenshots | Screens are labelled on video as synthetic meeting / mock analysis / reference translations; the end card says translation uses reference data and external writes and sends are not verified | **Audio track (AAC stereo)** + on-screen text | **Released.** Home page AI node ("Watch the trailer"). |
| `amda-product-demo-en-v4.mp4` (+ `-poster.webp`, the 0:02 frame) | 3:51 | **Product walkthrough, EN v4** (supplied by Zhen 2026-12-02): meeting setup → bilingual live transcript → map → traceable requirements → human review → Confluence → Jira create and update → owner follow-up → delivery record | Real app UI | On-video labels say "synthetic meeting · mock delivery"; translations are demo reference data; Jira, Confluence and email are mock | **English narration (AAC stereo) + burned-in captions** | **Released.** Project page hero video (`/projects/ai-meeting-delivery-assistant/`), replaces the 26 s home-preview loop there. |
| `stt-sample-42s__whisper-real__translation-mock.mp4` | 42 s | Meeting → transcription → (translation) sample | Real app UI. Real **browser-microphone capture** (Chromium fake mic playing the synthetic meeting audio). Real **local Whisper medium** transcription: 8 segments, EN/ZH; "AMDA-1" recognised in English, misheard as "And the one" in Chinese. | **Translation: not connected.** The AI was the mock provider, so every line shows "Translation not available"; the on-video badge says so. No Jira, Confluence or Gmail in this clip. | Bella (`af_bella`) narration in 3 lines; on-screen badges; the Whisper wait is sped up ×16 and labelled | **Validation only. Not for public use.** Re-record with Claude (HANDOFF §9 task 1). |
| `stt-sample-raw-117s__whisper-real__translation-mock.mp4` | 117 s | Raw screen recording behind the 42 s cut, real time | same | same | none | Source footage |
| `walkthrough-9ch__mock-all__text-replay.mp4` | 4:45 | Full 9-chapter product walkthrough: create → live → finalize → review → resolve → Confluence → Jira create/update → emails → overview | Real app UI, state machine, job queue, approvals, versions, audit | Meeting replayed as **text at 3×, no audio**. AI, STT, Jira, Confluence and email all **mock**. Cursor and click ripple drawn by the recorder. | none | Complete as a mock walkthrough. **Not** the final 6–8 min live demo. |
| `home-preview-26s__mock-all.mp4` (+ `-poster.webp`) | 26 s | Home-page loop cut from the walkthrough (Remotion `HomePreview`) | Real app UI | All mock; footage sped up 2–9× with a speed chip on every shot | no voice; chapter captions | Re-rendered 2026-12-01 from the walkthrough of app `62cb494`. Was the project page hero until 2026-12-02; replaced there by `amda-product-demo-en-v4.mp4`. A 45–60 s narrated preview is still to make. |
| `voice-sample-30s-en__mock-all.mp4` | 32 s | Narrated product sample (Remotion `VoiceSampleEN`) | Real app UI | All mock (text replay) | EN narration in **`af_heart` (old voice, not Bella)**. The opening lines use the cancelled "guide" persona. Captions burned in. | Superseded draft. Use only for reference. |
| `voice-sample-30s-zh__mock-all.mp4` | 30 s | Same, Chinese (`VoiceSampleZH`) | Real app UI | All mock | ZH `zf_xiaoxiao`; captions burned in | Superseded draft |

**Not recorded yet:**
- Claude translation or analysis in any video;
- real Jira create or update;
- real Confluence publish;
- Gmail sending;
- the full 6–8 min live demo;
- WebVTT subtitles.

## Data (`data/`)

| File | What |
|---|---|
| `stt-sample-markers.json` | Markers, modes and timing of the 42 s sample run. App `f4b194a` plus the local-Whisper UI fix later committed as `16ad607`. |
| `stt-sample-transcript.json` | The segments the app stored in that run: real Whisper text, and `translations` with status `unavailable` (mock) |
| `whisper-upload-56s-result.json` | Earlier **upload** test: 56 s of synthetic EN/ZH audio → local Whisper medium → 11 segments in about 105 s (4-core CPU) |
| `walkthrough-9ch-markers.json` | Chapter and step markers of the 9-chapter walkthrough (re-recorded 2026-12-01 from app `62cb494`, the latest app branch); used by the Remotion compositions |

## Audio (`audio/`); all synthetic, Kokoro voices

| File | What |
|---|---|
| `meeting-amda-full.wav` | The whole "Points Redemption Refund" meeting, AMDA variant: 6 speakers, EN/ZH code-switched, about 4 min. Built by `voice/meeting_audio.py` from the app's `data/demo/scenarios/points-refund-amda.json`. |
| `meeting-amda-sample-30s.wav` | 30 s cut (lines 0, 1, 5, 6, 7, packed) used by `capture/sample-stt.cjs` |
| `meeting-56s-upload-test.m4a` | The 56 s clip used for the upload test above |

## Narration (`narration/`)

| Folder | What |
|---|---|
| `stt-sample/` | Bella (`af_bella`) narration WAVs for the 42 s sample, plus `timings.json`. Script: `voice/sample-stt-lines.json`. |

App demo narration scripts are in `voice/` and `docs/`:
- `voice/sample-stt-lines.json` (Bella);
- `voice/sample-lines.json` (VoiceSample; EN still `af_heart`, so switch it to Bella);
- `docs/FULL_DEMO_SCRIPT.md` (17-chapter full demo, EN and ZH).

## Screenshots (`screenshots/`)

- **Full size:** 16 PNG at 2×, real app UI, synthetic data, **all services in mock mode**. They were captured from app `5d8c94d`; `manifest.json` says what each one shows.
- **`web/`:** 8 WebP crops of the same screens.
- **Regenerate:** `node capture/capture.cjs` writes here.

## Tools that produce these

| Tool | Output |
|---|---|
| `capture/walkthrough.cjs` | 9-chapter walkthrough + markers (to `media-src/recordings/`, git-ignored; copy the keepers here) |
| `capture/capture.cjs` | screenshots and `manifest.json` (here) |
| `capture/sample-stt.cjs` → `voice/sample_cut.py` | STT sample raw + final cut (to `media-src/recordings/`) |
| `voice/meeting_audio.py`, `voice/tts.py` | meeting audio and narration |
| `video/` (Remotion) | `HomePreview`, `VoiceSampleEN`, `VoiceSampleZH` |
