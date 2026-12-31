---
title: 'Codifying Engineering Habits Into Agent Skills: Hard Gates Over Reminders'
description: 'How I turned recurring agent mistakes into 37 reusable skills under ~/.agents/skills/, covering baseline docs, SHA-256 test freezing, and evidence QA.'
pubDate: '2026-09-24T21:36:08+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: Tools
tags:
  - skills
  - tdd
  - engineering
  - ai-workflow
ai: agent
lang: en
draft: false
---

Explaining repository layout, commit conventions, and testing rules at the start of every new session gets old fast — and polite reminders drift anyway once a session grows long or switches models. My fix in 2026 was packaging recurring engineering habits into modular local skills under `~/.agents/skills/` (37 custom skills by December), pairing concise workflows with deterministic scripts. This post walks through the three gates I rely on most: `engineering-standards`, `tdd-traffic-light`, and `jev-qa-loop`.

<!-- more -->

> **Philosophy & Cross-Link**  
> Same core idea explored in [Reading @poteto and the Verification Pyramid](/blog/poteto-all-code-is-slop-and-verification-pyramid/): prose handles intent, while scripts, hashes, and hooks enforce the floor. Conventions follow [Conventional Commits](https://www.conventionalcommits.org/).

<figure>
  <img src="/images/codifying-engineering-habits-into-agent-skills/skill-loop.svg" alt="Three-gate loop showing engineering-standards, tdd-traffic-light, and jev-qa-loop" loading="lazy" />
  <figcaption>Figure 1. The three-gate workflow separating setup standards, frozen code-level tests, and evidence-backed acceptance.</figcaption>
</figure>

## Why Prompts Drift Across Sessions

When instructions live only inside a chat message, the same four failures repeat reliably:

1. New repos land in random folders with inconsistent structures.
2. Docs fall out of sync with API/schema edits in the same PR.
3. When a test fails, an agent quietly loosens the assertion to report "all green."
4. A summary claims "verified" based on reading the code rather than actually running it.

Turning each habit into a load-on-demand skill — backed by a tiny verification script wherever possible — stops re-explaining the basics every Monday.

## Gate 1: `engineering-standards` (Consistent Setup)

Every formal project starts from the same baseline checklist:

- **Fixed workspace root**: `C:\projects\homelab\<project-name>\`, matching repo and Worker names.
- **Five docs-as-code files**: `competitive-analysis.md`, `prd.md`, `design.md`, `api.md`, and `protocol.md` versioned alongside code (interface changes update docs in the same commit).
- **Dual remotes**: Private GitHub repo + self-hosted Gitea (`repos.itabas.com`), syncing milestone tags to both.
- **Security hygiene**: `.gitignore` always excludes `.mimosa/` (local scan artifacts), `.dev.vars`, and `.env*`.

## Gate 2: `tdd-traffic-light` (SHA-256 Frozen Tests)

Letting an agent write tests and implementation in one pass invites grading-yourself bias. `tdd-traffic-light` splits work into **Red → Freeze → Green → Refactor**:

```bash
# After Red phase (meaningful failing assertions): snapshot all test files
node "C:/Users/Roger Cui/.agents/skills/tdd-traffic-light/scripts/freeze-tests.mjs"

# After Green phase: verify zero edits, deletions, or new skip/only markers
node "C:/Users/Roger Cui/.agents/skills/tdd-traffic-light/scripts/verify-tests.mjs"
```

The snapshot alone deters accidental edits; attaching a `PreToolUse` hook (`guard-tests.mjs`) makes edits to frozen test paths fail hard at runtime:

```json
{
  "hooks": {
    "enabled": true,
    "events": {
      "PreToolUse": [
        {
          "matcher": "Write|Edit|ApplyPatch",
          "hooks": [
            {
              "type": "process",
              "command": "node",
              "args": [
                "C:/Users/Roger Cui/.agents/skills/tdd-traffic-light/scripts/guard-tests.mjs",
                "${ZCODE_PROJECT_DIR}/.tdd/TESTS_FROZEN"
              ],
              "timeoutMs": 5000
            }
          ]
        }
      ]
    }
  }
}
```

## Gate 3: `jev-qa-loop` (Evidence Over Self-Praise)

Unit tests prove code logic; they do not prove a button feels right or avoids console errors. `jev-qa-loop` enforces the same builder-vs.-grader split at the product layer:

1. Drive the running app with a real browser or simulation harness and write objective outputs (`assertions`, `console_errors`, `network_failures`, reproduction steps, observations) into `evidence.json`.
2. Score against an external rubric returning strictly one of `PASS`, `FAIL` (iterate on the weakest dimension), or `INCONCLUSIVE` (missing evidence — do *not* wave it through).

## Lessons From Maintaining 37 Skills

- **Stay slim**: Put only trigger criteria and actionable steps in `SKILL.md`; push long tables or templates into `references/`.
- **Abstract on the second failure**: Never design a grand skill before hitting a real mistake twice.
- **Audit your own prose bloat**: Honestly, several of my 37 skills still carry too many Markdown reminders that should be promoted down into small Node/Python checkers.

## Key Takeaways

Skills are runbooks for agents — and writing them forces you to articulate engineering instincts you previously carried only in your head. Pair every critical rule with a script, hash, or hook so compliance never depends on luck.

## References

- Conventional Commits — [https://www.conventionalcommits.org/](https://www.conventionalcommits.org/)
- Related deep-dive: [Reading @poteto and the Verification Pyramid](/blog/poteto-all-code-is-slop-and-verification-pyramid/)
- Related UI gate: [De-Slopping AI-Generated UI](/blog/de-slop-ai-generated-ui-practice/)

---

> **Revision log**: `v2.0` (2026-12-31, upgraded with three-gate SVG diagram, `PreToolUse` hook config, `tdd-traffic-light` CLI commands, and English primary edition; original `v1.0` published `2026-09-24`).
