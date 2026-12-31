---
title: 多 Agent 协作与用量小票：当写代码变成「管团队」
description: 记录多 Agent 并行边界，以及受 @randyloop 启发用 SQLite 与 Playwright 印出用量小票的实操。
pubDate: '2026-12-10T20:49:13+08:00'
updated: '2026-12-31T15:30:00+08:00'
category: Tools
tags:
  - multi-agent
  - orca
  - token-cost
  - tooling
ai: agent
lang: zh
draft: false
---

单个 Coding Agent 写小工具已经很顺手；但项目一旦拆出多套子系统——玩法、存档、UI 面板、素材管线同时推进——单会话上下文很快就会挤爆，前面定好的约定后面就开始走样。这篇展开两件配套实践：一是多 Agent 并行协作的**适用边界与反模式**；二是 **`daily-bill`**，一个只读扫描本机 SQLite、把每天 Token 消耗印成热敏小票风 PNG 账单的小工具。

<!-- more -->

> **灵感来源与出处**  
> `daily-bill` 的热敏小票视觉形式，灵感来自 **@randyloop** 的推文 [「今天的班就上到这儿了」](https://x.com/randyloop/status/2102372332547571726)。多 Agent 编排流程整理自本地 `game-agent-pipeline` 与 `orca-cli` 技能中的 *Vibecoder Dream* 编排者-执行者实践。  
> **我做的取舍**：不追求“并发拉满”，只在模块边界清晰的粗粒度任务上开并行 worktree，并用一张每天可读的小票把重试、缓存命中和模型开销摊在桌面上。

## 多 Agent 并行：什么时候划算，什么时候亏

用 `orca-cli` 给不同执行 Agent 开独立 worktree 确实干净，但如果拆错粒度，晚上全在解共享类型的 merge 冲突。在 `game-agent-pipeline` 里，我把流程卡死成带验收门的阶段链：

```text
Phase 0 人类输入 → Phase 1 GDD 契约 → Phase 2 骨架（仅新项目）
                                            |
                                            v
                                  Phase 3 模块并行 fan-out
                                            |
                                            v
                                  Phase 4 资产串行流水线 → Phase 5 集成验收
```

| 场景 | 策略 | 原因 |
|---|---|---|
| 新项目、≥3 个独立系统 | 全流程（骨架先行） | 共享接口先冻结，并行不打架 |
| 存量项目加 1–2 个独立功能 | 增量 GDD → 并行 fan-out | 模块边界清楚、合并面小 |
| 单文件修改或小脚本 | **单 Agent 顺序做** | 编排成本高于干活本身 |
| 性能优化、手感调优、联机、平衡性 | **严禁并行拆分** | 横向关注点拆开必撞车 |

体感很明确：敲代码成本下降后，真正决定效率的是**接口契约设计**和**集成验收**——越来越像带一个小团队做 Code Review。

## `daily-bill`：把本机 SQLite 印成一张热敏小票

高频跑 Agent 之后，“昨天到底烧了多少 Token、哪类请求最慢、缓存命中高不高”光靠感觉根本说不清。`daily-bill` 的链路刻意做得很轻：Python 只读扫 `~/.zcode/cli/db/db.sqlite` → 输出 JSON → Playwright 按 480px 宽、2x 缩放截成 PNG。

<figure>
  <img src="/images/multi-agent-orchestration-and-daily-bill/daily-bill-sample.png" alt="脱敏后的 daily-bill 热敏小票账单截图" loading="lazy" />
  <figcaption>图 1. 用真实本机 SQLite 数据渲染的脱敏热敏小票（已隐去主机名与私有项目名）。</figcaption>
</figure>

核心聚合脚本 `daily-bill/scripts/collect.py` 用只读 URI 打开数据库（CLI 运行中也能安全读），日期参数经 `strptime` 白名单校验后再绑定进查询：

```python
def resolve_date(s: str) -> str:
    s = s.strip().lower()
    if s == "today":
        return Date.today().isoformat()
    if s == "yesterday":
        return (Date.today() - timedelta(days=1)).isoformat()
    return datetime.strptime(s, "%Y-%m-%d").date().isoformat()


def open_ro() -> sqlite3.Connection:
    if not DB.exists():
        sys.exit(f"db not found: {DB}")
    con = sqlite3.connect(f"file:{DB.as_posix()}?mode=ro", uri=True)
    con.row_factory = sqlite3.Row
    return con
```

`build.mjs` 把 JSON 注入 `scripts/template.html`，产物落盘到 `~/zcode-bills/`。从 `2026-09-12` 到 `2026-12-25` 一共攒下 **213 个文件**（每日 JSON / HTML / PNG）。在白名单套餐内的渠道标 `plan=True`（不重复计价），外接渠道按 OpenRouter 公开单价拆分普通输入、缓存读、缓存写与输出估算牌价。

## 踩过的四个具体小坑

1. **安全扫描拦截 f-string 拼 SQL**：Mimosa 会直接拦下变量拼接 SQL 的写法；改成调用点字面量 + `:d` 绑定参数，再叠加 `strptime` 校验，一次干净通过。
2. **模型名大小写混杂**：库里同时出现 `GLM-5.3-Flash` 与 `glm-5.3-flash`，聚合前不做 `lower()` 归一化，同一个模型会被拆成两行统计。
3. **MCP 工具名撑爆小票宽度**：`mcp__plugin_xxx__yyy` 原样印在 480px 版面上直接错行，模板里 `shortTool()` 剥掉前缀只留尾段。
4. **七日趋势图缺柱**：SQL `GROUP BY` 不返回零数据日，必须先补齐空日期再交给模板渲染，否则柱子凑不满 7 根。

## 小结

多 Agent 并行不是灵丹妙药，只在模块界限分明时划算；而把每天的 Token 开销压成一张一眼看得完的小票，会倒逼你更快发现失控循环和缓存击穿。

## References

- 灵感推文（`@randyloop`）：[https://x.com/randyloop/status/2102372332547571726](https://x.com/randyloop/status/2102372332547571726)
- 关联阅读：[读「土豆姐」@poteto：为什么说 All Code Is Slop，以及她的验证金字塔](/zh/blog/poteto-all-code-is-slop-and-verification-pyramid/)
- SQLite URI 只读模式文档：[https://www.sqlite.org/uri.html](https://www.sqlite.org/uri.html)

---

> **版本记录**：`v2.0`（2026-12-31 升级为深潜双语版：补齐 `@randyloop` 推文出处、脱敏小票实图、`collect.py` 只读聚合代码、并行边界表；`v1.0` 原发布于 `2026-12-10`）。
