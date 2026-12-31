---
title: 'What Is Next for This Blog and My AI Workflow'
description: 'Phase 3–4 blog plans (ai_tldr, static vector search, MCP server), Dec 2026 video pipelines inspired by X threads, and what I am refusing to build.'
pubDate: '2026-12-19T11:12:38+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: AI
tags:
  - roadmap
  - mcp
  - rag
  - ai-workflow
ai: agent
lang: en
draft: false
---

With the Astro 5 rebuild and bilingual EN/ZH upgrade shipped, looking back at `docs/ROADMAP.md` helps separate ideas worth building next from distractions worth skipping. This post outlines the planned Phase 3–4 upgrades for this blog, the December experiments pushing the same "pipeline + hard QC" mindset into video (`video-director` and `video-first-3s`), and a short explicit list of things I am *not* going to add.

<!-- more -->

> **Sources & Tweet Inspirations**  
> Two December video skills grew directly out of X threads: [`@krienknight`](https://x.com/krienknight/status/2128403093675245667) on multi-shot AI promo production (`video-director`) and [`@linlin454136`](https://x.com/linlin454136/status/2129203726120554936) on 12 techniques for holding viewers through the opening three seconds (`video-first-3s`).

<figure>
  <img src="/images/whats-next-for-blog-and-ai-workflow/roadmap-layers.svg" alt="Diagram showing shipped 2026 foundation, Phase 3-4 blog upgrades, December video pipelines, and deliberate exclusions" loading="lazy" />
  <figcaption>Figure 1. What already shipped in 2026, what sits on the 2027 backlog, and what stays deliberately out of scope.</figcaption>
</figure>

## Next on the Blog (Phase 3–4)

- **Reading ergonomics**: Article table of contents (TOC), one-click code-block copy buttons, and build-time Open Graph share cards.
- **Cached build-time TL;DR (`ai_tldr`)**: Generate summaries in CI and cache them inside frontmatter so runtime stays zero-API and humans can edit mistakes.
- **Static semantic search**: Keep [Pagefind](https://pagefind.app/) for fast keyword search and optionally layer static embeddings + client-side cosine similarity — still zero backend servers.
- **Blog MCP Server**: Expose posts, tags, and bilingual metadata over [Model Context Protocol](https://modelcontextprotocol.io/) so external agents can read and cite exact links cleanly.
- **Community & `/uses`**: Add [giscus](https://giscus.app/) (backed by GitHub Discussions) and a `/uses` page echoing the old Raspberry Pi / VPS posts with current hardware and homelab gear.

## December Multimodal Pipeline Experiments

Late in 2026 I started testing whether the same engineering structure used for software applies to short video and audio pipelines:

| Skill / Repo | Inspiration | Four-Layer / QC Design |
|---|---|---|
| `video-director` | [`@krienknight`](https://x.com/krienknight/status/2128403093675245667) | L1 `plan.json` → L2 segment gen → L3 `ffmpeg` (`-14 LUFS`, CJK subtitles) → L4 `self_qc.py` duration/frame/loudness report |
| `video-first-3s` | [`@linlin454136`](https://x.com/linlin454136/status/2129203726120554936) | 12 visual/audio/psychology hooks + `qc_first3s.py` checking non-black first frame and audio onset `<= 2s` |
| `mv-studio` & `book-studio` | Local prototypes | Early scripts verifying segment-to-assembly automation |

One lesson translated immediately from UI work: **generation is easy; delivery lives or dies in L4 automated QC** (catching silent intros, black opening frames, or missing CJK fonts before anyone watches).

## Deliberately Not Building

A roadmap without exclusions turns into bloat. Three boundaries stay locked for now:

1. **No heavy frontend UI framework** (React/Vue) on a static blog until an actual island requires it.
2. **No always-on database or self-hosted comment backend** when static JSON and GitHub Discussions cover the job.
3. **No auto-merge without human review** — even if `ai_tldr` or drafting pipelines automate further, disclosure badges and human PR approval remain non-negotiable.

## Key Takeaways

Keeping a written backlog next to an explicit "won't do" list keeps weekend experiments focused. When something hurts twice — or an itch sticks around for a month — pull the smallest version off the shelf and build it properly.

## References

- `@krienknight` multi-shot video tweet — [https://x.com/krienknight/status/2128403093675245667](https://x.com/krienknight/status/2128403093675245667)
- `@linlin454136` first-3-seconds tweet — [https://x.com/linlin454136/status/2129203726120554936](https://x.com/linlin454136/status/2129203726120554936)
- Model Context Protocol — [https://modelcontextprotocol.io/](https://modelcontextprotocol.io/)
- giscus — [https://giscus.app/](https://giscus.app/)
- Pagefind — [https://pagefind.app/](https://pagefind.app/)

---

> **Revision log**: `v2.0` (2026-12-31, upgraded with roadmap SVG diagram, `@krienknight` & `@linlin454136` tweet attributions, external links, and English primary edition; original `v1.0` published `2026-12-19`).
