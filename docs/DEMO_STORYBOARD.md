# Demo storyboard — "Points Redemption Refund"

One continuous walkthrough of the **real app**. It is recorded by a script, so anyone can run it again and get the same result:

```bash
(cd ../ai-meeting-delivery-assistant && npm run build) && node capture/walkthrough.cjs
```

The script writes two files:

- `media-src/recordings/walkthrough-full.mp4` — the video. It is git-ignored and regenerated each run. The kept copy is `assets/app-demo/videos/walkthrough-9ch__mock-all__text-replay.mp4` (markers: `assets/app-demo/data/walkthrough-9ch-markers.json`).
- `walkthrough-markers.json` — the chapter markers, the modes used and the app commit.

Every video, preview and deck slide that shows the product is cut from this recording. Only two things are ever added on top: time changes (always labelled on screen) and camera zooms.

## What is real and what is mock

| Layer | In the recording | How it is labelled |
|---|---|---|
| App UI, state machine, job queue, approvals, versions, audit | **Real** app, production build, fresh database | "Real app" |
| Meeting audio | **None.** A synthetic script (`data/demo/scenarios/points-refund.json`, 32 utterances, 3:59 of meeting time) is replayed as live text at 3×. | "Synthetic meeting", "DEMO REPLAY" banner in the app |
| Speech-to-text | Not used. A real STT provider is wired up but has not been verified live; there is no key. | "STT · OFF" chip in the app |
| AI analysis | Mock heuristic provider. The same pipeline also runs on Claude when a key is set. | "AI · MOCK" chip |
| Jira, Confluence, email | **Mock** systems inside the app, reached through the same adapters, approvals and idempotent execution as the real ones | "MOCK" chips and a banner on every mock page |
| Cursor and click ripple | Drawn by the recorder | Noted in the markers file |

## The meeting

A synthetic loyalty-programme meeting with six participants from Product, Engineering, QA, Finance, Customer Service, and Risk & Compliance. People switch between English and Chinese mid-sentence. The script contains:

- **Decisions**: the refund rules for cancelled redemption orders, and supervisor approval above 500.
- **An open question that blocks progress**: "500 — points or CNY?". In chapter 5 a person resolves it (Finance confirms CNY).
- **An existing Jira issue to update**: LOY-101. The meeting names it explicitly.
- **A new requirement to create**: the CS refund tool, which becomes a new issue (LOY-14x).
- **Action items for owners with different roles and languages**: Wang Lei (Engineering, Chinese) and David Park (QA, English).

## The nine chapters

| # | Chapter | What the viewer sees | Human step |
|---|---|---|---|
| 1 | Create and start | New meeting: title, date, time zone Asia/Shanghai, six participants, two-way live translation, bilingual requirements. The input source is set to *Demo script (synthetic, replayed — no audio)*. A consent dialog appears, then the meeting starts. | Fill in the form, give consent |
| 2 | Live | Transcript with speaker labels, timestamps, language tags and translation side by side; Chinese ↔ English code-switching; the live summary refreshes; the mind map grows. Speaker identities are only *suggested* until a person confirms them. | Confirm speakers |
| 3 | End and process | End & finalize. Real job states and progress, from queued to running to done. | — |
| 4 | Review | Final summary and changes since the live version; final mind map; decisions, actions and owners; requirements with acceptance criteria. Clicking a citation chip opens the original words. | Click a citation |
| 5 | Resolve and correct | The blocking question is resolved ("500 = CNY, confirmed by Priya Nair (Finance)"). A person edits a criterion, which creates a new draft version; the other language is flagged for review. | Resolve, edit |
| 6 | Confluence | Preview → approve this exact version → execute → open the created page. | Approve |
| 7 | Jira | **Create**: project, issue type, summary, description, criteria → approve → execute → returned key (LOY-14x) → open the issue. **Update**: LOY-101 is matched from the meeting, with the reason shown → diff (append only, existing text kept) → approve → execute → check LOY-101. | Approve twice |
| 8 | Emails | Wang Lei (Chinese) and David Park (English): check recipient, body and links to Confluence and both Jira issues → approve → send to the mock outbox → open the outbox. | Approve each email |
| 9 | Overview | Everything one meeting produced: summary, page, issues, emails and execution counts. | — |

Approvals are bound to a version and a content hash. If the content changes after approval (for example, when new links arrive), the approval goes stale and must be given again. The recording shows this flow; it never skips it.

## Time changes

| Where | What happens | Labelled |
|---|---|---|
| Chapter 2 | The meeting script is replayed at 3× its real timing; the app shows "×3". | Yes, in the app and on video |
| Home preview | The recording is sped up between 2× and 9× per shot. | Yes, a "N× speed" chip on every shot |
| Full walkthrough | Waiting and typing are sped up; no steps are cut. | Yes, a chip whenever the speed is not 1× |
| Product video | Highlights only, with a speed chip on every shot | Yes |

Nothing is reordered. No result is shown before the action that produces it.

## Three viewing levels

1. **Home preview (~24 s, loops)**: meeting start → bilingual transcript → live summary. These are chapters 1–2 with chapter captions and speed chips. Source: `video/src/Preview.tsx`, composition `HomePreview`.
2. **Full walkthrough (3–5 min)**: all nine chapters, with chapter navigation, play/pause, progress, replay and fullscreen. EN subtitles are burned in or shipped as WebVTT, plus a ZH `.vtt`.
3. **Deck (~16 slides)**: uses stills and short loops from the same recording.

## Chapter markers (from the latest recording)

<!-- markers:start -->
| Chapter | t (s) | Marker |
|---|---|---|
| 1 | 1.5 | Home: start a new meeting |
| 1 | 3.4 | Title, date, time zone |
| 1 | 10.6 | Participants |
| 1 | 24.7 | Languages: bilingual live translation and outputs |
| 1 | 31.7 | Choose the demo source |
| 1 | 34.2 | Start meeting (consent) |
| 2 | 40.0 | Live: transcript + translation + summary + mind map |
| 2 | 70.5 | Code-switched speech and Chinese → English |
| 2 | 111.8 | Mind map grows as items are recognised |
| 2 | 121.6 | Confirm speaker identities (human step) |
| 3 | 132.5 | End meeting & finalize |
| 3 | 135.3 | Processing: real job states |
| 4 | 137.3 | Final summary and changes since live |
| 4 | 140.9 | Final mind map |
| 4 | 145.2 | Decisions, actions and owners |
| 4 | 151.8 | Requirements and acceptance criteria |
| 4 | 154.9 | Open a citation: original words |
| 5 | 159.9 | Blocking question: 500 what? |
| 5 | 167.3 | Human correction of the criterion |
| 5 | 177.5 | Updated draft: new version, other language flagged for review |
| 6 | 180.6 | Confluence preview |
| 6 | 186.1 | Approve this version and publish |
| 6 | 193.1 | Open the created page (mock Confluence) |
| 7 | 203.9 | New issue: project, type, summary, description, criteria |
| 7 | 209.1 | Approve and create |
| 7 | 217.0 | Returned key LOY-143: open the issue |
| 7 | 222.1 | Existing issue: LOY-101 matched from the meeting |
| 7 | 227.7 | Diff: append keeps existing text |
| 7 | 232.0 | Approve and update |
| 7 | 239.0 | Check LOY-101 after the update |
| 8 | 244.6 | Owner emails with real links |
| 8 | 247.6 | Wang Lei: check recipient and body |
| 8 | 258.1 | David Park: check recipient and body |
| 8 | 268.6 | Sent: mock outbox |
| 9 | 275.9 | Delivery overview: one meeting, every result |

Recording: 283.8 s, 3876 frames, app commit `686a6be`, recorded 2026-11-30.
<!-- markers:end -->
