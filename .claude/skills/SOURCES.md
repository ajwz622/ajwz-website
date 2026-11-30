# Agent skills used for the portfolio, deck and video

Installed at project level (`.claude/skills/`) so they load for this repository only.
Fetched 2026-11-30 with `git clone --depth 1`.

| Skill | Source | Commit | License | How it is used |
|---|---|---|---|---|
| frontend-slides | https://github.com/zarazhangrui/frontend-slides | 9906a34d640d2111f724544cbc50f7f130569ae1 | MIT (LICENSE kept) | Fixed 16:9 HTML deck architecture (viewport-base.css, stage scaling, keyboard navigation), style-preview workflow, PDF export approach |
| frontend-design | https://github.com/anthropics/skills (skills/frontend-design) | e4bb5d960d87126ff3b3a8af1a104b7db67560ba | Apache-2.0 (LICENSE.txt kept) | Visual direction, typography and restraint guidance for the website and previews |
| pptx | https://github.com/anthropics/skills (skills/pptx) | e4bb5d960d87126ff3b3a8af1a104b7db67560ba | Apache-2.0 (LICENSE.txt kept) | pptxgenjs structured deck rules, theme application, validation and rendering scripts |
| Remotion skills | https://github.com/remotion-dev/skills | a3f4098a2afd0e13f6a6f8c8760e275f75457ea9 | No license file in the repository | **Not copied.** Read for Remotion best practices (compositions, captions, rendering). The video project depends on the `remotion` npm packages, which have their own license (free for individuals; see https://www.remotion.dev/license). |

Trimmed: `frontend-slides/bold-template-pack/` and `plugins/` were not installed (the visual directions are user-specified, so the template pack is not needed).
