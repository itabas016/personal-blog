---
title: 读「土豆姐」@poteto：为什么说 All Code Is Slop，以及她的验证金字塔
description: 拆解 Lauren Tan（@poteto）月交 1.1 万 PR、0.5% 回滚率背后的逆向信任金字塔，对照我的 homelab 护栏。
pubDate: '2026-12-27T21:42:15+08:00'
category: AI
tags:
  - ai-engineering
  - verification
  - poteto
  - agent-workflow
ai: agent
lang: zh
draft: false
---

围绕 AI 编程的很多讨论，依然停留在“提示词怎么写更管用”“`CLAUDE.md` 里语气要不要再严厉点”。年底在推文上刷到中文圈叫“土豆姐”的 **Lauren Tan（`@poteto`）** 在 AI Engineer CODE Summit 的分享 *"All Code Is Slop (Except Mine)"* 之后，很多零散体感突然串成了一条线：**想让 Agent 大规模出活还不把仓库搞烂，信任必须落在确定性的代码库护栏上，而不是越写越厚的散文规则里。** 这篇把她的核心思路——逆向信任金字塔（Poteto Pyramid）——做一次深度摘要，再老老实实对照我自己 2026 年在 homelab 里搭的几道小护栏，看看哪里踩对了、哪里还欠债。

<!-- more -->

> **灵感来源与出处**  
> 本文摘要与思考来自 **Lauren Tan**（[`@poteto`](https://x.com/poteto)，SpaceXSI / xAI 旗下 Grok Bot 核心工程负责人、React Compiler 核心成员，[GitHub](https://github.com/poteto) · [no.lol](https://www.no.lol/) · [poteto.fyi](https://poteto.fyi/)）2026 年 11 月在 AI Engineer CODE Summit 的演讲 *"All Code Is Slop (Except Mine)"*，以及她在 X 上对 *software factory* 一词泛化的批评。  
> **对我的直接启发**：别再把 `AGENTS.md` 当创可贴。同一类 Agent 错误撞到两次，就该把约束往下沉一层，变成 schema、校验脚本、lint 或 hook。

## “除了我的（Except Mine）”到底指什么？

这个标题听着很嚣张，但看完背景就明白她说的是反话：**“mine”指的不是她手写的代码有多优雅，而是她为 Agent 搭建的那套确定性环境。**

按公开披露的数据，Grok Bot 团队靠自动化流水线与过夜循环（overnight loops）把交付规模拉到了**每月约 11,000 个 PR**（她本人约 3,000 个），同时回滚率稳在 **0.5%** 左右。在没有护栏的仓库里，大模型只会把“垃圾代码”生产得更快；只有当类型边界、窄 PR 流水线、静态分析、运行时验证都在机器侧卡死时，放手让 Agent 跑批才算得上工程而不是赌博。

顺带一提，她对今年满天飞的 *"software factory"*（软件工厂）也泼了冷水，认为这个词已经被稀释成了没有实质含义的营销热词。真正决定回滚率高低的，不是你套了几层编排壳，而是仓库能否在合并前**快速、确定性地抓出错误假设**。

## 逆向信任金字塔（Poteto Pyramid）

她提出的最容易记住的模型，就是被称为“土豆金字塔”的**逆向信任分布**——很多团队把重心倒过来了，花大量时间打磨几千字的自然语言规则文件，却放任代码边界、测试和静态检查松松垮垮。

<figure>
  <img src="/images/poteto-all-code-is-slop-and-verification-pyramid/verification-pyramid.svg" alt="逆向信任验证金字塔与本地 homelab 护栏对照图" loading="lazy" />
  <figcaption>图 1. @poteto 的逆向信任验证金字塔（左）与我当前仓库/Skills 中真实落地护栏的对应关系（右）。</figcaption>
</figure>

从底座往上数三层，权重应该是**底宽顶窄**：

1. **代码库架构与静态门禁（最宽的底座）**：API 边界、编译器、强类型、schema、自定义 lint 规则。Agent 只要少写字段或越过模块边界，毫秒级就会收到冰冷且确定的机器报错，根本不用跟模型讲道理。
2. **运行时与形式化验证（中层）**：真实运行验证、仿真/浏览器断言、状态机检查；到更复杂的并发与关键系统层面，甚至引入 **TLA+** 或 **Lean** 这类形式化验证工具去证明不变量。
3. **散文与提示词规则（最窄的尖端）**：`CLAUDE.md`、`AGENTS.md`、Skills 这类自然语言文档，只保留给**无法被静态自动化**的高层判断与审美取舍。

## 诚实对照：我的 homelab 走到了哪一层？

我当然不需要用个人博客去追 11,000 个 PR，也不至于给小站写 TLA+ 证明。但回看 2026 年 Agent 在我本地翻车的记录，几乎每次都能对上她的诊断——**我用一句礼貌的中文叮嘱，去替代了一道本该存在的机器检查。**

### 底座：Schema 与机械扫描

在这个博客里，`src/content.config.ts` 用 Zod 把文章元数据卡死：缺字段、`ai` 或 `lang` 不在枚举里，直接构建失败，连提交到线上的机会都没有。

```ts
schema: z.object({
  title: z.string(),
  description: z.string().default(""),
  pubDate: z.coerce.date(),
  updated: z.coerce.date().optional(),
  category: z.string(),
  tags: z.array(z.string()).default([]),
  ai: z.enum(["human", "co-authored", "agent"]).default("human"),
  lang: z.enum(["en", "zh"]).default("zh"),
  draft: z.boolean().default(false),
}),
```

在 UI 侧，我也不再指望模型“自觉避免 AI 味”，而是把高频指纹写进了 `ui-anti-slop/scripts/detect.mjs`（26 条规则，紫蓝渐变、过冲缓动、`transition-all` 等 `HIGH` 命中直接 `exit 1`）。

### 中层：SHA-256 冻结测试与证据打分

之前最让人头疼的“软作弊”，是测试跑不过时 Agent 顺手把断言改松凑成全绿。于是才有了 `tdd-traffic-light/scripts/freeze-tests.mjs`——造红阶段结束后，把全部测试文件做 SHA-256 快照并落冻结标记：

```js
for (const f of files) {
  const rel = relative(root, f).split(sep).join("/");
  const content = readFileSync(f, "utf8");
  manifest.files[rel] = createHash("sha256").update(content).digest("hex");
  const hits = content.match(new RegExp(SKIP_SRC, "gi"));
  if (hits) warns.push(`${rel}: ${[...new Set(hits)].join(", ")}`);
}
writeFileSync(join(root, ".tdd", "test-manifest.json"), JSON.stringify(manifest, null, 2));
writeFileSync(join(root, ".tdd", "TESTS_FROZEN"), manifest.frozenAt);
```

转绿阶段只许改业务代码，`verify-tests.mjs` 负责校验零改动、无新增/删除测试、无偷加 `.skip`/`.only`，挂上 `PreToolUse` hook 甚至能直接拦截对测试路径的写入。产品体验侧则用 `jev-qa-loop` 把真实浏览器操作和报错落盘成 `evidence.json`，再走外部判卷（`PASS / FAIL / INCONCLUSIVE`）。

### 顶层：我的文档层其实还是偏胖

对照完也能一眼看见差距——**我的“尖端”还是太臃肿了**。到年底 `~/.agents/skills/` 里攒了 37 个自定义 Skills，好用的一批（`tdd-traffic-light`、`ui-anti-slop`、`book-unbind`、`cf-workers-subapp-launch`）都配了可执行脚本；但仍有不少偏文档型提醒，长会话里还是容易漂移。

| 层级 | @poteto / Grok Bot 实践 | 我的 homelab 现状 | 下一步该补的债 |
|---|---|---|---|
| 底座（静态/类型） | 自定义 lint、编译器、强 API 边界 | Zod schema、`detect.mjs`、D1 表前缀规范 | 博客仓库尚未安装 `@astrojs/check`，CI 未跑完整类型检查 |
| 中层（验证闭环） | 运行时 harness + 形式化验证（TLA+/Lean） | SHA-256 冻结测试、Playwright 截图、`jev-qa-loop` | 状态较重的应用还缺属性测试 / 并发压力用例 |
| 尖端（散文规则） | 精简到只剩人工判断 | `AGENTS.md` + 37 个本地 Skills | 把重复踩坑的文字规则逐步改写成校验脚本 |

## 取舍：什么时候不该过度上护栏？

确定性护栏不是白来的。写自定义 lint、搭测试冻结、甚至写形式化规约都有前期成本；如果只是一个打算 20 分钟验证完就扔的小原型，重型门禁反而会把节奏拖死。

我目前用的是一个简单的**“二次原则”**：

- 新原型里 Agent 第一次犯某个错：顺手修掉继续往前推。
- 正式项目里**同类错误第二次出现**：别再往 `AGENTS.md` 里加感叹号和大写字母了，直接抽一个 30 行以内的检查脚本或 CI 校验。

## 小结

哪怕不是上万 PR 的工程团队，`@poteto` 这套思路对个人开发者同样好用。下次如果你发现自己在规则文件里敲下“严禁……”“务必不要……”时，可以停下来想一秒——这句话，能不能变成一道让机器直接报错退出 `1` 的检查？

## References

- Lauren Tan（`@poteto`）X 主页：[https://x.com/poteto](https://x.com/poteto)
- GitHub 主页：[https://github.com/poteto](https://github.com/poteto)
- 个人站与文章归档：[https://poteto.fyi/](https://poteto.fyi/) · [https://www.no.lol/](https://www.no.lol/)
- AI Engineer CODE Summit 演讲 *All Code Is Slop (Except Mine)*（2026-11）[相关摘要参考](https://www.testsprite.com/)
- 站内延伸：[把踩坑沉淀成 Skills：我是怎么给 AI 立工程规矩的](/zh/blog/codifying-engineering-habits-into-agent-skills/)

---

> **版本记录**：`v1.0`（2026-12-31 回溯起草，整理自 2026-11 至 12 月 `@poteto` 演讲/推文笔记及本地仓库校验脚本；与英文主本同步发布）。
