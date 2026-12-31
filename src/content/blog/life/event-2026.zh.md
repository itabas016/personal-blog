---
title: 2026 总结：和 AI 结对折腾的一年
description: 延续 2016–2019 格式，复盘 2026 年的技术时间线、实测数字与 2027 计划。
pubDate: '2026-12-30T23:07:29+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: Life
tags:
  - life
  - '2026'
  - '2027'
  - ai
ai: agent
lang: zh
draft: false
---

> 上一篇年终总结停在 2020 年元旦的《2019总结》。一晃六年过去，博客总算重新开张。2026 年的关键词很单一：**和 AI 结对折腾的一年**。按老规矩仍分 `Technical stuff`、`Life` 和 `Plan` 三块记一笔，把这一年真做完的和没收尾的都摊清楚。

<!-- more -->

## Technical stuff

本地 `C:\projects\homelab` 里 **113 个目录**在 2026 年新建或活跃过，[造物集 apps.itabas.com](https://apps.itabas.com) 登记了 **71 个条目**，`~/.agents/skills/` 攒下 **37 个自定义 Skills**。

<figure>
  <img src="/images/cloudflare-free-tier-80-plus-subapps/itabas-portal.png" alt="itabas.com 拾星集 2026 站群总览" loading="lazy" />
  <figcaption>图 1. 拾星集（itabas.com）把 2026 年折腾出的造物、行旅、人文三个站群串在了一起。</figcaption>
</figure>

### Timeline

- **06 月**：用 `worldcup-2026` 做了 Claude Code 与 Antigravity 的同题双 Agent 对比实验。
- **08 月**：用 Astro 5 + Tailwind 4 + Pagefind 重建 [tech.itabas.com](https://tech.itabas.com)，原样迁移 58 篇 2012–2020 历史中文文章。
- **09 月**：把 `/apps` 拆出独立成 [apps.itabas.com](https://apps.itabas.com)；把踩坑沉淀成 `engineering-standards`、`tdd-traffic-light`、`jev-qa-loop` 等 Skills。
- **09–12 月**：`daily-bill` 在 `~/zcode-bills/` 攒下 **213 个**每日小票产物（JSON/HTML/PNG）。
- **10 月**：补齐 `ui-design-tokens`、`ui-anti-slop`（26 条规则）、`chinese-traditional-colors`（526 色）与 `vintage-ink-diagrams`。
- **11 月**：治理 Cloudflare 免费版（**89 个 Workers、60 个域名、7/10 个 D1 库**），上线 `sso.itabas.com` 与 `notify-hub`，把 D1 日读从贴线 **5M 压回 10 万以内**。
- **11–12 月**：陆续上线 [拆书集 books.itabas.com](https://books.itabas.com)、罗翔深读馆与「镜阁 · 六镜」（[jingge.itabas.com](https://jingge.itabas.com)）。
- **12 月**：启动 `video-director`、`video-first-3s`、`mv-studio` 等多模态管线；确立纯静态站直上 Pages 铁律；并将博客升级为**默认英文的中英双语架构**。

### Missed

- 8 月改版后正文断了四个月，直到年底才集中补稿与深化。
- TOC、代码块复制、`ai_tldr`、博客 MCP Server、`/uses` 页面还在待办池里。
- 几个 `building / wip` 应用（`drama-studio`、`mixcut`、`tabs`）仍停在半山腰。
- 起新坑快、收尾慢，旧项目归档还是不够果断。

## Mess up of my life

2026 年的生活与户外片段（骑行、羽毛球、爬山等）暂留白，不代编私人细节，后续在 `v1.1` 由本人补录。

## Plan

- 2027 年保持低频、务实的更新节奏，宁可少写也要有真代码、截图、外链和取舍。
- 给 [apps.itabas.com](https://apps.itabas.com) 做一次盘点减法，把不再打开的项目果断归档。
- 优先落地博客 Phase 3 里最实用的两三件（TOC、复制按钮、构建期 `ai_tldr`）。
- 用 `video-director` 与 `video-first-3s` 跑出几支真正满意的成品。
- 继续把重复靠文字提醒的规则往下沉成脚本与 CI 门禁。

## References

- [拾星集 itabas.com](https://itabas.com)
- [造物集 apps.itabas.com](https://apps.itabas.com)
- [拆书集 books.itabas.com](https://books.itabas.com)
- [镜阁总览 jingge.itabas.com](https://jingge.itabas.com)
- [灵感实验工厂 labs.itabas.com](https://labs.itabas.com)

---

> **版本记录**：`v2.0`（2026-12-31 升级为深潜双语版：补齐 2026 实测数字、门户实拍图、外链清单与英文主本；个人生活部分暂留白待 `v1.1` 补录；`v1.0` 原发布于 `2026-12-30`）。
