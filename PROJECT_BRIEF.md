# Project brief: Zhen Jia portfolio (current scope, 2026-12-01)

This file holds the current requirements. Project state, paths and commands are in `HANDOFF.md`.
If this file disagrees with an older document or with git history, this file wins.

## 1. Scope decision (Zhen, 2026-12-01)

| Status | Item |
|---|---|
| ❌ **Cancelled** | The current website visual design: the live "Pearl & Rose" page and all earlier previews. |
| ❌ **Cancelled** | The 2D and 3D career life tree and its scenes (tree, garden, town, house, stream), camera route, stations and scene animation. |
| ❌ **Cancelled** | The website guide tour: the guide character in the page, its dialog box, tour flow, tour voice, voice trials, tour lines, subtitles and audio timeline. |
| ✅ **Kept** | The approved AI character assets (`assets/character/`). How the character is used on the new site is **open**: the new design decides it. |
| ✅ **Kept** | The AI Meeting & Delivery Assistant app, and all its demo and test material: videos, recordings, screenshots, meeting audio, transcripts, markers, feature evidence, demo script, **app demo narration**, Whisper, and the Jira, Confluence and email integrations. |
| ✅ **Kept** | Verified profile content in EN and ZH (`content/profile.*`). |
| 🆕 **New** | **OpenDesign designs the new website visuals from scratch.** Nothing from the cancelled design should be carried over as a visual starting point. |
| ✅ **v1 built (2026-12-01)** | Home page as a node map centred on "Zhen Jia · Technical Project Manager". Branches: career, core strengths, how I work (ESTJ), growth & certifications, AI work, contact. The AI node holds the trailer (`assets/app-demo/videos/amda-release-61s-v3.mp4`) and links to `/projects/ai-meeting-delivery-assistant/`, which is the former page moved there unchanged. The AI portrait is used only as a static credit decoration. |
| ✅ **v2 built (2026-12-01)** | One style across the site: girlish + cyberpunk, "colourful black" (palette from Zhen: ink-violet black `#110E19` ~60 %, blackberry `#302039`, an ice `#83DDEB` / peacock `#43C9A0` / violet `#8068D9` sheen, berry pink `#F394C7` for one cute detail, moonlight `#E3DDEB` text). Mind map in the style of Zhen's node-canvas reference, with multiple levels that unfold step by step. AI avatar chat at the bottom (full-body character, simple scripted Q&A and questions back to the visitor). Japanese is listed among the abilities; the UI stays EN-first with ZH. |
| ⏸ **Separate decision** | Replacing the live site at https://ajwz.com.au. Until Zhen approves, the old page stays live. |

## 2. Positioning (confirmed)

| Item | Text |
|---|---|
| Positioning | **Technical Project Manager with strong applied-AI capability** / **具备出色 AI 应用能力的技术项目经理** |
| Title | Zhen Jia — Technical Project Manager (技术项目经理) |
| Tagline (approved copy) | "Structured thinking. Clear communication. AI-enabled delivery." / 思路清晰，沟通直接，用 AI 推动交付。 |
| One-liner | "I turn complex business needs into coordinated delivery, and use AI to build practical tools that support the process." |
| Languages | English first, full Chinese |
| Credit | "Created with AI assistance. Directed, reviewed and validated by Zhen Jia." Disclose any AI-generated voice or image. |

## 3. Content the new site must be able to present

All copy is in `content/profile.json`, with the same text in `content/profile.md`. Use the facts exactly and do not inflate numbers. The structure and visuals are OpenDesign's call; the required content is:

1. **Positioning:** name, title, tagline and one-liner, plus skill tags.
2. **Experience:** University of Sydney (2019) → LifeByte Programmer Analyst (2020–21) → LifeByte PM (Technical), TMGM loyalty platform (2021–23) → XGIMI Australia co-founder, part-time (2021–) → STAR X PM (Technical) (2024–26) → AI practice (2026).
3. **Strengths in STAR form:** 6 items (structured thinking; communication & coordination; delivery & execution; process improvement; business understanding; AI in practice).
4. **How I work:** 6 principles.
5. **ESTJ:** "Self-described ESTJ. Translation: there will be a plan." plus 4 traits.
6. **AI case study: AI Meeting & Delivery Assistant.** Function cards, each giving problem → action → output → design choice → value → **verification status**. The candidate list is in §6. Statuses must match `docs/FEATURE_EVIDENCE.md`.
7. **Product demo:** short preview, plus the full demo with chapters and EN/ZH subtitles (see §5).
8. **Certifications:**
   - PSM II (Nov 2026, Credly);
   - Google AI Professional Certificate (17 Nov 2026, Coursera);
   - PMP in progress.
9. **Contact:** LinkedIn https://www.linkedin.com/in/zhen-jia-pm and email (in `content/profile.json`).

**Rule:** no efficiency or time-saving numbers for the AI tool. None have been measured.

## 4. Character (assets kept; usage open)

- **Approved sheet:** Canva `MAHcZtQMF-0`, file `assets/character/sheet/character-sheet-v2.png`. It shows:
  - dark tea-brown half-up wavy hair with a black bow;
  - a sakura-pink knit cardigan with a white collar;
  - a black tweed A-line skirt;
  - black Mary Janes.
- **Generated assets:**
  - waving and presenting poses (originals and transparent cut-outs);
  - a round avatar.
  - All files, prompts and Canva IDs are in `assets/character/README.md`.
- **Photo:** never publish Zhen's identity photo (Canva `MAHcZdsIZ7I`).

## 5. App demo videos and narration

**Honesty rules:**
- Real app UI only.
- The meeting is synthetic, and it is labelled as synthetic.
- Every mock service is labelled MOCK.
- The demo footage is never sped up past **2×**. Waits for CPU processing may run faster, but every speed change is shown on screen.
- Nothing is reordered, and no result is shown before its action.
- Rhythm: purpose first, then the action on the highlighted target, then hold the result 2–3 s.

**Voices (app narration):** Kokoro **`af_bella`** (EN) and **`zf_xiaoxiao`** (ZH), labelled as AI-generated. Meeting speaker 4 uses `zf_xiaobei`.

| Deliverable | Length | Content | State |
|---|---|---|---|
| Real sample "meeting → Whisper → Claude translation" | 30–45 s | Real app, local Whisper, **Claude** translation, Bella narration | Pipeline done. Recorded so far with **mock** translation only. |
| Full live demo | 6–8 min | The 17 chapters of `docs/FULL_DEMO_SCRIPT.md`, against **real AMDA Jira and Confluence**, with Gmail from the Mac. Chapter player plus **EN and ZH subtitles (WebVTT)**. | Not recorded |
| Short preview | 45–60 s | Chapters 2–4, 11–12, 14 and 17, narrated | Not made. The old 26 s silent mock preview exists. |
| Deck | about 16 slides | Web deck, PPTX and PDF, built from the same material | Not started |

## 6. AI functions (candidate list for the case study; final wording to confirm)

1. Bilingual and code-switched meeting capture (mic, upload, import, demo replay)
2. Local speech-to-text (Whisper)
3. Live transcript with speakers, timestamps and language tags
4. EN↔ZH translation with fact-consistency checks
5. Live summary and mind map
6. Final summary with changes since the live version
7. Decisions, actions and owners (an owner is set only from an explicit commitment)
8. Requirements and Given/When/Then acceptance criteria
9. A citation on every fact (click to see the source words)
10. Open questions and conflicts that block progress, resolved by a person
11. Approval bound to a version and hash (editing after approval makes it stale)
12. Publish to Confluence
13. Create a Jira issue, or update one (match + append-only diff)
14. Per-owner emails in the owner's language, plus the audit log and overview

## 7. Test systems and scope (confirmed)

- **Jira:** `jiazhen8023.atlassian.net`, project **AMDA**.
  - **AMDA-1** is the update target (append-only).
  - **AMDA-2** is related and **must not be changed**.
  - Label: `demo-seed`.
- **Confluence:** space **AMDA** (id 262156). Publish only under **Meeting Notes** (425985).
- **Email:** only Zhen's own Gmail plus-aliases, sent from the Mac.
- **Approval:** every write happens only after approval inside the app.
- **Public site:** recordings only.

## 8. Asset index

| Asset | Where |
|---|---|
| Profile content | `content/profile.json`, `content/profile.md` |
| Character | `assets/character/` |
| App videos, audio, screenshots, transcripts, markers | `assets/app-demo/`, with a true-status table in its `README.md` |
| Demo script (17 chapters, EN and ZH) | `docs/FULL_DEMO_SCRIPT.md` |
| Evidence rules | `docs/FEATURE_EVIDENCE.md` |
| Integration status | `docs/INTEGRATIONS.md`, `HANDOFF.md` §7 |
