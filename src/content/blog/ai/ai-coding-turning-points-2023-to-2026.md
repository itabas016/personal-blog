---
title: 'From ChatGPT Wrappers to Agent Pairing: Four Turning Points (2023–2026)'
description: 'Tracing my real local repo timeline from 2023 chat wrappers to 2025 IDE specs, a June 2026 dual-agent A/B test, and guardrail-driven pairing.'
pubDate: '2026-09-09T23:14:52+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: AI
tags:
  - ai
  - claude-code
  - agent
  - workflow
ai: agent
lang: en
draft: false
---

Looking back across `C:\projects` tells a more honest story than hype threads do. Between early 2023 and late 2026, my day-to-day AI coding workflow did not jump smoothly from "autocomplete" to "autonomous engineering" — it pivoted through four distinct stages, each triggered by a specific frustration. This post maps those four turning points directly against the local repos I actually cloned or built, and outlines how the human role shifted from copy-pasting snippets to reviewing diffs and owning hard gates.

<!-- more -->

> **Source & Evidence**  
> Every repository name and date below comes directly from my local `C:\projects` directory history, alongside GitHub's [spec-kit](https://github.com/github/spec-kit) workflow ideas and [Claude Code](https://docs.anthropic.com/en/docs/claude-code/overview) pairing habits.  
> Follow-up reading: [@poteto's Verification Pyramid](/blog/poteto-all-code-is-slop-and-verification-pyramid/) on why codebase gates beat prose prompts.

<figure>
  <img src="/images/ai-coding-turning-points-2023-to-2026/coding-evolution.svg" alt="Timeline diagram of four turning points from 2023 chat wrappers to 2026 agent pairing" loading="lazy" />
  <figcaption>Figure 1. Real local progression across C:\projects between February 2023 and late 2026.</figcaption>
</figure>

## 1. Early 2023: Wrappers and the Human Clipboard

From February to May 2023, the local folders were all about access and thin chat shells: `chatgpt-web` (171 commits pulled locally in March 2023), `chatgpt_tg_bot`, `edgegpt`, `ChatMate-GPT`, and a small Next.js `weekly_report` helper.

AI was genuinely useful for regexes, SQL snippets, and explaining unfamiliar stack traces, yet it had zero awareness of the repository. Every loop ran through the human clipboard:

```text
Error in terminal -> copy -> paste in chatbox -> read guess -> edit by hand -> repeat
```

Any change spanning more than three or four files broke down because the human could not keep pasting enough surrounding context accurately.

## 2. Late 2025: Moving Into the IDE & First Spec Attempts

By 2025, work moved inside the editor (`.cursor/`). In-line edits and multi-file suggestions cut typing time dramatically, only to reveal a subtler failure mode: **context drift**. Ten turns into a session, the model quietly forgot earlier constraints, swapped an API shape, or added an unneeded package.

In October 2025 I set up `spec-tutorial` (containing `.specify/`) and `tiny-tool` to test spec-driven development — writing down goals, constraints, and contracts before letting the assistant touch code. The templates were clumsy at first, yet they taught a lasting lesson: **written contracts inside the repo outlive verbal reminders inside a chat.**

## 3. June 2026: A Side-by-Side Dual-Agent Experiment

The real jump happened in June 2026, when I ran an informal A/B test building the exact same app (`worldcup-2026`, a Vite + React + Tailwind PWA with an updater) in two separate directories:

- `C:\projects\claude-code\worldcup-2026`
- `C:\projects\antigravity\worldcup-2026`

Seeing two coding agents independently read the tree, install packages, wire components, run builds, and recover from TypeScript/Vite errors ended the "human clipboard" era for good. It also surfaced the next problem: **if an agent can edit fifteen files in forty seconds, how do you verify it did not quietly break invariant #4?**

## 4. August 2026 Onward: Sustained Pairing With Hard Gates

Starting in August 2026 (`deepseek-harness`, `personal-blog` rebuild, and then over a hundred active folders under `C:\projects\homelab`), the loop inverted:

| Stage | Primary Human Job | AI Role | Typical Failure Mode |
|---|---|---|---|
| 2023 Wrappers | Copy/paste context | Snippet generator | Blind to real repo state |
| 2025 IDE + Spec | Highlight code, draft specs | Autocomplete / editor helper | Long-session drift |
| 2026-06 Dual-Agent A/B | Define goal, test output | Independent builder | Weak automated acceptance |
| 2026-08+ Agent Pairing | Set boundaries, review diffs, own gates | Collaborating engineer | Context bloat & scope creep |

## Trade-offs: What Got Worse

Faster execution created a brand-new failure mode I never had in 2023: **overbuilding**. When a working prototype takes one evening instead of two weeks, it is dangerously easy to spawn dozens of side projects that stay half-finished, or to let prose instructions grow into walls of text nobody audits.

## Key Takeaways

Models improve every quarter, but the habits that survive across model swaps are boring and durable: keep specs in git, verify outputs with build/schema/test gates, and treat the human's main job as scoping *what not to build*.

## References

- GitHub Spec Kit — [https://github.com/github/spec-kit](https://github.com/github/spec-kit)
- Claude Code overview — [https://docs.anthropic.com/en/docs/claude-code/overview](https://docs.anthropic.com/en/docs/claude-code/overview)
- Related deep-dive: [Reading @poteto and the Verification Pyramid](/blog/poteto-all-code-is-slop-and-verification-pyramid/)

---

> **Revision log**: `v2.0` (2026-12-31, upgraded with timeline SVG diagram, exact local repo evidence, trade-offs section, external links, and English primary edition; original `v1.0` published `2026-09-09`).
