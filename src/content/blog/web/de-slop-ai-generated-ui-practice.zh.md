---
title: 给 AI 生成的页面「去味」：Design Tokens、中国传统色与反模板实践
description: 把去 AI 模板感拆成三层 Token、五步闸门、传统色库和手绘图版，用机械检查替代玄学审美。
pubDate: '2026-10-25T10:47:19+08:00'
category: Web
tags:
  - ui
  - design-tokens
  - css
  - anti-slop
ai: agent
draft: false
---

让 AI 直接写前端页面，最容易产出一张“千站一面”的模板脸：紫蓝渐变、发光模糊球、居中大标题配三张等宽卡片、卡片里再套卡片，再加上写到一半随手冒出来的十六进制色值。这篇记录我怎么把“别有 AI 味”这句模糊要求，拆成可机械执行的流程、Token 体系和两套本地视觉素材库。

<!-- more -->

## 先承认一件事：靠嘴说“高级感”没用

在提示词里写“做得克制一点、现代一点、不要模板感”，模型大多还是会退回训练数据里最安全的那套默认值。要稳定避开模板味，得把审美要求翻译成**生成前的约束**和**交付前的检查项**。

我后来拆出了三个配合使用的本地 Skill：

- `ui-design-tokens`：管颜色和变量的架构；
- `ui-anti-slop`：管流程闸门和指纹扫描；
- `chinese-traditional-colors` / `vintage-ink-diagrams`：管具体题材的视觉锚点，防止所有站点长得一样。

## 三层 Token 与主题切换纪律

第一步是锁 Token。`ui-design-tokens` 固定三层结构：**primitive → semantic → component**。原则很简单：

- 语义层按**用途**命名（底色、正文、边框、主强调色），不按色相命名；
- 切亮/暗主题或换皮肤时，只覆盖 semantic 层；
- 页面写到一半禁止即兴造新 hex——中途新造颜色是最明显的 AI 拼凑痕迹。

## `ui-anti-slop`：五步防呆闸门

受确定性检测和新鲜上下文评审思路的启发，新页面在动工到交付之间过五道门：

1. **锁 token**：存量项目先扫已有变量，绿地项目先定 palette 和字体再写代码。
2. **三问定调**：一次说清给谁用、来做什么任务、什么语气。
3. **结构先行**：先选骨架并说明理由；同批多页做**主题三轴轮换**（纸面明暗、展示字体角色、accent 色相），相邻页面至少一轴不同。
4. **生成禁令**：明确禁用紫蓝渐变、glow 光斑、卡片套卡片、纯 `#000`/`#fff`、无来源假指标、`transition: all` 等高频指纹。
5. **三道交付闸门**：跑零依赖 `detect.mjs`（26 条规则，分 `HIGH / MED`，退出码可直接挂 CI）→ 6 轴自评（首屏记忆点、结构非默认、真实感、一致性、克制、任务完成度）→ **派一个没参与构建的子代理做新鲜上下文终审**，只回 `file:line` 和一句证据。

最后一步尤其管用：参与构建的会话有沉没成本，看自己刚写出来的页面总觉得还行；新上下文没有包袱，挑毛病狠得多。

## 用具体文化素材替掉通用模板

光禁掉坏味道还不够，页面还得有自己的脾气。做人文和学习类站点时，我接了两套本地工具：

### 中国传统色（526 色）

`chinese-traditional-colors` 收录了源自 1957 年《色谱》的 526 种传统色（带拼音、RGB、六大色系），外加 161 种常见色文化注解。日常用本地脚本直接出语义配色和 WCAG 对比度检查：

```bash
python "C:/Users/Roger Cui/.agents/skills/chinese-traditional-colors/scripts/search.py" palette 藤黄
python "C:/Users/Roger Cui/.agents/skills/chinese-traditional-colors/scripts/search.py" nearest "#336699" -n 5
```

落地纪律反而是“克制”：**全站只锁一个 accent 色**，大面积用素系打底、墨色写字，对比度不够的传统色只做装饰或大字，不当正文底字撞色。

### 复古博物志手绘图版

做思维模型和科普页时，普通的方块流程图看着很干。`vintage-ink-diagrams` 封装了一份 `assets/vintage-ink-lib.js`，用 SVG 画羊皮纸底纹、微抖钢笔线、铅笔排线和博物馆标本标签（文字单独放进不加抖动滤镜的图层，防止发糊）。这类视觉语言放进 `books.itabas.com`、`ziyuan.itabas.com` 和 `siwei.itabas.com` 里，辨识度比默认圆角卡片强多了。

## 小结与延伸

反 AI 味并不是要把每个页面都做得标新立异，而是让视觉选择变成**有依据、可检查的决定**，而不是模型惯性的副产物。下一个麻烦来自部署和运维层——当几十个站点同时挂在一个免费账户上，怎么不把额度烧穿。

---

> **版本记录**：`v1.0`（2026-12-31 回溯起草，整理自 `ui-design-tokens`、`ui-anti-slop`、`chinese-traditional-colors` 与 `vintage-ink-diagrams` 技能文档，2026-12-31 审核发布）。
