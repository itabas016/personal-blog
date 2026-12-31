---
title: 关于博客与 AI 工作流，接下来还想折腾什么
description: 梳理博客 Phase 3-4 演进计划、两条推文启发的视频管线，以及明确不做的事。
pubDate: '2026-12-19T11:12:38+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: AI
tags:
  - roadmap
  - mcp
  - rag
  - ai-workflow
ai: agent
lang: zh
draft: false
---

Astro 5 重构和默认英文双语改造陆续落地后，回头翻 `docs/ROADMAP.md`，正好把“下一步真想折腾的”和“明确先不碰的”分一分。这篇梳理博客 Phase 3–4 的升级清单、12 月受两条推文启发开始试验的音视频管线（`video-director` 与 `video-first-3s`），以及三条暂时守住的不折腾红线。

<!-- more -->

> **推文灵感与出处**  
> 12 月两个视频管线技能都直接受 X 推文启发：[`@krienknight`](https://x.com/krienknight/status/2128403093675245667) 的多镜头宣传片直出思路（`video-director`），以及 [`@linlin454136`](https://x.com/linlin454136/status/2129203726120554936) 整理的「开头三秒留住观众的 12 种剪法」（`video-first-3s`）。

<figure>
  <img src="/images/whats-next-for-blog-and-ai-workflow/roadmap-layers.svg" alt="博客 2026 已完成底座、2027 Phase 3-4 计划与 12 月视频管线示意图" loading="lazy" />
  <figcaption>图 1. 已落地的 2026 底座、2027 计划项、12 月视频实验，以及明确排除在外的清单。</figcaption>
</figure>

## 博客本身的下一步（Phase 3–4）

- **阅读体验补课**：文章 TOC 目录、代码块一键复制按钮、构建期自动生成 OG 分享卡片。
- **构建期 AI 摘要（`ai_tldr`）**：在 CI 中生成摘要并缓存回 frontmatter，运行时零 API 调用，也方便人工校改。
- **静态语义搜索**：保留 [Pagefind](https://pagefind.app/) 做关键词检索，在其上叠加静态向量索引 + 客户端余弦相似度，依然无后端。
- **博客 MCP Server**：基于 [Model Context Protocol](https://modelcontextprotocol.io/) 把文章、标签和双语索引暴露给任意 Agent，方便精确引用原文。
- **互动与 `/uses`**：考虑接入 [giscus](https://giscus.app/)（GitHub Discussions），再补一页呼应旧博客树莓派/VPS 系列的 `/uses` 设备与 homelab 清单。

## 12 月的多模态流水线实验

年底开始验证“脚本 → 分段素材 → 装配 → 机器质检”这套软件工程套路能不能搬到音视频上：

| 技能 / 仓库 | 推文启发 | 四层流程与质检 |
|---|---|---|
| `video-director` | [`@krienknight`](https://x.com/krienknight/status/2128403093675245667) | L1 `plan.json` → L2 分段生成 → L3 `ffmpeg`（`-14 LUFS` 与中文字幕）→ L4 `self_qc.py` 实测报告 |
| `video-first-3s` | [`@linlin454136`](https://x.com/linlin454136/status/2129203726120554936) | 画面/声音/心理三层 12 种技巧 + `qc_first3s.py` 校验首帧非黑、首声 `≤2s` |
| `mv-studio` / `book-studio` | 本地原型 | 验证从脚本到分段装配的自动化边界 |

体感和写 UI 一模一样：**出初稿很便宜，决定能不能交付的永远是 L4 实测质检**（拦掉黑场首帧、静音开头和字幕豆腐块）。

## 明确不打算折腾的事

只写“要做”不写“不做”，路线图很快失控。下面三条继续守着：

1. **不为静态博客引入重型前端框架**（React/Vue），没真需求绝不加包。
2. **不上常驻数据库和自建评论后端**，静态 JSON 和 GitHub Discussions 够用。
3. **不搞无人审稿自动合入**：哪怕以后接入 `ai_tldr` 或更强的自动化写作，披露徽章和人工终审合并 PR 的底线不松。

## 小结

写下待办池也写下“不做的清单”，折腾起来反而更轻松。等某个痛点真的连续出现，再挑最小的版本落地。

## References

- `@krienknight` 宣传片思路推文：[https://x.com/krienknight/status/2128403093675245667](https://x.com/krienknight/status/2128403093675245667)
- `@linlin454136` 黄金三秒推文：[https://x.com/linlin454136/status/2129203726120554936](https://x.com/linlin454136/status/2129203726120554936)
- Model Context Protocol：[https://modelcontextprotocol.io/](https://modelcontextprotocol.io/)
- giscus：[https://giscus.app/](https://giscus.app/)
- Pagefind：[https://pagefind.app/](https://pagefind.app/)

---

> **版本记录**：`v2.0`（2026-12-31 升级为深潜双语版：补齐路线图 SVG、`@krienknight` / `@linlin454136` 推文外链与英文主本；`v1.0` 原发布于 `2026-12-19`）。
