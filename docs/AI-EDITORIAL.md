# AI 内容生产规范 · AI-EDITORIAL

> 本博客自 2026 年起采用「人机协作」内容流水线：**人出题与终审，Claude Code Agent 起草与发布**。
> 本文档同时以 `AGENTS.md`（仓库根目录）形式供 Agent 开工前阅读。

## 1. 角色分工

| 环节 | 负责 | 说明 |
|---|---|---|
| 选题 | 人 | 在 issue 里用模板提出主题、角度、参考资料 |
| 起草 | Claude Code Agent | 按 §3 规范写作，生成 PR |
| 事实核查 | Agent 自查 + 人抽检 | 技术细节必须可复现，命令须跑通 |
| 终审 | 人 | 合并 PR 即代表背书 |
| 发布 | CI | merge 到 main 自动构建部署 |

## 2. 披露等级（`ai` 字段，读者可见）

| 值 | 含义 | 徽章 |
|---|---|---|
| `human` | 纯人写 | 不显示 |
| `co-authored` | 人写主体，AI 润色/补充 | `✦ AI co-authored` |
| `agent` | Agent 起草，人审核后发布 | `🤖 Agent written` |

规则：**宁可多披露**。AI 参与超过润色级别（段落重组以上）必须 `agent`。

## 3. Agent 写作规范（强制）

1. **frontmatter 契约**：见 `docs/ARCHITECTURE.md` §3.1。`description` 必填（60 字内摘要）；`ai: "agent"`；`pubDate` 用当天日期。
2. **文章结构**：开头一段回答「这篇解决什么问题」；正文小标题层级 ≤ 3；结尾一段总结/延伸。
3. **语言**：技术文中文为主、术语保留英文；与历史文章语感一致（务实、少形容词）。
4. **代码**：所有命令块必须实际执行验证过；代码块标注语言；不贴超过 40 行的代码，超出的给仓库链接。
5. **禁止**：编造版本号/链接/基准数据；营销腔；对未亲自验证的工具下定论。
6. **图片**：放 `public/images/<slug>/`，路径 `/images/<slug>/...`，必须 `loading="lazy"`。
7. **脚手架**：`npm run new-post -- "标题" --tags a,b --category Tools` 生成骨架。
8. **本地验证**：`npm run build` 必须通过（schema 校验不过 = 拒收）。

## 4. Agent 发布流程（PR 模式）

```
1. git checkout -b post/<slug>
2. npm run new-post -- "..." && 填写内容
3. npm run build   # schema + 渲染自检
4. git commit      # 规范：post: <标题>
5. 开 PR → 人审核（重点看事实与语气）→ merge → CI 自动部署
```

紧急模式（人直接授权、单 commit 直推 main）仅限 typo 级修订。

### 4.1 文章版本管理与草稿规范

- **分支与原子提交**：一文一分支或按系列建分支（`post/<slug>`），不直推 `main`。新文使用 `post(<slug>): <标题>`，实质修订使用 `docs(<slug>): <修订说明>`。
- **草稿先行**：新稿默认用 `npm run new-post -- "标题" --slug <slug> --date <YYYY-MM-DD> --draft` 创建（`draft: true`）。本地 `npm run dev` 可预览草稿与 `Draft` 徽章；生产构建会同时过滤 `draft: true` 和未来日期（`pubDate > now`）。终审通过后改为 `draft: false` 再合并 PR。
- **修订留痕**：实质改稿时更新 frontmatter 的 `updated` 字段，并在文末版本记录追加一行（如 `v1.1` + 日期 + 改动说明）。
- **里程碑标签**：系列阶段完成时打 Git Tag（如 `content/2026-ai-series-v1`），并同步推送至双远端（`origin` Gitea + `github` GitHub）。
- **回溯日期披露**：若 `pubDate` 回填至更早的项目里程碑日期，须在文末版本记录注明实际起草日期与素材来源。
- **发布时段约定**：`pubDate` 统一采用上海时区（`+08:00`）随机时分秒，仅落在非工作时间且非睡眠时段（工作日下班后 19:30–23:45，或周末/节假日 09:30–23:30）。
- **双语配对约定**：自 2026 年双语升级后，全站默认英文（`/`），中文位于 `/zh/`。新文章使用 `npm run new-post -- --bilingual` 同目录成对生成 `<slug>.md`（`lang: en`）与 `<slug>.zh.md`（`lang: zh`）；2012–2020 年 58 篇纯中文旧文不翻译、不移动文件，schema 默认 `lang: "zh"`，英文 `/blog/<old-slug>/` 保留可访问并提示中文原文。
- **深潜四件套**：灵感来源静态引用块（`@handle` + 原文链接，不加载第三方 embed JS）、真实代码/架构/配置、踩坑与取舍、截图（`public/images/<slug>/`，`loading="lazy"`）+ 文末 `## References`。

## 5. 存量内容说明

- `src/content/blog/` 中 2016–2020 的 58 篇文章为**纯人写**（`ai: human`），迁移自 Hexo 仓库，内容保持原貌（仅 frontmatter 结构化、资源路径归一化），不做 AI 重写。个别确需勘误的按正常 PR 流程走，且保留 `human`。

## 6. 与 `/ai` 页面的关系

`/ai` 页面是本规范面向读者的公开版本（宣言式），由本文件驱动。两边不一致时以本文档为准。
