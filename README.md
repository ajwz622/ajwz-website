# ajwz-website

This is the workspace for Zhen Jia's portfolio. Since 2026-12-01 it holds three things:

1. **App demo material and tooling** for the AI Meeting & Delivery Assistant. The app itself is in a separate repository, [ajwz622/ai-meeting-delivery-assistant](https://github.com/ajwz622/ai-meeting-delivery-assistant).
2. **The approved AI character assets.**
3. **Verified profile content** (EN and ZH), ready for a new site.

**The previous site design is cancelled**, including the visual direction, the 2D/3D life tree and the website voice tour.

The **new home page v1** is a node map, built on branch `claude/fervent-carson-l77ir5` and awaiting review:
- `site/index.html` is the home page;
- `site/projects/ai-meeting-delivery-assistant/` is the former page, moved here as the project detail and demo page.

https://ajwz.com.au keeps serving the old page from `main` until Zhen approves the switch.

Start with `HANDOFF.md` (state and next steps), then `PROJECT_BRIEF.md` (requirements) and `MAC_SETUP.md` (installation).

| Path | What |
|---|---|
| `content/profile.json`, `content/profile.md` | Verified career facts, STAR strengths, how-I-work, ESTJ, certifications and contact, in EN and ZH |
| `content/avatar.json` | The AI avatar's answers in Zhen's voice (EN/ZH), with keywords, pose and map link per answer; `"draft": true` answers need her review. Check routing with `node tests/avatar-routing.cjs` |
| `content/mindmap.json` | The home page's multi-level mind map (EN/ZH), built from the profile facts; nodes with `"draft": true` are wording written on Zhen's behalf and need her review |
| `assets/character/` | Approved character sheet, high-res originals, transparent cut-outs, avatar and web sizes, plus prompts and Canva IDs (see its `README.md`) |
| `assets/app-demo/` | App videos (labelled with their true status), raw recordings data, synthetic meeting audio, narration, screenshots (see its `README.md`) |
| `capture/` | Playwright recorders for the real app: `capture.cjs` (screenshots), `walkthrough.cjs` (9-chapter walkthrough), `sample-stt.cjs` (fake mic → Whisper → translation) |
| `voice/` | Kokoro TTS (`tts.py`), synthetic meeting audio (`meeting_audio.py`), app-demo narration lines, the sample cut (`sample_cut.py`) |
| `video/` | Remotion compositions cut from the real app recording: `HomePreview`, `VoiceSampleEN`, `VoiceSampleZH` |
| `docs/` | App demo docs: `FULL_DEMO_SCRIPT.md` (17 chapters, EN and ZH), `DEMO_STORYBOARD.md`, `FEATURE_EVIDENCE.md`, `INTEGRATIONS.md` |
| `site/` | `index.html`: the home page (v2: multi-level mind map and AI-avatar chat; `content/mindmap.json` is injected at build time). `projects/ai-meeting-delivery-assistant/index.html`: the app detail and demo page, the former home page, unchanged except for its brand link. `404.html`. |
| `chat-api/` | Optional **live AI chat** for the avatar: Cloudflare Worker holding the Anthropic key; persona from `scripts/build-persona.cjs`; endpoint set in `content/chat.json` (empty = scripted only). See `chat-api/README.md` |
| `scripts/build-site.cjs` | Builds `_site/` from `site/`: injects the profile, copies the trailer and poster, the avatar and the project page's media, and fails if any local reference is missing |
| `perf/scroll-perf.cjs` | Generic scroll-performance probe (Playwright, CPU throttle) |
| `.claude/skills/` | Design and presentation skills (sources in `SOURCES.md`) |

## Deployment

A push to `main` runs `.github/workflows/pages.yml`, which runs `node scripts/build-site.cjs` and deploys `_site/` to **https://ajwz.com.au**. **Do not push to `main` without Zhen's approval.**

Preview the build locally:

```bash
node scripts/build-site.cjs && npx serve _site
```

## History

These files once lived in `portfolio/` inside the app repository and were moved here with `git subtree split`. The cancelled life-tree site was removed in a normal commit (`git log --grep "Remove life tree"`). Its files remain in git history.
