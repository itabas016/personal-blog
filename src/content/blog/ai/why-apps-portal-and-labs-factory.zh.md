---
title: Vibe Coding 两个月后，为什么我单独拆出「造物集」和灵感工厂
description: 记录将 71 个小项目拆出博客成造物集，并用 Labs 筛掉碎念头的架构取舍。
pubDate: '2026-10-04T15:23:41+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: AI
tags:
  - vibe-coding
  - apps
  - labs
  - product
ai: agent
lang: zh
draft: false
---

8 月底重构博客时，我把 `/apps` 页面塞进了博客里，以为最多挂十来个小玩具。结果和 Agent 结对两个月，项目数很快超过了博客导航能舒舒服服承载的边界。9 月 25 日我把应用陈列彻底拆出成独立的「造物集」（[apps.itabas.com](https://apps.itabas.com)），同时搭起「灵感实验工厂」（[labs.itabas.com](https://labs.itabas.com)）来接住每天刷到的碎链接。这篇聊聊这两次拆分的动机，以及代码变便宜后真正卡脖子的东西：**筛选与克制**。

<!-- more -->

> **线上入口与仓库锚点**  
> [造物集 apps.itabas.com](https://apps.itabas.com) · [灵感实验工厂 labs.itabas.com](https://labs.itabas.com) · [AI 小说工坊 novel.itabas.com](https://novel.itabas.com) · [EnglishMate](https://englishmate.itabas.com) · [Jev Compass](https://ecom-dashboard.itabas.com)。  
> 迁移记录：`personal-blog` 提交 `cdb5bc9` / `bc7eafb` 移除 `apps.ts` 与首页速览区，旧路径 `/apps` 留重定向 stub。

## 为什么要把 `/apps` 拆出博客？

一开始改一个 `src/data/apps.ts` 很省事，但到 9 月下旬两个矛盾变得很扎眼：

1. **定位打架**：博客适合安静读长文和检索笔记，越塞越长的应用墙把首页焦点抢走了。
2. **节奏不同**：小应用每周都在改状态（`live / wip / building`）和封面图，没必要每次上下架都重跑一遍博客构建。

独立后的 `apps-portal` 目前收了 **71 个条目、8 个主题书架**：

| 书架 | 代表项目 |
|---|---|
| `01` 学与练 | `reading-challenge`、`immersive-reading`、`book-unbound`、`englishmate`、`prefix-portal`、`3d-study`、`zitie` |
| `02` AI 工坊 | `novelist-agent`、`lingxi`、`labs`、`tabs`、`jev-dashboard`、`market-portal` |
| `03–08` 声与影 / 星与野 / 人间烟火 / 古与今 / 工具 / 杂项 | 旅行三部曲、镜阁六镜、`got-wiki`、`qihun` 及各类手边工具 |

<figure>
  <img src="/images/cloudflare-free-tier-80-plus-subapps/apps-portal.png" alt="apps.itabas.com 造物集独立站界面" loading="lazy" />
  <figcaption>图 1. 独立运营的造物集（apps.itabas.com），让博客回到写作本身。</figcaption>
</figure>

## 用 `labs.itabas.com` 接住“刷完就忘的灵感”

原型成本从两周降到一个晚上后，瓶颈就从“能不能造出来”变成了“**哪些值得造**”。以前丢进收藏夹的链接，九成再也没点开过。

`labs.itabas.com` 把这条漏斗做成四步：

```text
捕获（PC 粘贴 / Android PWA 系统分享 / 书签脚本）
  → AI 自动调研（摘要 / 亮点 / 可复刻点 / 难度 / 建议栈 / 值不值得做）
  → 转产（需求规格 → 方案与任务拆解 → 实现要点 → 验收清单）
  → 进度推送通知
```

<figure>
  <img src="/images/why-apps-portal-and-labs-factory/labs-factory.jpg" alt="Labs 灵感实验工厂封面视觉" loading="lazy" />
  <figcaption>图 2. 来自造物集清单的 Labs 封面视觉——把碎灵感收拢成可筛选的工程漏斗。</figcaption>
</figure>

架构上把执行平面 `labs-runner` 拆到了独立私有库，仅通过 taskbook schema 和 runner 协议与 Web 端解耦。后续 `RFC-001`（Agent 工作区）和 `RFC-002`（多 Bot 频道 + Google Jules 云端异步 VM）又接上了 Webhook 入口（`/api/v1/inbound/capture`）与 GitHub 仓库/PR 查询，所有秘钥全部走 Wrangler secret。

## 取舍：代码便宜之后的稀缺品

71 个条目看着热闹，但也有好几个项目停在 `building` / `wip`（比如 `drama-studio`、`mixcut`、`tabs`）。现在最稀缺的不是写代码的速度，而是**持续投入的注意力与果断归档的决心**。真正有价值的不是塞满书架，而是留下每周自己真的会打开的那几个。

## 小结

把写作（`tech.itabas.com`）、陈列（`apps.itabas.com`）和筛选（`labs.itabas.com`）拆开后，每个仓库都轻了不少。当建造越来越容易，一条灵感流水线最值钱的功能其实是帮你说一句：**“这个先别做。”**

## References

- 造物集：[https://apps.itabas.com](https://apps.itabas.com)
- 灵感实验工厂：[https://labs.itabas.com](https://labs.itabas.com)
- 代表线上站点：[novel.itabas.com](https://novel.itabas.com) · [englishmate.itabas.com](https://englishmate.itabas.com) · [ecom-dashboard.itabas.com](https://ecom-dashboard.itabas.com)
- 关联阅读：[在 Cloudflare 免费版上养 80+ 个子应用](/zh/blog/cloudflare-free-tier-80-plus-subapps/)

---

> **版本记录**：`v2.0`（2026-12-31 升级为深潜双语版：补齐实拍与封面图、`labs-runner` 解耦架构、迁移提交号与英文主本；`v1.0` 原发布于 `2026-10-04`）。
