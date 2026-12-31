---
title: 停更六年后，用 Astro 5 和 AI 重写个人博客
description: 停更六年后，把 58 篇 Hexo 文章迁至 Astro 5 与 Tailwind 4，并接入 AI 协作发布规范。
pubDate: '2026-08-31T22:41:17+08:00'
category: Web
tags:
  - astro
  - tailwind
  - blog
  - ai-workflow
ai: agent
lang: zh
draft: false
---

这篇记录 2026 年 8 月底重构个人博客的选型、迁移和 AI 协作规范。旧站基于 Hexo，最后一次更新停在 2020 年元旦的《2019总结》。六年后重启写作，我不打算再从头折腾主题和依赖，而是用 Astro 5 + Tailwind CSS 4 重建骨架，把 58 篇历史文章原封不动迁过来，同时把 AI 协作写进站点规则里。

<!-- more -->

## 为什么离开 Hexo，选了 Astro 5

旧站跑在 Hexo + even 主题上，源码放私有仓库，本地 `hexo deploy` 推 `gh-pages`。这套流程当年够用，但搁置几年后再碰，问题很集中：依赖老化、主题改动牵一发动全身、Markdown frontmatter 缺少强校验。

重新选型时，我只看三个条件：**内容站优先、默认少 JS、能在构建期拦住错误**。最后选了 Astro 5（`^5.12.0`），配套清单刻意压得很薄：

| 依赖 | 用途 |
|---|---|
| `astro` | 内容集合（Content Collections）、内置 Shiki 双主题高亮 |
| `tailwindcss` + `@tailwindcss/vite` | Tailwind CSS 4 原生 Vite 集成 |
| `pagefind` | 构建后生成静态索引，全站搜索无后端 |
| `@astrojs/rss` / `@astrojs/sitemap` | 订阅源与站点地图 |
| `@fontsource-variable/inter` / `jetbrains-mono` | 可变字体自托管 |

不引入 React/Vue 之类前端框架，文章页保持零客户端 JS；只有搜索页按需加载 Pagefind。源码和构建产物收敛到同一个仓库，push 到 `main` 后由 GitHub Actions 自动执行 `npm ci` 和 `npm run build` 并部署到 GitHub Pages。

## 迁移 58 篇旧文章与兼容处理

旧站 58 篇文章横跨 2012-03-27 到 2020-01-01，以 Oracle、SQL Server、树莓派、VPS 和运维笔记为主。迁移靠 `scripts/migrate-hexo.mjs` 一次性跑完，重点不是“翻新内容”，而是**保持原貌**：

1. **原文零改写**：所有存量文章统一标记 `ai: "human"`，不做 AI 润色或改写。
2. **资源路径归一化**：把历史文章里的相对图片前缀统一整理到站点根路径（`/ref/...`、`/screenshots/...`），并规范代码块语言标签为小写。
3. **链接兼容**：旧 permalink 形如 `/2016/10/14/xxx/`，在 404 页捕获后跳转 `/blog/xxx/`；保留 `/atom.xml` 别名路由指向与 `/rss.xml` 对应的订阅源。
4. **域名切换**：自定义域名由 `io.itabas.com` 切到 `tech.itabas.com`，老域名通过 Cloudflare Redirect Rule 做 301。

## 把 AI 协作写成公开规范

如果只是让 AI 帮忙写文章而不立规矩，博客很快会充斥模板腔和编造数据。所以这次重构顺手搭了四层机制，并公开在 `/ai` 页面：

- **L1 内容层**：`src/content.config.ts` 用 Zod 强制校验 `title / description / pubDate / category / tags / ai / draft`，缺字段直接构建失败；`ai` 区分 `human`、`co-authored`、`agent`，全站渲染徽章。
- **L2 页面层**：根目录放置 `AGENTS.md`，完整规则放在 `docs/AI-EDITORIAL.md`，明确禁止编造版本号、链接与基准数据，命令块必须实测。
- **L3 协议层**：提供 `/llms.txt` 导览，在 `robots.txt` 对主流爬虫友好开放。
- **L4 流程层**：人出题、Agent 走分支起草、`npm run build` 校验、人工终审合并 PR 后 CI 自动上线。

日常新建文章只需要跑一行脚手架：

```bash
npm run new-post -- "标题" --tags a,b --category Tools --ai agent
npm run build
```

`npm run build` 同时执行 `astro build` 和 `pagefind --site dist`，schema 校验和静态索引一次过关。

## 小结与延伸

这次重构没有花精力做复杂评论系统或花哨动效，而是先把“内容即代码、历史可兼容、AI 有披露”的地基打稳。后续的目录（TOC）、代码块复制、文章级草稿/版本管理以及构建期摘要，都可以顺着 `docs/ROADMAP.md` 一点点往上加。博客重新开张，比功能齐全更要紧的是能持续写下去。

---

> **版本记录**：`v1.0`（2026-12-31 回溯起草，整理自 2026-08 阶段 `personal-blog` 仓库记录，2026-12-31 审核发布）。
