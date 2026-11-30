# Live test integrations (status 2026-11-30)

| System | Target | Status |
|---|---|---|
| Jira Cloud | `jiazhen8023.atlassian.net`, project **AMDA** ("AMDA Demo") | The app's real Jira client verified: "Authenticated as Angel Jia; project AMDA has 5 issue types." Seed issues for the update demo: **AMDA-1** "Refund redeemed points when a redemption order is cancelled" and **AMDA-2** "Customer service points adjustment tool" (label `demo-seed`). |
| Confluence Cloud | Space **AMDA** (id 262156), parent page **Meeting Notes** (id 425985) | The app's real Confluence client verified: "Space AMDA (id 262156) reachable, parent page 425985 found." |
| Credentials | Atlassian email + API token | Stored as a network secret on the cloud environment. The proxy injects it, and it never appears in code, `.env` or chat. The app runs with placeholder values and `NODE_USE_ENV_PROXY=1`. |
| Speech-to-text | Local Whisper medium (`tools/whisper-server` in the app repo) | Verified end to end in the app: 56 s of EN/ZH audio became 11 segments in 105 s on 4 CPU cores. 2026-11-30: also verified through the browser **microphone** path (Chromium fake mic playing `media-src/amda/sample-meeting.wav`): 30 s became 8 segments, "AMDA-1" recognised in English. Install note: the PyTorch CPU index redirects to `download-r2.pytorch.org`, which this environment's network does not allow; `pip install torch openai-whisper` from PyPI works instead. |
| Claude (translation, summary, extraction) | — | `ANTHROPIC_API_KEY` is saved as an environment variable on `ajwz-portfolio`, but the 2026-11-30 session's container started without it, so nothing has been verified with Claude yet. Environment variables reach a session only when it starts: run the Claude steps in a **new** session. Network secrets can't be used for `api.anthropic.com`. |
| Gmail | Plus-aliases of Zhen's Gmail | To be recorded on Zhen's Mac; needs Remote Control. |

App settings for the live run:

```bash
JIRA_MODE=real CONFLUENCE_MODE=real JIRA_BASE_URL=https://jiazhen8023.atlassian.net CONFLUENCE_BASE_URL=https://jiazhen8023.atlassian.net JIRA_PROJECT_KEY=AMDA CONFLUENCE_SPACE_KEY=AMDA CONFLUENCE_PARENT_PAGE_ID=425985
```

The demo meeting script refers to ticket keys by name. For the live run, the scenario variant uses AMDA-1 and AMDA-2 in place of LOY-101 and LOY-130, so "update an existing issue" targets the real seed issue.

Voices chosen: **English: Kokoro `af_bella`**, **Chinese: Kokoro `zf_xiaoxiao`**. Both are labelled "AI-generated voice".
