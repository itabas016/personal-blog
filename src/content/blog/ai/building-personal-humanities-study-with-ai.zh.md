---
title: 用 AI 搭一座私人人文书房：拆书集、深读馆与「六镜」实验
description: 用 AI 搭建带版权校验的拆书集、罗翔深读馆与六镜交互概念图谱。
pubDate: '2026-11-29T16:18:45+08:00'
updated: '2026-12-31T16:00:00+08:00'
category: AI
tags:
  - reading
  - knowledge
  - humanities
  - ai
ai: agent
lang: zh
draft: false
---

上半年用 AI 大多在造工具、写监控和搭脚手架。到 10 月和 11 月，我想试一个更安静的问题：**能不能把真正想读透、想记住的书和概念，做成自己还会反复翻开的交互书房？** 这篇记录三个关联实验：拆书集（[books.itabas.com](https://books.itabas.com)）、罗翔深读馆，以及「镜阁 · 六镜」（[jingge.itabas.com](https://jingge.itabas.com)）——顺带把写进校验脚本里的版权红线摊开说明。

<!-- more -->

> **线上书房入口**  
> [拆书集 books.itabas.com](https://books.itabas.com) · [罗翔深读馆](https://apps.itabas.com/yuanquanzhengyi/) · [镜阁总览 jingge.itabas.com](https://jingge.itabas.com) · [思镜 siwei.itabas.com](https://siwei.itabas.com) · [弈镜 boyi.itabas.com](https://boyi.itabas.com) · [史镜 zizhi.itabas.com](https://zizhi.itabas.com)。

## 1. 拆书集：先把版权红线写进校验器

读书软件里的高亮散在各处，合上书几乎不会再翻。`book-unbound` 把一本书拆成章节骨架、原创导读和三类实体索引（`person / concept / motif`）。动手前，我先把版权红线固化进 `book-unbind` 技能和校验器：

1. 数据包 `data.js` **严禁收录原书正文**，所有 `summary`、`notes`、`bio` 和卡片笔记均为原创综述与转述，名句直引不超过一句。
2. `parse-book.mjs` 产出的临时 `scaffold.json` 严禁提交入库。
3. 校验器自动拦截疑似大段原文的字段（`summary > 600` 字、`note > 400` 字、卡片 `> 300` 字）。

```bash
node "<skill-dir>/scripts/parse-epub.mjs" <book.epub> --out /tmp/book-unbind
node "<skill-dir>/scripts/parse-book.mjs" <book.txt> --id <book-id> \
  --title "<书名>" --author "<作者>" --out /tmp/book-unbind
```

<figure>
  <img src="/images/building-personal-humanities-study-with-ai/books-unbound.png" alt="books.itabas.com 拆书集书房界面" loading="lazy" />
  <figcaption>图 1. 拆书集（books.itabas.com）：只存原创导读与实体索引，不收录原书正文。</figcaption>
</figure>

## 2. 罗翔深读馆：把三本书做成可对照卷宗

沿着同样的原创导读标准，11 月底整理的 `yuanquanzhengyi` 把《圆圈正义》（49 篇）、《法治的细节》（30 篇）和《法律的悖论》（14 章）逐篇拆成深读与案件卷宗。把跨书出现的关键两难摆在同一套检索里，比孤立读单章更容易看出脉络。

## 3. 六镜与镜阁：能动手的沙盒比摘抄管用

纯文字导读还是偏静态。「六镜」尝试把六个学科主题做成了各自独立、但由 [jingge.itabas.com](https://jingge.itabas.com) 的 24 节点图谱串联起来的交互小站：

| 镜站 | 主题 | 交互核心 |
|---|---|---|
| **心镜**（`xinlixue`） | 荣格心理学 | 20 个核心概念与心智星图 |
| **思镜**（`siwei`） | 认知思维模型 | 12 份手绘图版、12 台演算沙盒、言镜逻辑谬误诊所 |
| **弈镜**（`boyi`） | 博弈论 | 收益矩阵、Axelrod 锦标赛、公地模拟、最后通牒 |
| **情镜**（`qinggan`） | 关系与情绪 | 情绪轮、Gottman 5:1 账户、NVC 改写 |
| **史镜**（`zizhi`） | 历史决策 | 12 场中国历史关键决策模型复盘 |
| **哲镜**（`zhejing`） | 斯多葛 / 道家 / 存在 | 9 篇精读与本地操练台 |

<figure>
  <img src="/images/building-personal-humanities-study-with-ai/siwei-mirror.png" alt="siwei.itabas.com 思镜思维实验室界面" loading="lazy" />
  <figcaption>图 2. 思镜（siwei.itabas.com）：把复古手绘图版和交互演算沙盒装进同一页。</figcaption>
</figure>

部署侧，`boyi`、`qinggan`、`zizhi` 共用同一个按 `Host` 路由的 `mirrors` Worker，加新站不额外占 Cloudflare Worker 名额。

## 取舍：被动看 AI 总结记不住

让 AI 吐一篇 500 字章节总结只要几秒，看着挺顺眼，第二天就忘光。但亲手定义收益矩阵、设计谬误辨析题或核对史料节点，盲区马上暴露出来。代价也很明确：事实核查和语气打磨省不掉——AI 压低的是搭页面的成本，不是读书本身的成本。

## References

- 拆书集：[https://books.itabas.com](https://books.itabas.com)
- 罗翔深读馆：[https://apps.itabas.com/yuanquanzhengyi/](https://apps.itabas.com/yuanquanzhengyi/)
- 镜阁总览：[https://jingge.itabas.com](https://jingge.itabas.com)
- 思镜 / 弈镜 / 史镜：[siwei.itabas.com](https://siwei.itabas.com) · [boyi.itabas.com](https://boyi.itabas.com) · [zizhi.itabas.com](https://zizhi.itabas.com)
- 关联阅读：[给 AI 生成的页面「去味」](/zh/blog/de-slop-ai-generated-ui-practice/)

---

> **版本记录**：`v2.0`（2026-12-31 升级为深潜双语版：补齐 `books.itabas.com` 与 `siwei.itabas.com` 实拍图、`parse-book.mjs` 命令、六镜表与英文主本；`v1.0` 原发布于 `2026-11-29`）。
