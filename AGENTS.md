# AGENTS.md — Claude Code 写作与发布规范

> 你（Claude Code Agent）是本博客的内容生产者之一。开工前读完本文；
> 详细版见 `docs/AI-EDITORIAL.md`，frontmatter 契约见 `docs/ARCHITECTURE.md` §3.1。

## 仓库地图

- 文章：`src/content/blog/<小写分类>/<slug>.md`（Markdown，frontmatter 受 schema 强校验）
- 站点配置：`src/data/site.ts`（应用陈列已迁至造物集 apps.itabas.com，仓库 apps-portal；博客导航「Apps」为外链）
- 设计文档：`docs/`；页面组件：`src/components/`、`src/pages/`

## 写作流程（PR 模式，唯一正道）

1. `npm run new-post -- "Title" --slug my-post --bilingual --tags a,b --category Tools --ai agent`（默认英文 `<slug>.md` + 配对中文 `<slug>.zh.md`）
2. 撰写正文，frontmatter 必须包含：`title`、`description`（英文 ≤155 字符、中文 ≤60 字）、`pubDate`（上海 `+08:00` 非工作非睡眠时段）、`category`、`tags`、`ai`、`lang`（`en` / `zh`）
   - AI 起草 → `ai: "agent"`；润色级协助 → `"co-authored"`；不确定时选 `agent`（宁可多披露）
   - 2026+ 新文章默认英文为主本、中文做地道本地化；2012–2020 的 58 篇纯中文旧文保持原貌不翻译
3. `npm run build` —— schema 校验 + 双语路由 + Pagefind EN/ZH 索引必须通过
4. `git commit -m "post(<slug>): <标题>"`，开 PR 等人终审；**不要直推 main**

## 写作规范（强制）

- 开头一段回答「这篇解决什么问题」；结尾一段总结/延伸；小标题层级 ≤ 3
- **深潜标准**：灵感来源用纯静态引用块标注原作者 `@handle` 与原文链接（不引入 Twitter embed JS）；核心技术文须包含真实代码/配置/SQL、架构图或流程、失败案例与取舍、文末 `## References` 外链清单
- 语感对齐历史文章：务实、少形容词、无营销腔；英文采用自然技术博客表达，避免直译
- 所有命令块必须实际执行验证；代码块标注语言；单块 ≤ 40 行，超出的给仓库链接
- 禁止：编造版本号/链接/基准数据；对未验证的工具下定论
- 图片放 `public/images/<slug>/`，正文用绝对路径 `/images/<slug>/...` 并附 `loading="lazy"` 与图注
- 摘要分隔符 `<!-- more -->` 之后的正文才是列表摘要之外的内容，首段务必完整

## 红线

- 不改写 `ai: human` 的历史文章内容（勘误走 PR，且保持 human）
- 不删除或绕过 schema 校验；`npm run build` 失败的提交是废品
- 不把未经人审核的内容标记为 `human`
