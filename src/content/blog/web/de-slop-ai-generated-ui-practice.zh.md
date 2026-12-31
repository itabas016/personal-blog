---
title: 给 AI 生成的页面「去味」：Design Tokens、中国传统色与反模板实践
description: 把去 AI 模板感拆成三层 Token、26 条检测脚本、526 种传统色库与新鲜上下文终审。
pubDate: '2026-10-25T10:47:19+08:00'
updated: '2026-12-31T15:30:00+08:00'
category: Web
tags:
  - ui
  - design-tokens
  - css
  - anti-slop
ai: agent
lang: zh
draft: false
---

让 AI 直接写落地页，最容易收获一张“千站一面”的模板脸：紫蓝渐变、发光模糊球、居中大标题配三张等宽卡片、卡片里套卡片，再加写到一半随手冒出来的十六进制色值。这篇记录我怎么把“别有 AI 味”这句模糊要求，翻译成可机械执行的流程：三层 Design Token、零依赖指纹扫描器 `detect.mjs`、526 色中国传统色库，以及新鲜上下文子代理终审。

<!-- more -->

> **灵感来源与出处**  
> 检测流程与三轴轮换思路内化自 [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) 与 [`Nutlope/hallmark`](https://github.com/Nutlope/hallmark)；传统色文化注解来自 [`zerosoul/chinese-colors`](https://github.com/zerosoul/chinese-colors)；手绘博物志图版参考 Kevin Ngo / kepano 的 Pele diagrams。  
> **核心转变**：别指望靠提示词里的“高级感”约束模型，高频 AI 指纹必须能被脚本拦住。

## 改版实拍：去模板后的暗色与亮色对照

在把应用陈列迁往 [apps.itabas.com](https://apps.itabas.com) 之前，我曾对 `/apps` 做过一轮去 slop 改版：去掉渐变特色卡片、水印和多余的 emoji 药丸，改成干净的排版索引行。亮暗双主题只覆盖 semantic 层 Token：

<figure>
  <img src="/images/de-slop-ai-generated-ui-practice/apps-redesign-dark.png" alt="apps 改版暗色主题实拍截图" loading="lazy" />
  <figcaption>图 1. 暗色主题去模板改版实拍：以排版索引行和克制间距取代渐变卡片。</figcaption>
</figure>

<figure>
  <img src="/images/de-slop-ai-generated-ui-practice/apps-redesign-light.png" alt="apps 改版亮色主题实拍截图" loading="lazy" />
  <figcaption>图 2. 亮色主题：只覆写 semantic 层变量，组件层零硬编码色值。</figcaption>
</figure>

## 五步反 AI 味闸门（`ui-anti-slop`）

新页面从动工到交付固定过五道门：

1. **锁 token（`ui-design-tokens`）**：固定 `primitive → semantic → component` 三层。主题切换只改 semantic 层，页面写到一半严禁即兴造新 hex。
2. **三问定调**：一次说清给谁用、完成什么任务、什么语气；工具型页面把核心操作放进首屏。
3. **结构先行 + 三轴轮换**：选定骨架并写明理由；同批多站按“纸面明暗 / 展示字体角色 / accent 色相”三轴错开，相邻页面至少一轴不同。
4. **生成禁令**：禁紫蓝渐变、blur-3xl 光斑、卡片套卡片、纯 `#000`/`#fff`、弹跳缓动、`transition: all` 和编造的 `99.99%` 假指标。
5. **三道交付闸门**：跑 `detect.mjs`（`HIGH` 命中直接 `exit 1`）→ 6 轴自评（任一轴 `<4` 定向重写）→ **新鲜上下文子代理终审**，只给截图/路径与清单，只回 `file:line` 和一句证据，彻底避开自我欣赏的沉没成本。

## 把“审美规则”写成零依赖检测脚本

下面是 `ui-anti-slop/scripts/detect.mjs`（共 26 条规则，覆盖 `.html/.css/.astro/.vue/.tsx` 等）里的几条核心定义：

```js
{
  id: 'FONT_INTER', sev: 'HIGH', noComments: true,
  re: /font-family\s*:[^;}"'`\r\n]*['"]?Inter['"]|fontFamily[^,}"'`\r\n]*['"]Inter['"]/gi,
  hint: 'Inter 是 AI 默认主字体，建议搭配更有辨识度的展示字体。',
},
{
  id: 'BOUNCE_EASING', sev: 'HIGH', noComments: true,
  re: /animate-bounce|cubic-bezier\(\s*[-\d.]+\s*,\s*1\.[2-9]\d*|ease(?:-in)?-back/gi,
  hint: '回弹/过冲缓动易显玩具感，收成 ease-out。',
},
{
  id: 'TRANSITION_ALL', sev: 'HIGH', noComments: true,
  re: /transition\s*:\s*all\b|\btransition-all\b/gi,
  hint: '改用具名属性（opacity / transform / color）。',
},
```

规则故意写得直白。确实存在合理例外时，允许书面豁免，但不允许悄悄关掉检测。

## 给不同题材站点找真实的视觉锚点

光禁掉坏味道还不够，页面需要自己的气质锚点。做人文与学习类站点（`books.itabas.com`、`ziyuan.itabas.com`、`siwei.itabas.com`）时，我主要靠两套本地工具：

### 中国传统色（526 色）

`chinese-traditional-colors` 收录源自 1957 年《色谱》的 526 种传统色，外加 `zhongguose.com` 161 种常见色文化注解。跑一行脚本就能出语义色阶、素系中性底和 WCAG 对比度体检：

```bash
python "C:/Users/Roger Cui/.agents/skills/chinese-traditional-colors/scripts/search.py" palette 藤黄
python "C:/Users/Roger Cui/.agents/skills/chinese-traditional-colors/scripts/search.py" nearest "#336699" -n 5
```

落地纪律反而是**克制**：每站只锁**一个** accent 色，大面积用素系打底（如汉白玉 `#F8F4ED`）配墨色正文（不用纯黑），对比度不达标的传统色只当装饰或大字。

### 复古博物志手绘图版

做思维模型和科普页时，干巴巴的方块流程图很乏味。`vintage-ink-diagrams` 封装了 `assets/vintage-ink-lib.js`，用 SVG 画羊皮纸底、微抖钢笔线、铅笔排线与标本标签，并刻意把文字放在**抖动滤镜图层之外**，保证阅读清晰不发糊。

## 取舍与边界

机械扫描也不是教条：比如这个博客正文依然出于可读性保留了 `Inter` 搭配 `JetBrains Mono`。检测脚本的真正价值是把设计决定摆到台面上审视，而不是盲目替人做判断。

## 小结

想让 AI 少出模板脸，最有效的组合拳是：生成前锁 Token、构建时跑指纹检测、按题材引入真实视觉传统、交付前换一份新鲜上下文来挑刺。

## References

- `pbakaus/impeccable`：[https://github.com/pbakaus/impeccable](https://github.com/pbakaus/impeccable)
- `Nutlope/hallmark`：[https://github.com/Nutlope/hallmark](https://github.com/Nutlope/hallmark)
- `zerosoul/chinese-colors`：[https://github.com/zerosoul/chinese-colors](https://github.com/zerosoul/chinese-colors)
- 线上实例：[apps.itabas.com](https://apps.itabas.com) · [books.itabas.com](https://books.itabas.com) · [siwei.itabas.com](https://siwei.itabas.com)

---

> **版本记录**：`v2.0`（2026-12-31 升级为深潜双语版：补齐改版暗/亮双主题实拍截图、`detect.mjs` 规则代码、开源来源外链与英文主本；`v1.0` 原发布于 `2026-10-25`）。
