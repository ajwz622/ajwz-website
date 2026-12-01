# Full product demo: narration script v1 (≈6 min)

This script comes first. Shots and the real app operations are planned around it.

**Rules for every chapter:**
- Say the purpose first.
- Act on the highlighted target.
- Hold the result on screen for 2–3 s so it can be read.
- Never speed footage past 2×. Any speed change or cut wait is labelled on screen.

**Assets:**
- Guide narration: Kokoro synthetic voice, which is labelled on screen.
- Meeting: the "Points Redemption Refund" synthetic meeting, EN/ZH code-switched.

**What is live and what is mock:**
- Jira, Confluence and email are live only in the protected test environment once it is set up (see `HANDOFF.md` §7: AMDA Jira project, AMDA Confluence space, Gmail plus-aliases from the Mac). Until then, those chapters are recorded against the in-app mock and labelled MOCK.

**Order of the email chapter:**
- Emails are generated last, because each one links to the Confluence page and the Jira issues created in chapters 13–15.

| # | Chapter (≈s) | Purpose → action → result | EN narration | ZH narration |
|---|---|---|---|---|
| 1 | Create the meeting (20) | Purpose: set the meeting up. Action: new meeting, title, date, time zone, 6 participants, bilingual languages. Result: draft meeting page. | "Let's start where every project starts: a meeting. Zhen sets the title, time zone and the six people involved, and asks for English and Chinese output." | "一切从一场会议开始。设置标题、时区和六位参会人，输出选择中英双语。" |
| 2 | Play the meeting audio (15) | Purpose: a realistic mixed-language meeting. Action: choose the demo source and press Start, after the consent dialog. Result: status Capturing. | "This meeting is synthetic, but it sounds like a real one: people switch between English and Chinese mid-sentence." | "这是一场合成的会议，但和真实会议一样，大家会在中英文之间切换。" |
| 3 | Live transcript (25) | Purpose: capture who said what. Highlight: speaker, timestamp, language tag. Result: segments stream in. | "Each line gets a speaker, a timestamp and a language tag, so every later claim can point back to it." | "每一句都有发言人、时间戳和语言标记，后面的每个结论都能追溯回来。" |
| 4 | Translation both ways (25) | Purpose: everyone reads in their language. Highlight: the side-by-side columns. Result: EN→ZH and ZH→EN pairs. | "English is translated into Chinese, and Chinese into English. Names, numbers and ticket keys stay exactly as spoken." | "英文译成中文，中文译成英文。人名、数字和工单号保持原样。" |
| 5 | Summary and mind map grow (25) | Purpose: understand the meeting while it runs. Highlight: summary version and new mind-map nodes. | "While people are still talking, the summary and the mind map grow. When they fall behind the transcript, the app says so." | "会议还在进行，摘要和思维导图就在生长；落后于转录时，应用会提示。" |
| 6 | End the meeting (10) | Purpose: close capture cleanly. Action: End & finalize. | "When the meeting ends, the app waits for the last words and translations before it starts the final analysis." | "会议结束时，应用会等最后的发言和翻译完成，再开始终稿分析。" |
| 7 | Background processing (15, wait cut) | Purpose: show the real job states. Highlight: queued → running → done. Label: "waiting time cut". | "These are real background jobs. They survive restarts and retry on failure. I've cut the waiting time." | "这些是真实的后台任务，重启不丢失，失败会重试。等待时间已剪掉。" |
| 8 | Report, mind map, decisions, actions (35) | Purpose: what was decided and who does what. Highlight: decision list and owners. | "Here's the full report: decisions, open questions, and actions. An owner is only set when someone actually took the task." | "完整报告：决策、待确认问题和行动项。只有真正认领了任务的人才会被记为负责人。" |
| 9 | Requirements and acceptance criteria (25) | Purpose: something developers and QA can use. Highlight: one requirement and its criteria. | "This is the part a project manager cares about most: requirements with acceptance criteria that developers and testers read the same way." | "这是项目经理最关心的部分：带验收标准的需求，开发和测试读到的是同一份理解。" |
| 10 | Click a citation (15) | Purpose: trust. Action: click S014. Result: the source drawer shows the original words. | "Every fact has a citation. One click shows the exact words from the meeting." | "每条事实都有引用，点一下就能看到会议里的原话。" |
| 11 | Resolve an open question (25) | Purpose: humans settle ambiguity. Action: "500 — points or CNY?" → resolve as CNY (Finance), then edit the criterion. Result: a new version, and the other language flagged for review. | "'Any refund above 500.' 500 what? The app doesn't guess. Finance confirms it's CNY, and the criterion is updated as a new version." | "“超过 500 的退款”，500 是什么？应用不会猜。财务确认是人民币，标准更新为新版本。" |
| 12 | Human approval (20) | Purpose: control. Action: approve this exact version. Then show that editing after approval makes it stale. | "Approval is tied to this exact version. Change one word, and the approval no longer counts." | "审批绑定的是这一个版本。改一个字，原来的审批就失效。" |
| 13 | Publish to Confluence (25) | Purpose: one place for the minutes. Action: preview → approve → publish → open the page. | "The minutes go to Confluence, in the test space, only after approval. Here's the page it created." | "审批后，会议纪要发布到 Confluence 测试空间。这是刚创建的页面。" |
| 14 | Create a Jira issue (30) | Purpose: new work goes into the backlog. Action: project, issue type, content → approve → create → open the returned key. | "The refund tool is new work, so it becomes a new issue. Here's the key Jira returned, and the issue itself." | "退款工具是新工作，所以新建一个工单。这是 Jira 返回的编号和工单内容。" |
| 15 | Update an existing test issue (30) | Purpose: don't duplicate work. Highlight: the candidate and why it matched. Action: show the diff (append only) → approve → execute → open the issue. | "The refund rules already have an issue. The app matches it, shows exactly what will change, and only appends, so existing text stays." | "退款规则已经有工单了。应用找到它，展示改动内容，只追加不覆盖原文。" |
| 16 | Owner emails (30) | Purpose: each owner knows their part. Action: Wang Lei (Chinese) and David Park (English) → check recipient, body and links → approve → send to the test inbox. | "Each owner gets their own email, in their language, with links to the page and the issues we just created." | "每位负责人收到自己的邮件，用自己的语言，附上刚创建的页面和工单链接。" |
| 17 | Results and links (25) | Purpose: everything traceable. Action: the overview tab, then open the Jira issue, the Confluence page and the inbox. | "One meeting, every result, all linked back to the words that started it. That's how Zhen likes to run delivery." | "一场会议，所有产出，都能追溯到最初的那句话。这就是 Zhen 推进交付的方式。" |

**Total: ≈6:15.** A 45–60 s home preview takes chapters 2–4, then 11–12, then 14 and 17.
