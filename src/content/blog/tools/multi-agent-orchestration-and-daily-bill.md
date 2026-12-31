---
title: 'Multi-Agent Worktrees & Thermal-Receipt Token Bills: Managing Agents Like a Team'
description: 'When parallel agent worktrees help vs. hurt, plus how I built a read-only SQLite + Playwright daily token receipt inspired by @randyloop.'
pubDate: '2026-12-10T20:49:13+08:00'
updated: '2026-12-31T15:30:00+08:00'
category: Tools
tags:
  - multi-agent
  - orca
  - token-cost
  - tooling
ai: agent
lang: en
draft: false
---

One coding agent handles a small utility cleanly. Once a project grows into several subsystems — gameplay, persistence, UI panels, and assets moving at once — a single chat thread fills with stale assumptions and context drift. This post covers the two tools I started leaning on late this year: **coarse-grained multi-agent pipelines** (with explicit rules on when *not* to parallelize), and **`daily-bill`**, a zero-overhead thermal-receipt PNG generator that reads local SQLite logs so token spend stays visible.

<!-- more -->

> **Source & Inspiration**  
> The thermal-receipt format for `daily-bill` was sparked by **@randyloop's tweet** ([*"今天的班就上到这儿了"*](https://x.com/randyloop/status/2102372332547571726)). The multi-agent pipeline draws from the *"Vibecoder Dream"* orchestrator-executor workflow documented inside my local `game-agent-pipeline` and `orca-cli` skills.  
> **What I changed**: Instead of chasing "max parallelism," I treat worktree isolation strictly as a module-level tool and pair it with a concrete daily receipt so runaway retries or model mistakes show up fast.

## When Multi-Agent Parallelism Helps (and When It Hurts)

Splitting work across multiple agents in parallel git worktrees feels productive until you spend the evening untangling merge conflicts over shared types. In `game-agent-pipeline`, I codified a strict staged chain with machine-checkable gates between stages:

```text
Phase 0 (human input) -> Phase 1 (GDD contract) -> Phase 2 (skeleton, new repos only)
                                                          |
                                                          v
                                          Phase 3 (module parallel fan-out)
                                                          |
                                                          v
                                          Phase 4 (serial asset pipeline) -> Phase 5 (QA)
```

| Scenario | Strategy | Why |
|---|---|---|
| New project with >= 3 independent systems | Full pipeline (skeleton first) | Shared interfaces prevent parallel drift |
| Existing repo adding 1–2 isolated features | GDD delta -> parallel fan-out | Low merge surface across module boundaries |
| Single-file fix or tiny script | **Single agent sequentially** | Orchestration overhead exceeds actual work |
| Performance, game feel, networking, balance | **Single owner only** | Cross-cutting concerns collide if split |

The lesson was humbling: once coding speed rises, **interface contracts and integration review** become the real bottleneck. Running agents starts feeling less like typing and more like managing a small engineering team.

## `daily-bill`: Turning Local SQLite Usage Into a Receipt

When you run parallel sessions across days, "how many tokens did I actually burn yesterday?" becomes hard to answer by feel. I wrote `daily-bill` to read `~/.zcode/cli/db/db.sqlite` directly — safely, even while the CLI is running — and render a crisp 480px thermal receipt at `2x` scale.

<figure>
  <img src="/images/multi-agent-orchestration-and-daily-bill/daily-bill-sample.png" alt="Sanitized daily-bill thermal receipt showing token usage, cache hit rate, and 7-day trend" loading="lazy" />
  <figcaption>Figure 1. A sanitized daily-bill receipt rendered from real local SQLite data (machine name and private repo labels scrubbed for publication).</figcaption>
</figure>

The core collector (`daily-bill/scripts/collect.py`) opens SQLite with a read-only URI and validates every date argument before passing it as a bound parameter:

```python
def resolve_date(s: str) -> str:
    s = s.strip().lower()
    if s == "today":
        return Date.today().isoformat()
    if s == "yesterday":
        return (Date.today() - timedelta(days=1)).isoformat()
    return datetime.strptime(s, "%Y-%m-%d").date().isoformat()


def open_ro() -> sqlite3.Connection:
    if not DB.exists():
        sys.exit(f"db not found: {DB}")
    con = sqlite3.connect(f"file:{DB.as_posix()}?mode=ro", uri=True)
    con.row_factory = sqlite3.Row
    return con
```

From there, `build.mjs` injects the aggregated JSON into `scripts/template.html` and uses `playwright-core` + local Chromium to save `<date>.png`, `<date>.html`, and `<date>.json` into `~/zcode-bills/` (213 files generated between `2026-09-12` and `2026-12-25`). Plan-included providers stay flagged as `plan=True` (`cost=0`), while metered providers estimate cost from OpenRouter rates using plain input, cache-read, cache-write, and output tokens.

## Four Bugs I Hit Building the Receipt

1. **SQL string interpolation blocked by security lint**: Mimosa flagged f-string SQL immediately. Keeping every query as a literal string with `:d` bound parameters (plus `strptime` validation) fixed it cleanly.
2. **Mixed-case model identifiers**: The local DB logged both `GLM-5.3-Flash` and `glm-5.3-flash`, splitting totals across two rows until normalized with `lower()`.
3. **Long MCP tool names breaking layout**: Strings like `mcp__plugin_xxx__yyy` blew out the 480px receipt column; `shortTool()` strips prefixes and prints only the trailing action name.
4. **Missing zero-usage days in the 7-day bar chart**: SQL `GROUP BY` skips empty days, shrinking the chart to fewer than 7 bars unless zero rows are backfilled before rendering.

## Key Takeaways

Multi-agent worktrees pay off only when modules are cleanly decoupled behind written contracts — and making daily spend visible as a single readable receipt changes how quickly you notice runaway loops or cold caches.

## References

- Receipt inspiration tweet by `@randyloop` — [https://x.com/randyloop/status/2102372332547571726](https://x.com/randyloop/status/2102372332547571726)
- Related verification piece: [Reading @poteto and the Verification Pyramid](/blog/poteto-all-code-is-slop-and-verification-pyramid/)
- SQLite URI read-only mode docs — [https://www.sqlite.org/uri.html](https://www.sqlite.org/uri.html)

---

> **Revision log**: `v2.0` (2026-12-31, upgraded with `@randyloop` tweet attribution, sanitized receipt PNG, `collect.py` snippet, parallelism matrix, and English primary edition; original `v1.0` published `2026-12-10`).
