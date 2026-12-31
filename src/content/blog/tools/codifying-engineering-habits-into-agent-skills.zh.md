---
title: 把踩坑沉淀成 Skills：我是怎么给 AI 立工程规矩的
description: 分享如何把工程规范、红绿灯 TDD 和验收打分沉淀成 37 个本地 Skills，减少 AI 跨会话跑偏。
pubDate: '2026-09-24T21:36:08+08:00'
category: Tools
tags:
  - skills
  - tdd
  - engineering
  - ai-workflow
ai: agent
lang: zh
draft: false
---

这篇解决一个和 AI 长期协作时绕不开的问题：每次新开会话都要把目录约定、提交规范、测试要求重新叮嘱一遍，而且说归说，模型忙起来照样偷懒。我的做法是把重复出现的踩坑和习惯沉淀进 `~/.agents/skills/`，到年底攒了 37 个自定义 Skills。这篇挑三个最常用的展开：`engineering-standards`、`tdd-traffic-light` 和 `jev-qa-loop`。

<!-- more -->

## 为什么光靠提示词会“漂移”

单次对话里把要求写得很细，短期有效；一旦跨天、跨项目、换模型或上下文压缩，约束就开始衰减：

- 新建项目不知道放哪，目录结构每次长不一样；
- 该写的文档跳过，接口改了忘了同步契约；
- 跑不过测试时，顺手把断言改松凑成“全绿”；
- 功能写完自报“已验证”，其实只看了代码没真跑起来。

与其把这些规矩一遍遍贴进对话框，不如拆成**按需加载的 Skill**，并尽可能配上**脚本硬校验**——能用代码拦住的，不靠模型自觉。

## 1. `engineering-standards`：固定项目起手式

这是使用频率最高的一个基建 Skill，解决“起个新项目每次从零定规矩”的问题。核心条款就几条：

- **固定工作根目录**：所有正式工程统一落在 `C:\projects\homelab\<项目名>\`，目录名、仓库名、Worker 名一致。
- **五份基线文档（docs-as-code）**：`competitive-analysis.md`、`prd.md`、`design.md`、`api.md`、`protocol.md` 全部入库，改接口必须同提交改文档。
- **双远端备份**：GitHub 私有库 + 自建 Gitea（`repos.itabas.com`），阶段里程碑打 tag 并双推。
- **提交与忽略规则**：Conventional Commits；`.gitignore` 强制包含 `.mimosa/` 等本地安全扫描产物。

有了它之后，开新项目不用再反复解释“记得建私有库、记得加 Gitea、别把 `.mimosa/` 交上去”。

## 2. `tdd-traffic-light`：用 SHA-256 冻结“判卷老师”

让 AI 写测试再写实现，最容易出现的作弊是**边写实现边放宽断言**。`tdd-traffic-light` 把流程强制拆成三阶段：

1. **红灯阶段**：只写测试，严禁写业务代码，跑出有意义的断言失败。
2. **冻结测试**：用脚本对测试目录生成全量 SHA-256 快照（`.tdd/test-manifest.json`）并落冻结标记 `.tdd/TESTS_FROZEN`。
3. **绿灯与重构**：冻结期间只许改业务源码，全部跑绿并通过哈希核验后，再进入重构。

关键的冻结与校验命令很轻：

```bash
# 生成测试文件 SHA-256 快照并冻结
node "C:/Users/Roger Cui/.agents/skills/tdd-traffic-light/scripts/freeze-tests.mjs"

# 转绿后校验快照零改动、无新增或删除测试文件
node "C:/Users/Roger Cui/.agents/skills/tdd-traffic-light/scripts/verify-tests.mjs"
```

如果还想再硬一点，可以挂上 `PreToolUse` hook（`guard-tests.mjs`），在冻结标记存在时直接拦截对测试文件的写入。软约束挡“顺手改”，硬钩子挡“存心绕”。

## 3. `jev-qa-loop`：把“自认为完成”换成证据打分

单元测试管代码级正确性，管不了“页面点下去到底好不好用”。`jev-qa-loop` 的思路和红绿灯一样：**判卷与开发分离**。

1. 先靠真实浏览器操作或仿真 harness 收集客观证据（`assertions`、`console_errors`、`network_failures`、复现步骤与观察记录），写入 `evidence.json`。
2. 交给外部评分脚本按 rubric 批量判定，输出三种状态：`PASS`、`FAIL`（带着最弱维度回去迭代）或 `INCONCLUSIVE`（证据不足，补证据不许硬过）。

这样至少能杜绝一种常见问题——AI 把“预期行为”当成“实测观察”写进总结报告。

## 沉淀 Skill 的几点经验

在陆续攒下 37 个 Skills（涵盖 UI tokens、Cloudflare 上线、拆书、视频字幕、游戏流水线等）后，有三个踩坑比较值得记一下：

- **宁细勿胖**：把触发条件写清楚，正文放可执行的流程和脚本，长参考资料拆进 `references/`，别一次塞满上下文。
- **先踩坑再抽象**：不要幻想一开始就设计出完美 Skill；同一类错误撞到两次，再抽出来固化。
- **把底线写成脚本**：文字规则管方向，SHA-256 快照、构建校验、检测脚本管底线。

## 小结与延伸

Skill 本质上是给 Agent 写的操作手册，但它最大的好处其实是逼着我自己把隐性的工程直觉显性化。接下来几篇会继续聊这套方法怎么落到具体的应用工厂、UI 去味和 Cloudflare 免费版治理上。

---

> **版本记录**：`v1.0`（2026-12-31 回溯起草，整理自 `~/.agents/skills/` 实存技能配置，2026-12-31 审核发布）。
