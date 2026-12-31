---
title: 多 Agent 协作与用量小票：当写代码变成「管团队」
description: 记录多 Agent 并行拆分的适用边界，以及用 SQLite 和 Playwright 生成每日用量小票的实操。
pubDate: '2026-12-10T20:49:13+08:00'
category: Tools
tags:
  - multi-agent
  - orca
  - token-cost
  - tooling
ai: agent
draft: false
---

单个 Agent 写小工具已经很顺手，但项目稍微大一点——比如多系统小游戏、前后端加资产同时改——单会话很快就会被上下文挤爆，前面定好的约定后面就开始走样。这篇记录两件配套的实践：一是用 `orca-cli`、`orchestration` 和 `game-agent-pipeline` 试多 Agent 协作后总结出的并行边界；二是做了个 `daily-bill` 小工具，把每天的 Token 用量印成一张热敏小票风 PNG 账单。

<!-- more -->

## 多 Agent 并行：什么时候划算，什么时候亏

尝试多 Agent 协作后，最先学到的不是“开越多越快”，而是**拆错粒度比不开更慢**。在 `game-agent-pipeline` 里，我把编排者-执行者模式固定成一条带门禁的链条：

```text
Phase 0 输入 → Phase 1 GDD → Phase 2 骨架(仅新项目) → Phase 3 模块并行 fan-out
                                        ↓                     ↓
                                   资产串行流水线 ──────→ Phase 5 集成验收
```

核心体会就三条：

- **只做粗粒度并行**：按“战斗系统 / 存档系统 / UI 面板”这种模块级拆分才划算；按函数级拆，merge 冲突和对齐成本会吞掉全部收益。
- **横向关注点禁止并行**：性能优化、手感调优、联机、平衡性大调，必须交给单一负责人顺序推进。
- **人类守住两端**：起点给明确参考和边界（GDD 就是替代人类在场的合同），终点看真实运行证据验收。小改动压根不该上流水线。

配合 `orca-cli` 的独立 worktree，多个执行 Agent 各改各的目录确实干净不少，但也把工程重心推向了**接口契约设计**和**集成验收**——写代码越来越像带小团队做评审。

## `daily-bill`：给 Token 消耗打一张热敏小票

高频跑 Agent 之后，一个很实际的问题是“昨天到底烧了多少 Token、哪个项目最费、缓存命中率怎么样”。与其每次查库，不如写个零负担的小工具每天自动出账。

`daily-bill` 的链路很直白：

1. Python 脚本 `collect.py` 用只读 URI（`mode=ro`）打开本机 `~/.zcode/cli/db/db.sqlite`（ZCode 运行中也能安全读取），聚合 `model_usage`、`tool_usage` 和 `session` 三张表；
2. 写入 `<日期>.json`（区分主会话和 `sess_subagent_*` 子会话、按本地时区切班内/班外、计算缓存命中率）；
3. `build.mjs` 把 JSON 注入热敏小票 HTML 模板，调 `playwright-core` 截 480px 宽的 2x PNG 存到 `~/zcode-bills/`。

```bash
node "C:\Users\Roger Cui\.agents\skills\daily-bill\scripts\build.mjs" --date 2026-09-25
python "C:\Users\Roger Cui\.agents\skills\daily-bill\scripts\collect.py" --date yesterday
```

从 `2026-09-12` 到 `2026-12-25`，`~/zcode-bills/` 里已经攒下了 **213 个文件**（每日 JSON / HTML / PNG）。

## 写小票工具时踩到的四个小坑

- **SQL 参数化**：安全扫描工具 Mimosa 会拦掉 f-string 拼 SQL 的写法，改成调用点字面量 + `:d` 绑定参数就干净了。
- **模型名大小写混乱**：库里同时出现 `GLM-5.3-Flash` 和 `glm-5.3-flash`，聚合前必须统一 `lower()` 归一化。
- **MCP 工具名太长**：`mcp__plugin_xxx__yyy` 原样印在小票上会把版面撑爆，模板里剥前缀只留尾段。
- **七日趋势断柱**：SQL 的 `GROUP BY` 不返回零数据日，必须在脚本里补齐空日期，否则趋势图凑不满 7 根柱子。

## 小结与延伸

工具链一旦从“偶尔聊两句”变成“每天多 Agent 并行跑”，**协作边界**和**成本可视化**就成了刚需。先用小票把用量看明白，才谈得上后面怎么优化缓存命中、把重任务和轻任务分给不同模型。

---

> **版本记录**：`v1.0`（2026-12-31 回溯起草，整理自 `game-agent-pipeline`、`daily-bill` 技能文档及 `~/zcode-bills/` 产物记录，2026-12-31 审核发布）。
