---
title: 'Building a Personal Humanities Study With AI: Book Unbound and Six Mirrors'
description: 'Turning reading notes into interactive spaces with copyright-checked book packs, Luo Xiang dossiers, and a 24-node Six Mirrors concept graph.'
pubDate: '2026-11-29T16:18:45+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: AI
tags:
  - reading
  - knowledge
  - humanities
  - ai
ai: agent
lang: en
draft: false
---

For the first half of 2026, most of my AI side projects were developer utilities, monitors, and scaffolds. By October and November I wanted to test a quieter question: **can AI help turn the books and ideas I care about into interactive study spaces I actually revisit?** This post covers three connected builds — **Book Unbound** ([books.itabas.com](https://books.itabas.com)), the **Luo Xiang Deep-Read Hall**, and the **Six Mirrors** concept hub ([jingge.itabas.com](https://jingge.itabas.com)) — plus the copyright validator that keeps original-text boundaries strict.

<!-- more -->

> **Live Study Spaces**  
> [books.itabas.com (Book Unbound)](https://books.itabas.com) · [apps.itabas.com/yuanquanzhengyi/](https://apps.itabas.com/yuanquanzhengyi/) · [jingge.itabas.com (Six Mirrors Hub)](https://jingge.itabas.com) · [siwei.itabas.com](https://siwei.itabas.com) · [boyi.itabas.com](https://boyi.itabas.com) · [zizhi.itabas.com](https://zizhi.itabas.com).

## 1. Book Unbound: Put the Copyright Redline in Code

Scattered highlights across reading apps rarely survive the week. **Book Unbound** (`book-unbound`) turns a book into a chapter skeleton, original reading guides, and three entity indexes (`person`, `concept`, `motif`).

Before importing a single title, I encoded strict copyright limits inside the `book-unbind` skill and its validator:

1. Data packs (`data.js`) **never store full book text**. Every `summary`, `note`, `bio`, and entity card is original synthesis; direct quotes stay capped at one sentence.
2. Intermediate `scaffold.json` files extracted by `parse-book.mjs` stay outside git as temporary working files.
3. The validator rejects suspiciously long excerpts automatically (`summary > 600` chars, `note > 400` chars, card `> 300` chars).

```bash
node "<skill-dir>/scripts/parse-epub.mjs" <book.epub> --out /tmp/book-unbind
node "<skill-dir>/scripts/parse-book.mjs" <book.txt> --id <book-id> \
  --title "<title>" --author "<author>" --out /tmp/book-unbind
```

<figure>
  <img src="/images/building-personal-humanities-study-with-ai/books-unbound.png" alt="books.itabas.com Book Unbound library interface" loading="lazy" />
  <figcaption>Figure 1. Book Unbound (books.itabas.com): structured chapter guides and entity cards built without republishing source prose.</figcaption>
</figure>

## 2. Deep-Read Hall: Cross-Referencing Three Books Side by Side

Using the same original-commentary rule, `yuanquanzhengyi` organizes chapter-by-chapter study notes across three books by legal scholar Luo Xiang — *圆圈正义* (49 essays), *法治的细节* (30 essays), and *法律的悖论* (14 chapters). Putting related dilemmas and cases into one searchable dossier makes recurring ethical tensions far easier to compare than skimming chapters separately.

## 3. Six Mirrors: Interactive Sandboxes Beat Passive Summaries

Text guides are still passive. The **Six Mirrors** sites turn six domains into small interactive labs linked through [jingge.itabas.com](https://jingge.itabas.com)'s 24-node concept graph:

| Mirror | Domain | Interactive Core |
|---|---|---|
| **Mind** (`xinlixue`) | Jungian psychology | 20 core concepts & psyche map |
| **Thinking** (`siwei`) | Mental models | 12 vintage-ink plates, 12 sandboxes, fallacy clinic |
| **Game** (`boyi`) | Game theory | Payoff matrix, Axelrod tournament, commons & ultimatum sims |
| **Emotion** (`qinggan`) | Relationships & affect | Emotion wheel, Gottman 5:1 ledger, NVC rewriter |
| **History** (`zizhi`) | Historical decisions | 12 Chinese historical turning points analyzed via models |
| **Philosophy** (`zhejing`) | Stoic, Daoist, existential | 9 essays with local reflection exercises |

<figure>
  <img src="/images/building-personal-humanities-study-with-ai/siwei-mirror.png" alt="siwei.itabas.com Thinking Mirror mental models site" loading="lazy" />
  <figcaption>Figure 2. Thinking Mirror (siwei.itabas.com), pairing hand-drawn plates with interactive calculation sandboxes.</figcaption>
</figure>

On the hosting side, `boyi`, `qinggan`, and `zizhi` share a single Cloudflare Worker (`mirrors`) routed by `Host` header — keeping new humanities sites at zero extra Worker slots.

## Trade-off: Why Passive AI Summaries Don't Stick

Generating a 500-word summary of a chapter takes seconds and feels productive — until you forget it the next morning. Building a payoff matrix, writing a fallacy-spotting drill, or drafting a plate forces your own assumptions out into the open. The downside is real time spent verifying facts and editing tone; AI lowers the UI cost, not the reading cost.

## References

- Book Unbound — [https://books.itabas.com](https://books.itabas.com)
- Luo Xiang Deep-Read Hall — [https://apps.itabas.com/yuanquanzhengyi/](https://apps.itabas.com/yuanquanzhengyi/)
- Six Mirrors Hub — [https://jingge.itabas.com](https://jingge.itabas.com)
- Thinking / Game / History Mirrors: [siwei.itabas.com](https://siwei.itabas.com) · [boyi.itabas.com](https://boyi.itabas.com) · [zizhi.itabas.com](https://zizhi.itabas.com)
- Related UI post: [De-Slopping AI-Generated UI](/blog/de-slop-ai-generated-ui-practice/)

---

> **Revision log**: `v2.0` (2026-12-31, upgraded with live screenshots of `books.itabas.com` and `siwei.itabas.com`, `parse-book.mjs` CLI snippet, Six Mirrors table, and English primary edition; original `v1.0` published `2026-11-29`).
