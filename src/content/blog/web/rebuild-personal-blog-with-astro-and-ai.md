---
title: 'Rebuilding My Personal Blog After Six Quiet Years With Astro 5 and AI'
description: 'Migrating 58 legacy Hexo posts (2012–2020) into Astro 5, Tailwind CSS 4, Pagefind, and a transparent human-agent publishing pipeline.'
pubDate: '2026-08-31T22:41:17+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: Web
tags:
  - astro
  - tailwind
  - blog
  - ai-workflow
ai: agent
lang: en
draft: false
---

My old blog stopped on January 1, 2020 — a yearly recap titled *2019总结* running on Hexo with the *even* theme. Six years later, restarting on top of frozen plugins and an aging deploy split (private Bitbucket source, local `hexo deploy` to `gh-pages`) made less sense than rebuilding the skeleton cleanly. This post documents the Astro 5 + Tailwind CSS 4 architecture, how all 58 legacy Chinese posts were migrated untouched, how old URLs stay alive, and how the site itself encodes a public human-agent publishing workflow.

<!-- more -->

> **Repository & Live Site**  
> Source: [github.com/itabas016/personal-blog](https://github.com/itabas016/personal-blog) · Live: [tech.itabas.com](https://tech.itabas.com) · AI policy: [/ai](/ai).  
> **v2.0 note**: In late December 2026 the site was upgraded further to English-default bilingual routing (`/` EN, `/zh/` ZH) while keeping the 58 historical Chinese posts untranslated.

## Why Astro 5 Instead of Upgrading Hexo

For a pure content site, I wanted three things: **fast static output, zero framework JS on reading pages, and hard build-time validation**. Next.js brings SSR/RSC complexity a blog does not need; SPA frameworks hurt SEO and initial paint; upgrading Hexo mostly trades one plugin mudball for another.

The dependency list stays deliberately tiny:

| Package | Role |
|---|---|
| `astro` (`^5.12.0`) | Content Collections, Zod schema validation, built-in Shiki dual themes |
| `tailwindcss` + `@tailwindcss/vite` (`^4.1.11`) | Native Vite integration with zero PostCSS config |
| `pagefind` (`^1.3.0`) | Static post-build search index (runs in browser, no backend) |
| `@astrojs/rss` / `@astrojs/sitemap` | Syndication feeds and sitemap generation |
| `@fontsource-variable/inter` / `jetbrains-mono` | Self-hosted variable fonts |

Article pages ship **zero client framework JS**; only `/search` loads Pagefind assets. Source and build live together in one repo, and GitHub Actions (`npm ci && npm run build`) deploys `dist/` straight to GitHub Pages on every push to `main`.

<figure>
  <img src="/images/rebuild-personal-blog-with-astro-and-ai/blog-home.png" alt="ITABAS blog homepage built with Astro 5 and Tailwind CSS 4" loading="lazy" />
  <figcaption>Figure 1. Homepage at tech.itabas.com featuring the dark-first design tokens and terminal workflow card.</figcaption>
</figure>

## Migrating 58 Legacy Posts Without Rewriting History

The original 58 posts span `2012-03-27` to `2020-01-01` — mostly Oracle, SQL Server, Raspberry Pi, VPS, and ops notes. A one-shot idempotent script (`scripts/migrate-hexo.mjs`) handled migration with one strict rule: **preserve the human-written body verbatim** (`ai: "human"`).

Its excerpt extractor pulls the first clean paragraph before `<!-- more -->`, stripping Markdown fences and HTML tags so index cards stay readable without hand-editing 58 frontmatters:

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

### Keeping Old Links Alive

Legacy Hexo URLs looked like `/2016/10/14/oracle-kt-asm/`. Rather than maintaining a giant static redirect map, `src/pages/404.astro` intercepts the pattern and bounces straight to `/blog/<slug>/`:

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

I also kept `/atom.xml` aliasing `rss.xml.js`, normalized relative image prefixes to root paths (`/ref/...`, `/screenshots/...`), and moved the custom domain from `io.itabas.com` to `tech.itabas.com` via Cloudflare Redirect Rules.

## Four Layers of Public AI Infrastructure

If coding agents help draft new essays, hiding it feels dishonest and leaving it unregulated invites slop. The `/ai` page documents four explicit layers:

<figure>
  <img src="/images/rebuild-personal-blog-with-astro-and-ai/blog-ai-manifesto.png" alt="ITABAS /ai manifesto page detailing L1 to L4 layers" loading="lazy" />
  <figcaption>Figure 2. The public /ai manifesto covering disclosure badges, AGENTS.md rules, /llms.txt, and the PR publishing loop.</figcaption>
</figure>

- **L1 Content**: Zod-enforced `ai` enum (`human` / `co-authored` / `agent`) rendered as badges site-wide.
- **L2 Process**: Open rules in `AGENTS.md` and `docs/AI-EDITORIAL.md` — no fabricated versions, links, or benchmarks.
- **L3 Protocol**: Machine-readable `/llms.txt`, crawler-friendly `robots.txt`, and RSS feeds.
- **L4 Pipeline**: Human picks topic → agent drafts on a PR branch → `npm run build` gates schema & search → human reviews and merges.

## Trade-offs & Rough Edges

Moving from static-only Chinese to EN-default bilingual (`v2.0` in December) introduced extra route wrappers (`src/views/*` + `src/pages/zh/*`) and dual Pagefind indexes. One minor annoyance remains: legacy Oracle posts still contain uppercase `SQL` code fences that trigger Shiki fallback warnings to `plaintext`, and `@astrojs/check` is not yet installed in `package.json` so CI relies on `astro build` rather than full type checking.

## Key Takeaways

Restarting a dormant blog is mostly about lowering maintenance friction while raising trust. Astro 5 + Pagefind + Zod + GitHub Pages gave me a fast static base with zero servers to babysit — and made it easy to layer bilingual reading and strict AI disclosure on top later.

## References

- Astro Content Collections — [https://docs.astro.build/en/guides/content-collections/](https://docs.astro.build/en/guides/content-collections/)
- Pagefind Static Search — [https://pagefind.app/](https://pagefind.app/)
- Tailwind CSS v4 — [https://tailwindcss.com/](https://tailwindcss.com/)
- Blog repository — [https://github.com/itabas016/personal-blog](https://github.com/itabas016/personal-blog)

---

> **Revision log**: `v2.0` (2026-12-31, upgraded with real `migrate-hexo.mjs` & `404.astro` snippets, live screenshots, bilingual rollout note, and English primary edition; original `v1.0` published `2026-08-31`).
