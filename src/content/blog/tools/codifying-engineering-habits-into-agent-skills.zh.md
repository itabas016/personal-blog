---
title: 把踩坑沉淀成 Skills：我是怎么给 AI 立工程规矩的
description: 分享把工程规范、SHA-256 冻结测试与证据打分沉淀成 37 个本地 Skills 的做法。
pubDate: '2026-09-24T21:36:08+08:00'
updated: '2026-12-31T16:00:00+08:00'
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

每次新开会话都要把目录约定、提交规范、测试要求重新叮嘱一遍，说归说，对话一长或换个模型照样漂移。2026 年我的解法是把重复踩过的坑和工程习惯沉淀进 `~/.agents/skills/`（年底攒了 37 个自定义 Skills），尽量给文字流程配上**确定性脚本**。这篇展开最常用的三道门禁：`engineering-standards`、`tdd-traffic-light` 和 `jev-qa-loop`。

<!-- more -->

> **理念对照与出处**  
> 这套思路和 [读「土豆姐」@poteto：逆向信任验证金字塔](/zh/blog/poteto-all-code-is-slop-and-verification-pyramid/) 一脉相承：文字负责交代意图，脚本、哈希与 hook 负责守住底线。提交规范遵循 [Conventional Commits](https://www.conventionalcommits.org/)。

<figure>
  <img src="/images/codifying-engineering-habits-into-agent-skills/skill-loop.svg" alt="engineering-standards、tdd-traffic-light 与 jev-qa-loop 三道门禁闭环图" loading="lazy" />
  <figcaption>图 1. 三道本地工程门禁：初始化规范、代码级测试冻结、产品级证据打分。</figcaption>
</figure>

## 为什么光靠提示词会“漂移”

规矩只写在聊天框里时，这四件事几乎一定会反复出现：

1. 新项目随手建在奇怪目录，结构每次长不一样；
2. 改了接口忘了同步文档；
3. 测试跑不过时，顺手放宽断言凑成“全绿”；
4. 只扫了代码没真跑起来，总结里却写“已验证”。

把规矩拆成按需加载的 Skill，并能用脚本拦住的就写死成脚本，才算不用每周重复念经。

## 第一道门：`engineering-standards`（统一项目起手式）

正式工程一律从同一份清单起步：

- **固定根目录**：`C:\projects\homelab\<项目名>\`，目录名、仓库名、Worker 名对齐。
- **五份基线文档（docs-as-code）**：`competitive-analysis.md`、`prd.md`、`design.md`、`api.md`、`protocol.md` 随代码入库，改接口同提交改文档。
- **双远端备份**：GitHub 私有库 + 自建 Gitea（`repos.itabas.com`），里程碑 tag 双推。
- **忽略与安全**：`.gitignore` 强制包含 `.mimosa/`（本地安全扫描产物）、`.dev.vars` 与 `.env*`。

## 第二道门：`tdd-traffic-light`（SHA-256 冻结“判卷老师”）

让 AI 一次写完测试和业务代码，等于让考生自己判卷。`tdd-traffic-light` 强制切成 **造红 → 冻结 → 转绿 → 重构**：

```bash
# 造红结束（跑出有意义的断言失败）后，对全部测试文件做 SHA-256 快照
node "C:/Users/Roger Cui/.agents/skills/tdd-traffic-light/scripts/freeze-tests.mjs"

# 转绿后校验快照零改动、无新增/删除测试、无偷加 skip/only
node "C:/Users/Roger Cui/.agents/skills/tdd-traffic-light/scripts/verify-tests.mjs"
```

软校验能防“顺手改”，挂上 `PreToolUse` hook（`guard-tests.mjs`）后，冻结期间对测试文件的写入会被直接拦截：

```json
{
  "hooks": {
    "enabled": true,
    "events": {
      "PreToolUse": [
        {
          "matcher": "Write|Edit|ApplyPatch",
          "hooks": [
            {
              "type": "process",
              "command": "node",
              "args": [
                "C:/Users/Roger Cui/.agents/skills/tdd-traffic-light/scripts/guard-tests.mjs",
                "${ZCODE_PROJECT_DIR}/.tdd/TESTS_FROZEN"
              ],
              "timeoutMs": 5000
            }
          ]
        }
      ]
    }
  }
}
```

## 第三道门：`jev-qa-loop`（用证据替代自我表扬）

单元测试管逻辑，管不了页面点下去到底好不好用。`jev-qa-loop` 把“判卷与开发分离”延展到了体验验收层：

1. 靠真实浏览器或仿真 harness 操作功能，把客观结果（`assertions`、`console_errors`、`network_failures`、复现步骤与观察）写进 `evidence.json`。
2. 交外部评分脚本按 rubric 输出三种状态之一：`PASS`、`FAIL`（带着最弱维度返工）或 `INCONCLUSIVE`（证据不足，不许硬过）。

## 攒下 37 个 Skills 后的三条踩坑

- **宁瘦勿胖**：`SKILL.md` 只放触发条件和主流程，长模板拆进 `references/`，别一次撑爆上下文。
- **先踩坑两次再抽**：别一上来就设计“万能规范”，同类问题撞到两次再固化。
- **正视文档冗余**：说实话，现有 37 个 Skills 里还有不少仍偏纯文字提醒，后续得继续往下沉成小校验脚本。

## 小结

Skill 本质是给 Agent 写操作手册，顺带逼自己把隐性的工程直觉摆到台面上。凡是不能妥协的底线，记得配上一道脚本、哈希或 hook。

## References

- Conventional Commits：[https://www.conventionalcommits.org/](https://www.conventionalcommits.org/)
- 关联深潜：[读「土豆姐」@poteto：为什么说 All Code Is Slop，以及她的验证金字塔](/zh/blog/poteto-all-code-is-slop-and-verification-pyramid/)
- UI 门禁实践：[给 AI 生成的页面「去味」：Design Tokens、中国传统色与反模板实践](/zh/blog/de-slop-ai-generated-ui-practice/)

---

> **版本记录**：`v2.0`（2026-12-31 升级为深潜双语版：补齐三道门禁 SVG、`PreToolUse` hook 配置、`tdd-traffic-light` 实测命令与英文主本；`v1.0` 原发布于 `2026-09-24`）。
