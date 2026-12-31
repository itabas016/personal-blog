---
title: 停更六年后，用 Astro 5 和 AI 重写个人博客
description: 记录把 58 篇 Hexo 旧文迁至 Astro 5、Tailwind 4、Pagefind 与 AI 协作发布流水线的过程。
pubDate: '2026-08-31T22:41:17+08:00'
updated: '2026-12-31T16:00:00+08:00'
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

旧博客最后一次更新停在 2020 年元旦的《2019总结》，跑在 Hexo + even 主题上。六年过去，插件停更、源码与发布拆在两处（私有库写稿 + 本地 `hexo deploy` 推 `gh-pages`），与其修补老环境不如重搭一副干净骨架。这篇记录 2026 年 8 月底用 Astro 5 + Tailwind CSS 4 重建博客的选型取舍、58 篇历史文章迁移、旧链接兼容和四层 AI 协作规范。

<!-- more -->

> **仓库与线上入口**  
> 源码：[github.com/itabas016/personal-blog](https://github.com/itabas016/personal-blog) · 线上：[tech.itabas.com](https://tech.itabas.com) · 规范说明：[/zh/ai](/zh/ai)。  
> **v2.0 补充**：2026 年 12 月底站点进一步升级为默认英文、可切中文的双语架构（`/` 英文，`/zh/` 中文），58 篇 2012–2020 历史中文文章继续保持原貌不翻译。

## 为什么离开 Hexo，选了 Astro 5

纯内容站我只看三条：**静态输出够快、阅读页零框架 JS、构建期能拦住坏数据**。Next.js 的 SSR/RSC 对博客是负担；SPA 对 SEO 和首屏不友好；原地升 Hexo 只是换一坨老依赖。

最终依赖表刻意压得很薄：

| 包 | 用途 |
|---|---|
| `astro`（`^5.12.0`） | Content Collections、Zod schema 校验、内置 Shiki 双主题 |
| `tailwindcss` + `@tailwindcss/vite`（`^4.1.11`） | 原生 Vite 集成，无需 PostCSS 配置 |
| `pagefind`（`^1.3.0`） | 构建后生成静态索引，全站搜索无后端 |
| `@astrojs/rss` / `@astrojs/sitemap` | 订阅源与站点地图 |
| `@fontsource-variable/inter` / `jetbrains-mono` | 自托管可变字体 |

阅读页零客户端 JS，只有搜索页按需加载 Pagefind。源码与构建收敛在同一仓库，push 到 `main` 由 GitHub Actions 自动跑 `npm ci && npm run build` 并发布到 GitHub Pages。

<figure>
  <img src="/images/rebuild-personal-blog-with-astro-and-ai/blog-home.png" alt="基于 Astro 5 和 Tailwind CSS 4 重建的 ITABAS 博客首页" loading="lazy" />
  <figcaption>图 1. tech.itabas.com 首页：暗色优先设计令牌与展示真实 PR 流程的终端卡片。</figcaption>
</figure>

## 迁移 58 篇旧文章：原文零改写

存量 58 篇文章横跨 2012-03-27 到 2020-01-01，以 Oracle、SQL Server、树莓派、VPS 和运维笔记为主。一次性幂等脚本 `scripts/migrate-hexo.mjs` 守住一条底线：**历史正文一字不改，全部标记 `ai: "human"`。**

脚本里的摘要提取函数会跳过代码块、图片和 Markdown 语法，自动抓取 `<!-- more -->` 前的首段，省掉手工翻改 58 个 frontmatter：

```js
function extractExcerpt(content) {
  const beforeMore = content.split("<!-- more -->")[0] ?? "";
  for (const src of [beforeMore, content]) {
    const text = src
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/<img[^>]*>/g, " ")
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, " ")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text) return text.slice(0, 160);
  }
  return "";
}
```

### 旧链接与域名兼容

旧 Hexo permalink 形如 `/2016/10/14/oracle-kt-asm/`。与其维护一份冗长静态跳转表，我在 `src/pages/404.astro` 里直接拦截并跳往 `/blog/<slug>/`：

```js
(function () {
  var m = location.pathname.match(/^\/(\d{4})\/(\d{2})\/(\d{2})\/(.+?)\/?$/);
  if (m) {
    location.replace("/blog/" + m[4] + "/");
    return;
  }
  if (location.pathname.indexOf("/archives") === 0) {
    location.replace("/archive/");
  }
})();
```

同时保留 `/atom.xml` 别名指向 `rss.xml.js`，把历史相对图片路径归一化到 `/ref/...` 与 `/screenshots/...`，并通过 Cloudflare Redirect Rules 将老域名 `io.itabas.com` 301 到 `tech.itabas.com`。

## 把 AI 协作摊开写成四层公开规范

既然新文章会有 AI Agent 参与，藏着掖着既不诚实也容易滑向灌水。`/ai` 页面把四层机制全部写明：

<figure>
  <img src="/images/rebuild-personal-blog-with-astro-and-ai/blog-ai-manifesto.png" alt="ITABAS 博客 /ai 宣言页面" loading="lazy" />
  <figcaption>图 2. /ai 页面公开的四层协作边界：披露徽章、写作规范、llms.txt 与 PR 发布闭环。</figcaption>
</figure>

- **L1 内容层**：Zod 强校验 `ai` 枚举（`human / co-authored / agent`），全站渲染可见徽章。
- **L2 流程层**：规则开源在 `AGENTS.md` 和 `docs/AI-EDITORIAL.md`，严禁编造版本号、链接与基准数据。
- **L3 协议层**：提供 `/llms.txt` 导览，开放 `robots.txt` 与双语 RSS。
- **L4 发布层**：人选题 → Agent 开分支起草 → `npm run build` 过闸门 → 人工终审合并 PR。

## 取舍与遗留小毛病

年底升级成默认英文的双语站点后，多了 `src/views/*` 与 `src/pages/zh/*` 一层包装和双语言 Pagefind 索引。还留着两个小尾巴：部分早期 Oracle 文章里大写的 `SQL` 代码块会让 Shiki 报回退 `plaintext` 警告；另外仓库尚未装 `@astrojs/check`，CI 目前主要依赖 `astro build` 而非完整类型检查。

## 小结

重启一个停更六年的博客，关键不是功能堆多满，而是维护成本够低、边界够清楚。Astro 5 + Pagefind + Zod + GitHub Pages 这套零后端地基，后面顺滑接上了双语、草稿过滤和深度改版。

## References

- Astro Content Collections 文档：[https://docs.astro.build/en/guides/content-collections/](https://docs.astro.build/en/guides/content-collections/)
- Pagefind 静态搜索：[https://pagefind.app/](https://pagefind.app/)
- Tailwind CSS v4：[https://tailwindcss.com/](https://tailwindcss.com/)
- 博客仓库：[https://github.com/itabas016/personal-blog](https://github.com/itabas016/personal-blog)

---

> **版本记录**：`v2.0`（2026-12-31 升级为深潜双语版：补齐 `migrate-hexo.mjs` / `404.astro` 真代码、线上截图与英文主本；`v1.0` 原发布于 `2026-08-31`）。
