# Project brief: Zhen Jia portfolio (website, life tree, guide character, product demo)

This is the current, consolidated requirement set. It replaces the scattered decisions in older docs.
Where this file and an older doc disagree, this file wins. The operational state (what is done, paths and
commands) is in `HANDOFF.md`.

> **Source note:** Zhen gave the original brief in chat and never saved it verbatim in the repository.
> This file rebuilds it from four sources:
> - the decisions Zhen confirmed (recorded in `docs/HANDOFF.md` history and the review rounds);
> - the audit (`docs/AUDIT-2026-11-30.md`);
> - the demo script (`docs/FULL_DEMO_SCRIPT.md`);
> - the content Zhen approved in the prototypes.
>
> Items marked **(to confirm)** were planned but are not confirmed word-for-word.

## 1. Goal

A bilingual (English first, full Chinese) personal website for **Zhen Jia, Technical Project Manager**,
that a hiring manager can understand in 30 seconds and explore in 5 minutes. It has:

1. a **TPM-first** story: experience, strengths and how Zhen works. The AI product is the main case study, not the headline;
2. an interactive **3D career life tree** that a **guide character** narrates;
3. honest **product evidence** for the AI Meeting & Delivery Assistant: a short preview, a full narrated demo, and a function list with verification status;
4. a deck (web, PPTX and PDF) built from the same material.

## 2. Positioning (confirmed)

| Item | Text |
|---|---|
| Name and title | **Zhen Jia — Technical Project Manager** (ZH: 技术项目经理) |
| Tagline | **"Structured thinking. Clear communication. AI-enabled delivery."** (ZH: 思路清晰，沟通直接，用 AI 推动交付。) |
| One-liner | "I turn complex business needs into coordinated delivery, and use AI to build practical tools that support the process." |
| Eyebrow | Sydney, Australia · English & 中文 · ESTJ |
| Skill chips | Technical delivery · Business analysis · Cross-functional coordination · Jira workflow design · AI-assisted building |
| Footer credit | "Created with AI assistance. Directed, reviewed and validated by Zhen Jia." Also disclose the synthetic voice. |
| Contact | LinkedIn https://www.linkedin.com/in/zhen-jia-pm · email (on the site as a `mailto:`) |

## 3. Career facts (approved; use exactly, no inflation)

The same facts appear in `prototypes/tree3d/index.html`, both EN and ZH.

| Stage (tree node id) | Facts |
|---|---|
| **Roots** (`roots`), 2019 | B. Computer Science (Information Systems), University of Sydney, 2019. English and Mandarin fluent; Japanese conversational. Hands-on with SQL, Postman, Power BI and Git. |
| **LifeByte** (`lb1`), Oct 2020 – Apr 2021 | Programmer Analyst, LifeByte Systems (fintech software for trading clients). Promoted to Project Manager (Technical) within six months. |
| **LifeByte · TMGM** (`lb2`), Apr 2021 – Nov 2023 | PM (Technical). Delivered TMGM's loyalty and rewards platform in just over three months with 5–6 developers and 2 designers: points earning, conversion, redemption, inventory and approvals. Turned sales, marketing and risk requirements into points rules. Found calculation errors and API/front-end mismatches before launch, coordinated the fixes and still launched on schedule. Designed the Jira boards, workflows and automated task allocation that four PMs and all project staff used; they were still in use after Zhen left. Handled 2–3 enhancement requests a week after launch. |
| **XGIMI Australia** (`xgimi`), 2021 – present, part-time | Business Operations & Commercial Manager, co-founder. Sales channels including Amazon and JB Hi-Fi; works with Harvey Norman. Coordinates inventory, fulfilment and channel plans with headquarters in China. |
| **STAR X** (`starx`), May 2024 – Jun 2026 | PM (Technical), STAR X Technology Solutions (custom software for national distributors). Ran 3–5 concurrent projects with teams of 5–10. Delivered a custom automotive CRM for a national distributor in about two months from agreed scope to production, with 1 designer and 3 developers; it is still in daily use. For a second distributor: CRM, website and WeChat mini-program; led planning, risk and the first demo. Brought in that client through Zhen's own network and handled the quote, contract and budget. Ran UAT and releases in Jira and monday.com. |
| **AI practice** (`ai`), 2026 | Case study: AI Meeting & Delivery Assistant, directed and built with Claude and Codex. |
| **Certifications** | PSM II, Scrum.org, Nov 2026 ([Credly](https://www.credly.com/badges/ce30f5f1-3075-41be-a631-d5a423a7e08c/linked_in_profile)). Google AI Professional Certificate, 17 Nov 2026 ([Coursera](https://coursera.org/verify/professional-cert/3K0NB06QYLG7)). PMP in progress. |

**No efficiency or time-saving numbers** for the AI tool exist. Do not invent any (see `docs/FEATURE_EVIDENCE.md`).

## 4. Site structure (required)

1. **Hero:** name, title, tagline and one-liner. Two paths: "Take the guided tour" or "Jump to experience". The 3D tree sits beside or behind the hero.
2. **Experience:** the life-tree stages above, with real dates.
3. **Strengths in STAR form:** 6 cards, each with Situation, Task, Action and Result. They are drafted in `prototypes/tree3d/index.html` (`s1`–`s6`):
   - structured thinking;
   - communication & coordination;
   - delivery & execution;
   - process improvement;
   - business understanding;
   - AI in practice.
4. **How I work + ESTJ:** "Self-described ESTJ. Translation: there will be a plan." Six working principles (in `prototypes/tree/index.html`, "How I work").
5. **AI functions 1–14:** one card per function of the AI Meeting & Delivery Assistant. Each card has:
   - problem → action → output;
   - design choice → value;
   - **verification status**: verified live / verified with mocks / implemented, not live-verified.

   The candidate list is in §8. Status must match `docs/FEATURE_EVIDENCE.md` and the app's `docs/STATUS.md`.
6. **Product demo:** a 45–60 s narrated preview on the home page, plus the full 6–8 min demo in a player with chapters, pause, seek and replay, and EN and ZH subtitles.
7. **Certifications.**
8. **Contact.**

## 5. Guide character (confirmed)

- **Approved character sheet:** Canva media **`MAHcZtQMF-0`** (https://www.canva.com/M/MAHcZtQMF-0). It shows:
  - dark tea-brown half-up wavy hair with a **black bow**;
  - a **sakura-pink knit cardigan** with a white collar;
  - a **black tweed A-line skirt**;
  - black **Mary Janes**;
  - a warm smile.
- **Identity reference:** Zhen's photo, Canva media `MAHcZdsIZ7I`. **Never publish or ship the photo.**
- **Current assets** were generated from the sheet on 2026-11-30 (files in `HANDOFF.md` §6):
  - waving pose, background removed: Canva `MAHcbHS-zYM`;
  - presenting pose, background removed: Canva `MAHcbNgcynY`;
  - round avatar: Canva `MAHcbE8nmpg`.
- **Role:** the character narrates the tour. She appears as the avatar in the guide box and as a 2D sprite standing in the 3D scene at each station.
- **Behaviour:**
  - The voice starts muted. Sound on, close, restart and skip are always available.
  - On mobile the guide box collapses.
  - The voice is labelled "AI-generated voice" or "Synthetic voice".
- **Future (to confirm):** more poses, such as pointing at a lantern, sitting on a root or walking. A true 3D rigged model would need a VRoid or Blender pipeline; it is not started.

## 6. Voice (confirmed)

| Language | Voice | Engine |
|---|---|---|
| English | **Kokoro `af_bella`** | Kokoro-82M (Apache-2.0), local, `voice/tts.py` |
| Chinese | **Kokoro `zf_xiaoxiao`** | same |

The direction is clean, bright and confident. Every use of the voice is labelled as AI-generated.
In the meeting audio (not the narrator), speaker 4 uses `zf_xiaobei`, which Whisper transcribes better.

## 7. Life-tree scene style (confirmed)

- **Reference image:** Canva media **`MAHcaIZAVEU`** (https://www.canva.com/M/MAHcaIZAVEU). The look is warm and hand-painted, in the style of a Japanese animated film:
  - a **giant tree** with sprawling roots, **stone steps** and a **stream**;
  - a small **lantern-lit house** tucked into the roots;
  - a **seaside town** in the distance, clear blue sky, cumulus clouds and dappled sunlight.
- **Rules:**
  - Make it original.
  - **Do not name any film or studio in prompts** (that tripped the safety filter).
  - **Do not include the reference's flying character.**
- **Career nodes:** paper lanterns hang from the branches, one per stage, and the active stage glows. The camera moves between stations as the user scrolls or takes the tour.
- **Performance rules:**
  - DPR capped at 1.5;
  - no shadow maps;
  - static geometry merged and repeated objects instanced;
  - render only while the canvas is visible;
  - honour `prefers-reduced-motion`;
  - a **Lite mode** toggle that shows a painted still;
  - automatic lite on low-end devices.
  - Measured target: about 60 fps at 4× CPU throttle on the site.

## 8. Product evidence and video requirements (confirmed rules)

**Honesty rules:**
- Real app UI only.
- Synthetic meeting data, and it is labelled so.
- Every mock service is labelled MOCK.
- Speed changes:
  - in the full demo, never past **2×**;
  - waits for CPU processing may be sped up further, with the factor shown on screen;
  - every speed change is labelled;
  - nothing is reordered;
  - no result appears before its action.
- Rhythm: say the purpose first, act on the highlighted target, then hold the result 2–3 s.

**Deliverables:**

| Deliverable | Length | Content |
|---|---|---|
| Real sample "meeting → Whisper → Claude translation" | 30–45 s | Real app, local Whisper, Claude translation, Bella narration |
| Home preview | 45–60 s | Chapters 2–4, 11–12, 14 and 17 of the full demo |
| Full demo | 6–8 min | The 17 chapters in `docs/FULL_DEMO_SCRIPT.md` (EN and ZH narration written), against **real AMDA Jira and Confluence**. Gmail is recorded on Zhen's Mac. Player with chapters, plus EN and ZH subtitles (WebVTT). |
| Deck | about 16 slides | Web deck, plus PPTX and PDF |

**Candidate list for "AI functions 1–14" (to confirm the final wording):**
1. Bilingual and code-switched meeting capture (mic, upload, import, demo replay)
2. Speech-to-text (local Whisper)
3. Live transcript with speakers, timestamps and language tags
4. EN↔ZH translation with fact-consistency checks
5. Live summary and mind map
6. Final summary with changes since the live version
7. Decisions, actions and owners (owners only from explicit commitment)
8. Requirements and Given/When/Then acceptance criteria
9. A citation on every fact (click to see the source words)
10. Open questions and conflicts that block progress, resolved by a person
11. Approval bound to a version and hash (editing after approval makes it stale)
12. Publishing to Confluence
13. Creating a Jira issue, or updating one by matching it and appending a diff
14. A per-owner email in that owner's language, plus the audit log and overview

## 9. Test systems and scope (confirmed)

- **Jira:**
  - site `jiazhen8023.atlassian.net`;
  - project **AMDA** ("AMDA Demo");
  - seed issues **AMDA-1** (update target) and **AMDA-2** (related; must not be updated);
  - label `demo-seed`.
- **Confluence:** space **AMDA** (id 262156), parent page **Meeting Notes** (id 425985).
- **Email:** only Zhen's own Gmail plus-aliases, used as test inboxes. Recorded on Zhen's Mac.
- **Scope:** create, update and publish only in these test containers, and only after approval in the app. Never touch other projects or spaces, or real recipients.
- **The public site** shows recordings only. The live connection stays in the protected environment.

## 10. Assets referenced

| Asset | Where |
|---|---|
| Approved character sheet | Canva `MAHcZtQMF-0`; thumbnail `prototypes/review/media/thumb-sheet-v2.png` |
| Scene reference | Canva `MAHcaIZAVEU` |
| Guide sprites and avatar (web) | `prototypes/tree3d/img/guide-wave.webp`, `guide-present.webp`, `guide-avatar.webp` |
| Guide sprites and avatar (high-res PNG) | `media-src/character/` |
| Current 3D scene | `prototypes/tree3d/` → https://ajwz.com.au/preview/tree3d/ |
| Demo narration script (17 chapters, EN and ZH) | `docs/FULL_DEMO_SCRIPT.md` |
| Feature evidence rules | `docs/FEATURE_EVIDENCE.md` |
| App screenshots | `public/media/screens/` (mock mode, app commit in `media-src/manifest.json`) |
