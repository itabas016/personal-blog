---
title: '2026 Year in Review: A Year of Pairing With AI'
description: 'Following the 2016–2019 annual recap format: verified 2026 technical milestones, honest misses, and a leaner 2027 plan.'
pubDate: '2026-12-30T23:07:29+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: Life
tags:
  - life
  - '2026'
  - '2027'
  - ai
ai: agent
lang: en
draft: false
---

> The last yearly recap on this blog stopped on January 1, 2020 (*2019总结*). Six years later, the site is running again with one unmistakable theme for 2026: **building alongside coding agents**. Following the old `Technical stuff` / `Life` / `Plan` format, here is an honest snapshot of what actually shipped, what got left half-done, and what stays focused in 2027.

<!-- more -->

## Technical stuff

Across `C:\projects\homelab`, **113 directories** were created or active in 2026, **71 projects** landed in the [apps.itabas.com](https://apps.itabas.com) catalog, and **37 custom skills** accumulated under `~/.agents/skills/`.

<figure>
  <img src="/images/cloudflare-free-tier-80-plus-subapps/itabas-portal.png" alt="itabas.com orbital portal linking the 2026 projects" loading="lazy" />
  <figcaption>Figure 1. The root orbital portal at itabas.com wrapping up the 2026 Maker, Travel, and Humanities belts.</figcaption>
</figure>

### Timeline

- **Jun**: Side-by-side dual-agent A/B test (`claude-code/worldcup-2026` vs. `antigravity/worldcup-2026`).
- **Aug**: Rebuilt [tech.itabas.com](https://tech.itabas.com) with Astro 5 + Tailwind 4 + Pagefind, preserving all 58 legacy 2012–2020 Chinese posts untouched.
- **Sep**: Spun `/apps` out into [apps.itabas.com](https://apps.itabas.com); turned repeated agent mistakes into local skills (`engineering-standards`, `tdd-traffic-light`, `jev-qa-loop`).
- **Sep–Dec**: Generated **213 daily receipt files** (JSON/HTML/PNG) in `~/zcode-bills/` via `daily-bill`.
- **Oct**: Shipped `ui-design-tokens`, `ui-anti-slop` (26-rule scanner), `chinese-traditional-colors` (526 colors), and `vintage-ink-diagrams`.
- **Nov**: Audited Cloudflare Free Tier (**89 Workers, 60 domains, 7/10 D1 DBs**), launched `sso.itabas.com` + `notify-hub`, and cut D1 reads from ~5M/day down under 100k/day.
- **Nov–Dec**: Built [books.itabas.com](https://books.itabas.com), Luo Xiang Deep-Read Hall, and the Six Mirrors hub ([jingge.itabas.com](https://jingge.itabas.com)).
- **Dec**: Started multimodal pipelines (`video-director`, `video-first-3s`, `mv-studio`), enforced pure-static sites back onto Cloudflare Pages, and upgraded this blog to **English-default bilingual EN/ZH**.

### Missed

- The blog stayed quiet for four months after the August rebuild before catching up in December.
- TOC, copy-code buttons, `ai_tldr`, Blog MCP Server, and `/uses` remain on the backlog.
- Several `building`/`wip` apps (`drama-studio`, `mixcut`, `tabs`) sit halfway finished.
- Fast to start, slow to prune — archiving old experiments still takes more discipline than creating them.

## Mess up of my life

Personal life and outdoor notes (cycling, badminton, hiking) are intentionally left blank here rather than fabricated by an agent, to be added personally in `v1.1`.

## Plan

- Keep writing at a low, honest cadence — depth, code, screenshots, and real links over volume.
- Audit `apps.itabas.com` and archive experiments I no longer open.
- Ship the two or three highest-leverage Phase 3 blog items (TOC, copy-code button, build-time `ai_tldr`) before touching heavier ideas.
- Turn `video-director` and `video-first-3s` into a couple of finished pieces worth sharing.
- Keep pushing repeated prose reminders down into deterministic scripts and CI gates.

## References

- [itabas.com (Star Portal)](https://itabas.com)
- [apps.itabas.com (Maker's Gallery)](https://apps.itabas.com)
- [books.itabas.com (Book Unbound)](https://books.itabas.com)
- [jingge.itabas.com (Six Mirrors Hub)](https://jingge.itabas.com)
- [labs.itabas.com (Labs Idea Factory)](https://labs.itabas.com)

---

> **Revision log**: `v2.0` (2026-12-31, upgraded with verified 2026 stats, portal visual, external links, and English primary edition; personal life section intentionally left blank for `v1.1`; original `v1.0` published `2026-12-30`).
