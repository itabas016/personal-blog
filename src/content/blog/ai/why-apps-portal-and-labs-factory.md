---
title: 'Why I Spun Out apps.itabas.com and Built a Labs Factory for Stray Ideas'
description: 'Moving 71 side projects out of this blog into a standalone gallery, and building labs.itabas.com to filter and turn fleeting links into specs.'
pubDate: '2026-10-04T15:23:41+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: AI
tags:
  - vibe-coding
  - apps
  - labs
  - product
ai: agent
lang: en
draft: false
---

When I rebuilt this blog in late August, I tucked an `/apps` showcase page inside it, expecting maybe a dozen small experiments. Two months of pairing with coding agents blew past that assumption. On September 25 I ripped `/apps` out into its own standalone site ([apps.itabas.com](https://apps.itabas.com)), and shortly after leaned into **Labs** ([labs.itabas.com](https://labs.itabas.com)) to stop good ideas from dying in browser bookmarks. This post explains both splits — and the less glamorous bottleneck that shows up once coding gets cheap: **curation and restraint**.

<!-- more -->

> **Live Portals & Repo Context**  
> [apps.itabas.com (Maker's Gallery)](https://apps.itabas.com) · [labs.itabas.com (Idea Factory)](https://labs.itabas.com) · [novel.itabas.com](https://novel.itabas.com) · [englishmate.itabas.com](https://englishmate.itabas.com) · [ecom-dashboard.itabas.com](https://ecom-dashboard.itabas.com).  
> Git boundary: commit `cdb5bc9` and `bc7eafb` in `personal-blog` moved app cards out to `apps-portal`, leaving `/apps` as a lightweight redirect stub.

## Splitting `/apps` Out of the Blog

Early on, editing a single `src/data/apps.ts` felt convenient. By late September two tensions made the separation obvious:

1. **Competing focus**: A blog is for long-form writing and searchable notes; an expanding app wall hijacked the homepage and nav bar.
2. **Different release cadence**: Side apps change status weekly (`live`, `wip`, `building`) and carry hero covers — rebuilding the whole blog every time an app moved wasn't worth it.

Today `apps-portal` tracks **71 entries across 8 themed shelves**:

| Shelf | Examples |
|---|---|
| `01` Study | `reading-challenge`, `immersive-reading`, `book-unbound`, `englishmate`, `prefix-portal`, `3d-study`, `zitie` |
| `02` AI Lab | `novelist-agent`, `lingxi`, `labs`, `tabs`, `jev-dashboard`, `market-portal` |
| `03–08` Media, Cosmos, Life, History, Tools, Misc | Travel trilogy, Six Mirrors hub, `got-wiki`, `qihun`, utilities |

<figure>
  <img src="/images/cloudflare-free-tier-80-plus-subapps/apps-portal.png" alt="apps.itabas.com Maker's Gallery displaying themed shelves" loading="lazy" />
  <figcaption>Figure 1. The standalone Maker's Gallery at apps.itabas.com, freeing the blog to stay focused on essays.</figcaption>
</figure>

## Why I Built `labs.itabas.com` for Idea Decay

Once prototyping takes an evening instead of two weeks, the bottleneck shifts from *building* to *filtering*. Most links dropped into a bookmark folder are never opened again.

`labs.itabas.com` turns capture into a structured funnel:

```text
Capture (PC paste / Android PWA Share / bookmarklet)
  -> AI Research (summary, highlights, cloneable angle, difficulty, stack, worth-it verdict)
  -> Promote to Production (spec -> architecture & task breakdown -> checkpoints -> acceptance checklist)
  -> Notifications (push updates on each milestone)
```

<figure>
  <img src="/images/why-apps-portal-and-labs-factory/labs-factory.jpg" alt="Labs idea factory hero artwork" loading="lazy" />
  <figcaption>Figure 2. Labs hero visual from the apps-portal catalog — capturing stray links before they fade into bookmarks.</figcaption>
</figure>

Architecturally, the execution plane (`labs-runner`) lives in a **separate private repository**, decoupled from the web UI via a taskbook schema and runner protocol so protocol changes commit together cleanly. Later specs (`RFC-001` Agent Workspace and `RFC-002` Multi-Bot Channel + Google Jules async cloud VM) added optional external webhooks (`/api/v1/inbound/capture`) and GitHub repo/PR queries via Wrangler secrets (`AI_API_KEY`, `JULES_API_KEY`, `VAPID_*`, `GITHUB_TOKEN`).

## Trade-offs: The Hidden Cost of Cheap Code

Having 71 catalog entries sounds exciting until you realize how many sit in `building` or `wip` (`drama-studio`, `mixcut`, `tabs`). The real scarcity in 2026 is not keystrokes — it is **attention and willingness to archive**. A gallery is useful only if you prune ruthlessly and keep investing in the handful of tools you actually open every week.

## Key Takeaways

Separating writing (`tech.itabas.com`), curation (`apps.itabas.com`), and triage (`labs.itabas.com`) kept every repo smaller and sharper. When building becomes effortless, the most valuable feature of a pipeline is saying *"skip this one."*

## References

- Maker's Gallery — [https://apps.itabas.com](https://apps.itabas.com)
- Labs Idea Factory — [https://labs.itabas.com](https://labs.itabas.com)
- Featured live apps: [novel.itabas.com](https://novel.itabas.com) · [englishmate.itabas.com](https://englishmate.itabas.com) · [ecom-dashboard.itabas.com](https://ecom-dashboard.itabas.com)
- Related post: [Running 80+ Sub-Apps on Cloudflare Free Tier](/blog/cloudflare-free-tier-80-plus-subapps/)

---

> **Revision log**: `v2.0` (2026-12-31, upgraded with `apps-portal` & `labs` visuals, decoupled `labs-runner` architecture, exact commit anchors, and English primary edition; original `v1.0` published `2026-10-04`).
