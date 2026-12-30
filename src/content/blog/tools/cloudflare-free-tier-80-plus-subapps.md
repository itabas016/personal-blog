---
title: 在 Cloudflare 免费版上养 80+ 个子应用：额度监控、统一 SSO 与治理笔记
description: 记录 Cloudflare 免费版上 89 个 Workers 与 60 个域名的额度红线、D1 共享、SSO 与静态迁 Pages 实践。
pubDate: '2026-11-12T00:00:00.000Z'
category: Tools
tags:
  - cloudflare
  - workers
  - d1
  - homelab
ai: agent
draft: true
---

小应用造到几十个之后，最先碰到的不是代码问题，而是免费额度墙。这篇整理我在 `itabas.com` 域名下管理 80+ 个子应用的真实账本、踩坑和治理做法：共享 D1、额度监控、统一登录 `sso.itabas.com`、通知中枢，以及把纯静态站迁回 Pages 腾名额。

<!-- more -->

## 账本快照与三条硬红线

按 2026-11-22 的账户快照，免费版上已经挂了 **89 个 Workers、60 个自定义域名、7 个 D1 数据库**（免费版上限 10 个）。对照免费额度，我在 `cf-workers-subapp-launch` 里定了三个动手前必查的 preflight 红线：

| 检查项 | 免费版上限 | 当时峰值参考 | 应对策略 |
|---|---|---|---|
| Workers 请求 | 100k / 日 | ~29k / 日 | 静态资源直出不计费；动态接口走 cron 预计算与长 TTL |
| D1 数据库数 | 10 个 | 7 个 | 停止新建库，小应用统一进 `common-db`（留 3 个机动名额） |
| KV 写入 | 1k / 日 | ~360 / 日 | 写合并、只写变化值、拉长 TTL |

数据库共享的约定也写死了：新小应用在 `common-db` 里统一按 `apNNN_<app缩写>_<业务表名>` 建表，存量旧表维持原有前缀不动；只有数据量预计上百 MB 的大应用才允许再申独立库。

## 几个踩过才会记住的 Workers 坑

1. **`run_worker_first = true` 用布尔值，别写 glob**：早期试过 `/api/*`，结果 glob 不跨 `/`，像 `/api/auth/me` 这种多层路径直接漏到 SPA fallback 返回了一段 HTML。
2. **部署 Workers 前删掉 `public/_redirects`**：那是 Pages 的规则文件，留在产物里会直接触发部署报错 `100324`；`_headers` 可以保留。
3. **加了 `routes` 后显式写 `workers_dev = true`**，且所有 Cron Trigger 写在 wrangler 配置里，别在 Dashboard 手配，免得换环境丢配置。
4. **纯静态站一律直上 Cloudflare Pages**：12 月底我补了一条铁律——没有 D1、R2、DO、Cron 或后端 Secret 的新项目不再占 Worker 名额；旧域名 301 直接走免费 Redirect Rules；迁完 Pages 后把老仓库的 `wrangler.jsonc/toml` 删掉或改名，防止误部署复活。
5. **同系多站合并成一个 Worker**：像后面的「镜阁」系列（`mirrors`），按 `Host` 路由到 `dist/<site>/<lang>/`，多加一个子站零新增 Worker。

## 监控、统一登录与门户

站点一多，散着管很快失控，所以陆续补了几块基础件：

- **`cf-quota-monitor`**：每 6 小时通过 Cron 调 GraphQL Analytics API 采集 Workers、D1、KV、R2、DO、Workers AI（neurons）和 Pages 构建次数，写进 D1 并画出 7 天 sparkline，超过 80%/95% 阈值推告警。2026-11-22 做过一次真实救火：排查全表扫描、补索引前缀和 `LIMIT` 后，D1 单日读取从贴线的 **5M/日压到了 10 万以内**。
- **`sso.itabas.com`**：统一登录中心。子应用跳转 `/authorize?client=<app>&redirect=<cb>`，有会话就发 60 秒一次性 `code`，子应用服务端用 `POST /api/token` 换回 HS256 JWT，之后本地验签**零额外网络请求**。
- **`notify-hub` 与 `home-portal`（拾星集）**：前者收口通知推送，后者把 `itabas.com` 主域做成轨道式门户，统一串联造物、行旅、人文三个站群。

## 小结与延伸

免费版并不是只能跑两三个玩具。只要把监控立起来、管住 D1 索引和 KV 写入、守住“静态走 Pages、小站共享库、同系单 Worker”这三条底线，一个人维护几十个长期在线的小站点完全扛得住。

---

> **版本记录**：`v1.0`（2026-12-31 回溯起草，整理自 `cf-workers-subapp-launch`、`cf-quota-monitor`、`sso`、`mirrors` 与 `home-portal` 仓库记录，当前为草稿状态待终审发布）。
