# Feature evidence checklist (AI Meeting & Delivery Assistant)

Every product claim in the portfolio, deck and video must map to a row here.
Status values: **Implemented + verified (mock)** = code exists and was exercised by automated tests and/or the real UI with mock services;
**Implemented, not live-verified** = code exists but has not run against the real external service; **Not implemented**.

App commit at capture time: see `assets/app-demo/screenshots/manifest.json` (`app_commit`). Screens: `assets/app-demo/screenshots/`. Recordings and their true status: `assets/app-demo/README.md`.

| Capability | Status | How verified | Evidence for the portfolio |
|---|---|---|---|
| Chinese, English and code-switched meeting input (text import, demo replay) | Implemented + verified (mock) | tests/pipeline.test.ts (3 scenarios), UI capture | `live-replay.png`, `transcript-bilingual.png`, `01-live-replay.webm` |
| Live transcript with interim → stable segments, revisions | Implemented + verified | UI capture, tests/delivery (revision flags), tests/api (idempotent capture) | `01-live-replay.webm` |
| EN↔ZH translation with fact-consistency checks | Implemented + verified **with human-authored demo reference translations**; live Claude translation not yet run | tests/text.test.ts | `transcript-bilingual.png` (labelled "demo reference") |
| Browser microphone → STT, audio upload | Implemented + **verified with local Whisper medium** (2026-11-30): upload 56 s → 11 segments; browser mic 30 s → 8 segments. OpenAI STT client not run. | Real runs in the app | `assets/app-demo/videos/stt-sample-42s__whisper-real__translation-mock.mp4`, `assets/app-demo/data/stt-sample-transcript.json`, `whisper-upload-56s-result.json` |
| Live summary and mind map | Implemented + verified (mock heuristic extractor) | UI capture | `live-replay.png`, `mindmap.png` |
| Final summary with changes since live version | Implemented + verified | UI capture | `summary.png` |
| Requirements + Given/When/Then criteria with per-fact citations | Implemented + verified (mock extractor) | tests/pipeline.test.ts | `requirements.png`, `requirements-zh.png` |
| Click citation → original segment | Implemented + verified | UI capture | `source-drawer.png`, `02-review-approve-execute.webm` |
| Conflicts, missing info, open questions (blocking) | Implemented + verified | tests/pipeline.test.ts | `requirements.png` |
| Owners only from explicit assignment/commitment; relative dates | Implemented + verified | tests/pipeline.test.ts | `actions-owners.png` |
| Human edits, versions, AI suggestions for edited items | Implemented + verified | tests/delivery.test.ts | approvals/audit screens |
| Approval bound to version + hash; invalidation on edit | Implemented + verified | tests/delivery.test.ts | `execution-blocked.png`, `approvals-audit.png` |
| Jira matching (explicit mention, negative context, similarity), field diff, append | Implemented + verified against **mock Jira** | tests/delivery.test.ts | `jira-candidates.png`, `jira-diff.png` |
| No duplicate issue after unknown outcome; remote-change conflict | Implemented + verified (mock + fault injection) | tests/delivery.test.ts | describe; no live Jira |
| Jira Cloud REST v3 | Implemented; **authentication and read verified** against project AMDA (2026-11-30). **No create/update run yet.** | Real client, read-only check | Say "connected to a test project; writes not yet demonstrated" |
| Confluence page draft/publish/conflict | Implemented + verified against **mock Confluence** | tests/delivery.test.ts | `confluence-preview.png` |
| Confluence Cloud REST v2 | Implemented; **read verified** (space AMDA, parent page 425985). **No publish run yet.** | Real client, read-only check | as above |
| Per-recipient emails (role + language), mock outbox | Implemented + verified | tests/delivery.test.ts | `emails.png` |
| SMTP | Implemented, **not live-verified** (Gmail from the Mac planned) | — | — |
| Audit log, execution records, AI call log | Implemented + verified | UI capture | `approvals-audit.png` |
| Manual vs AI-assisted evaluation | Implemented + verified (scoring/timing tests); **no real participant runs yet** | tests/evaluation.test.ts | `evaluation.png` |
| Claude provider (structured outputs) | Implemented + type-checked, **not live-verified** (no API key) | tests/runner.test.ts (fake provider) | Say "Claude-ready", not "powered by Claude in production" |
| Teams/Zoom/Meet capture | **Not implemented** | — | — |

Quantities that may be quoted (from the repository, verifiable): 42 automated tests passing; 3 synthetic demo meetings; CI green on GitHub (run 45610042639).
No efficiency/time-saving numbers exist yet — do not quote any.
