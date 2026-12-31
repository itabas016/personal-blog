import { UI, localizePath, type Locale } from "../i18n/ui";

export const SITE = {
  /** 部署域名（GitHub Pages 自定义域，见 public/CNAME） */
  url: "https://tech.itabas.com",
  /** 曾用域名 io.itabas.com，由 Cloudflare Redirect Rule 301 到新域名 */
  legacyUrl: "https://io.itabas.com",
  title: "ITABAS",
  tagline: "Notes & apps in the AI era",
  description:
    "Roger Cui (itabas016): engineering notes on databases, Linux, homelabs, and building with AI. Default English with paired Chinese editions.",
  author: { name: "Roger Cui", handle: "itabas016" },
  nav: [
    { href: "/blog", label: "Blog" },
    { href: "/tags", label: "Tags" },
    // 应用展示已迁至独立运营的造物集，导航直接外链；/apps 旧路径由重定向页兜底
    { href: "https://apps.itabas.com", label: "Apps", external: true },
    { href: "/ai", label: "AI" },
    { href: "/archive", label: "Archive" },
    { href: "/about", label: "About" },
  ],
  social: {
    github: "https://github.com/itabas016",
    // TODO(Roger): 以下 handle 为占位，替换为各平台的真实主页地址
    facebook: "https://facebook.com/itabas016",
    x: "https://x.com/itabas016",
    instagram: "https://instagram.com/itabas016",
    weibo: "https://weibo.com/itabas016",
    rss: "/rss.xml",
    links: [
      { label: "Homeless.group", href: "https://www.homeless.group" },
      // Personal Wiki（wiki.itabas.com）2026-09-05 实测已下线，链接移除
    ],
  },
} as const;

export function getNav(lang: Locale) {
  const t = UI[lang].nav;
  return [
    { href: localizePath("/blog", lang), label: t.blog, external: false },
    { href: localizePath("/tags", lang), label: t.tags, external: false },
    { href: "https://apps.itabas.com", label: t.apps, external: true },
    { href: localizePath("/ai", lang), label: t.ai, external: false },
    { href: localizePath("/archive", lang), label: t.archive, external: false },
    { href: localizePath("/about", lang), label: t.about, external: false },
  ];
}
