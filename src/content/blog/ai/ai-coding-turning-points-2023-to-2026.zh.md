---
title: 从套壳 ChatGPT 到 Agent 结对：这两年我用 AI 写代码的几个拐点
description: 回顾本地仓库从 2023 套壳聊天到 2026 Agent 结对的四个真实拐点。
pubDate: '2026-09-09T23:14:52+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: AI
tags:
  - ai
  - claude-code
  - agent
  - workflow
ai: agent
lang: zh
draft: false
---

翻 `C:\projects` 目录里的仓库记录，比看社交媒体上的各种“颠覆预言”诚实得多。从 2023 年初到 2026 年底，我用 AI 写代码的方式并没有丝滑进化，而是被一次次具体痛点逼着拐了四个弯。这篇对照本地真实项目目录和日期，复盘从“人肉剪贴板”走到“Agent 结对 + 硬门禁”的过程。

<!-- more -->

> **线索与延展阅读**  
> 下文项目名与日期均取自本地 `C:\projects` 目录记录，并参考了 GitHub [spec-kit](https://github.com/github/spec-kit) 的规格驱动思路与 [Claude Code](https://docs.anthropic.com/en/docs/claude-code/overview) 的协作流程。  
> 延伸阅读：[读「土豆姐」@poteto：为什么说 All Code Is Slop，以及她的验证金字塔](/zh/blog/poteto-all-code-is-slop-and-verification-pyramid/)。

<figure>
  <img src="/images/ai-coding-turning-points-2023-to-2026/coding-evolution.svg" alt="2023 到 2026 AI 编程工作流四个拐点演进图" loading="lazy" />
  <figcaption>图 1. 2023-02 至 2026-12 期间在 C:\projects 目录里留下的四个真实阶段。</figcaption>
</figure>

## 1. 2023 年初：套壳聊天与“人肉剪贴板”

2023 年 2 月到 5 月，本地拉了一堆早期开源壳：`chatgpt-web`（2023-03 拉取时已有 171 commits）、`chatgpt_tg_bot`、`edgegpt`、`ChatMate-GPT`，还有基于 Next.js 的 `weekly_report`。

那会儿模型写正则、查 SQL 语法、解释报错很好用，但它和代码仓库是完全割裂的：

```text
终端报错 → 复制 → 粘进聊天框 → 读猜测 → 手工改代码 → 再粘贴
```

改动超过三五个文件基本指望不上——人脑搬运上下文的上限摆在那儿。

## 2. 2025 年下半年：进编辑器与“先写规范”的尝试

2025 年本地开始出现 `.cursor/` 配置，行内补全和多文件建议让敲字快了很多，但也立刻暴露了新问题：**长会话漂移**。聊到第十轮，模型会悄悄忘掉开头定的约束，顺手改字段名或塞进多余依赖。

2025 年 10 月我建了 `spec-tutorial`（含 `.specify/` 目录）和 `tiny-tool`，试着在动手前先落需求规格与接口契约。模板当时很粗糙，却立下了一个后面一直管用的直觉：**写进仓库的书面契约，比对话框里的反复叮嘱寿命长得多。**

## 3. 2026 年 6 月：同题双 Agent 平行对比

真正的体感分水岭在 2026 年 6 月。做 `worldcup-2026`（Vite + React + Tailwind PWA）时，我干脆开两个目录做了同题 A/B 实验：

- `C:\projects\claude-code\worldcup-2026`
- `C:\projects\antigravity\worldcup-2026`

眼看着两个 Agent 各自读目录、装依赖、拼组件、跑构建、自己修报错，持续三年的“人肉搬运”彻底结束了。与此同时，下一个核心问题浮出水面：**如果 Agent 40 秒能改 15 个文件，我怎么确定它没顺手改坏第 4 条不变量？**

## 4. 2026 年 8 月起：持续结对与硬门禁

从 8 月重启 `personal-blog`、折腾 `deepseek-harness` 开始，到年底 `C:\projects\homelab` 里活跃目录超过 110 个，人的角色彻底换了位：

| 阶段 | 人的核心动作 | AI 角色 | 典型翻车点 |
|---|---|---|---|
| 2023 套壳聊天 | 复制粘贴拼上下文 | 片段生成器 | 不了解真实仓库结构 |
| 2025 IDE + Spec | 框选代码、写规格草稿 | 补全 / 局部重构助手 | 长会话遗忘约束 |
| 2026-06 双 Agent 对比 | 定目标、看产出 | 独立推进小项目 | 缺自动验收标准 |
| 2026-08+ 持续结对 | 立边界、审 diff、守门禁 | 协作执行工程师 | 上下文膨胀与范围蔓延 |

## 副作用：变快之后的新毛病

速度上来后，我踩到了一个 2023 年根本不会遇到的坑——**过度建造**。做一个原型从两周缩成一晚，很容易手痒同时起十几个半成品；规则文档也很容易越堆越厚，没人再回头审。

## 小结

模型每个季度都在换，但真正扛得住迭代的习惯其实很朴素：契约进 git、结果过硬门禁（构建/schema/测试），以及把人最值钱的判断力花在“决定不做什么”上。

## References

- GitHub Spec Kit：[https://github.com/github/spec-kit](https://github.com/github/spec-kit)
- Claude Code 官方文档：[https://docs.anthropic.com/en/docs/claude-code/overview](https://docs.anthropic.com/en/docs/claude-code/overview)
- 关联深潜：[读「土豆姐」@poteto：为什么说 All Code Is Slop，以及她的验证金字塔](/zh/blog/poteto-all-code-is-slop-and-verification-pyramid/)

---

> **版本记录**：`v2.0`（2026-12-31 升级为深潜双语版：补齐四阶段演进 SVG、本地仓库证据、副作用复盘与英文主本；`v1.0` 原发布于 `2026-09-09`）。
