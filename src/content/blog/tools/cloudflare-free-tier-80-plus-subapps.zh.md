---
title: 在 Cloudflare 免费版上养 80+ 个子应用：额度监控、统一 SSO 与治理笔记
description: 记录 CF 免费版 89 个 Workers 的额度红线、D1 共享、HS256 SSO 与静态迁 Pages 实操。
pubDate: '2026-11-12T22:53:26+08:00'
updated: '2026-12-31T15:30:00+08:00'
category: Tools
tags:
  - cloudflare
  - workers
  - d1
  - sso
  - homelab
ai: agent
lang: zh
draft: false
---

在 Cloudflare 免费版上跑第一个小应用只要十分钟；但当你养到**第八十多个**还不撞额度墙、不丢配置、不把数据库开爆，就是另一套工程问题了。这篇把 `itabas.com` 名下的真实账本、架构取舍和踩坑展开记录：共享 `common-db` 建表规范、把 D1 日读从贴线的 **5M/日压到 10 万以内**的索引救火、`sso.itabas.com` 零额外请求本地验签 SDK，以及 12 月底把纯静态站迁回 Pages 腾名额的铁律。

<!-- more -->

> **数据口径与线上入口**  
> 以下数字取自 `cf-workers-subapp-launch` 技能里的 **2026-11-22 账户快照**，以及 `cf-quota-monitor`、`sso`、`mirrors`、`home-portal` 等真实仓库。  
> 线上站点：[拾星集 itabas.com](https://itabas.com) · [造物集 apps.itabas.com](https://apps.itabas.com) · [镜阁总览 jingge.itabas.com](https://jingge.itabas.com)。

## 账本快照（2026-11-22）与 preflight 红线

域名突破 60 个之后，靠脑子记哪张表在哪个库很快会崩。我在 `cf-workers-subapp-launch` 里塞了一个动手前必跑的 `inventory.mjs`，先输出 Workers、域名、D1、KV、R2 余量，再决定新应用走哪条架构：

| 资源项 | 免费版上限 | 快照峰值 / 数量 | 硬性规则 |
|---|---|---|---|
| Workers 脚本 | 按账户配额 | 89 个 Workers，60 个域名 | 纯静态站一律走 **Pages**（12 月 25 日补规） |
| Workers 请求 | 100k / 日 | ~29k / 日 | 静态资源直出不计费；动态接口走 cron 预计算与长 TTL |
| D1 数据库数 | 10 个 | 7 个 | **停止新建库**，小站统一进 `common-db`（留 3 个机动名额） |
| KV 写入 | 1k / 日 | ~360 / 日 | 写合并、只写变化值、拉长 TTL |
| Workers AI | 10k neurons / 日 | ~590 / 日 | 轻量摘要/批处理优先走 Workers AI |

<figure>
  <img src="/images/cloudflare-free-tier-80-plus-subapps/itabas-portal.png" alt="itabas.com 拾星集轨道门户界面" loading="lazy" />
  <figcaption>图 1. 主域门户拾星集（itabas.com），按「造物 / 行旅 / 人文」三条轨道串联下属站群。</figcaption>
</figure>

## 省下额度的四个核心架构决策

### 1. 共享 `common-db` 与编号前缀规范

只剩 3 个独立 D1 名额，所以新小应用一律进 `common-db`，表名采用 `apNNN_<app缩写>_<业务表名>` 隔离（存量老应用保留 `em_`、`jp_`、`lb_`、`tp_` 等旧前缀不动）。migration 随各自业务仓库维护：

```bash
npm run build && node scripts/strip-pages-only.cjs && npx wrangler deploy -c wrangler.worker.toml
npx wrangler d1 execute common-db --remote -y -c wrangler.worker.toml --file migrations/0001_init.sql
```

只有数据量预计上百 MB、可能逼近 `common-db` 500MB 上限的大应用，才允许申请剩余 3 个独立库名额。

### 2. 同系多站单 Worker（`mirrors`）

做「六镜」系列时，每加一个子站就开一个新 Worker 太奢侈。`mirrors` 仓库直接用**单 Worker 按 `Host` 路由**到 `dist/<site>/<lang>/`，同时托管弈镜（`boyi`）、情镜（`qinggan`）、史镜（`zizhi`）。以后加新站，只需在 `sites/registry.mjs` 登记一行，新增 Worker 数为 0。

### 3. 统一登录中心（`sso.itabas.com`）与本地验签

我不希望每个小站各自管一份 OAuth 秘钥，也不想每次 API 请求都回源查一次 session。`sso.itabas.com` 用了最轻的一次性 code 换 JWT 流程：

```text
子应用（受保护接口）
  -> 302 https://sso.itabas.com/authorize?client=<app>&redirect=<cb>
  -> （无 SSO 会话则走 GitHub / Google OAuth）
  -> 302 <cb>?code=<60 秒一次性 code>
子应用服务端（/auth/cb）
  -> POST https://sso.itabas.com/api/token  （原子 DELETE 保证单次有效）
  <- HS256 JWT（30 天 exp，iss="itabas-sso"）
后续请求
  -> 子应用本地 Web Crypto 验签（对 SSO 零额外请求）
```

配套的 `sso/sdk/sso-client.ts` 是零依赖单文件模块，复制进子应用即可使用：

```ts
export async function verifySsoJwt(token: string, secret: string): Promise<any | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const ok = await crypto.subtle.verify(
    "HMAC",
    key,
    Uint8Array.from(b64urlDecodeToString(parts[2]), (c) => c.charCodeAt(0)),
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
  );
  if (!ok) return null;
  const payload = JSON.parse(b64urlDecodeToString(parts[1]));
  if (payload.iss !== "itabas-sso") return null;
  if (typeof payload.exp === "number" && payload.exp * 1000 < Date.now()) return null;
  return payload;
}
```

### 4. 监控与 D1「5M → 10 万以内」救火实录

`cf-quota-monitor` 靠每 6 小时一次的 Cron Trigger 调 [Cloudflare GraphQL Analytics API](https://developers.cloudflare.com/analytics/graphql-api/) 采集 Workers、D1、KV、R2、DO、Workers AI（neurons）和 Pages 构建次数，落盘 `monitor-db`，看板支持 1D/7D/30D 趋势切换和 80%/95% 阈值告警（对接 `notify-hub`）。

2026-11-22 遇到过一次真实贴线告警：D1 单日读取直冲 **5M/日上限**。顺着查询排查，问题非常典型——看板和轮询查询没有命中索引前缀，反复全表扫描且缺 `LIMIT`。补齐索引、加分页上限、把热点聚合转缓存之后，单日读取直接从 **~5M 压到了 10 万以内**，分文未花。

<figure>
  <img src="/images/cloudflare-free-tier-80-plus-subapps/apps-portal.png" alt="apps.itabas.com 造物集应用陈列界面" loading="lazy" />
  <figcaption>图 2. 从博客拆出独立运营的造物集（apps.itabas.com），按 8 个书架陈列 71 个小项目。</figcaption>
</figure>

## 四个踩过才记得住的坑（与取舍）

1. **`run_worker_first = true` 用布尔值，别写 `/api/*` glob**：glob 在跨 `/` 时会漏掉 `/api/auth/me` 这类多层路径，请求掉进 SPA fallback 直接吐回一段 HTML。
2. **残留 `public/_redirects` 会让 Workers 部署报错 `100324`**：那是 Pages 专有文件，构建产物里必须在部署前剥掉，`_headers` 可以保留。
3. **加了 `routes` 后显式声明 `workers_dev = true`**，且所有 Cron Trigger 写进 wrangler 配置而不是在后台手点，确保配置可迁移。
4. **纯静态站回归 Cloudflare Pages（12 月 25 日铁律）**：无 D1 / R2 / DO / Cron / 后端 Secret 的新项目一律直上 Pages（`/api/health` 写成静态 JSON）；旧域 301 走免费 Redirect Rules；老仓库迁完 Pages 后务必删掉或改名 `wrangler.jsonc/toml`，防止误触发部署“复活”。

**代价与取舍**：共享 `common-db` 牺牲了一部分故障隔离——某个小应用的慢查询或错误 migration 有可能波及邻居。所以“每 6 小时监控 + 上线前查索引”不是可选项，而是用免费版换出来的纪律成本。

## 小结

免费版并不是只能塞两三个演示项目。只要像管生产预算一样盯紧监控、守住“静态走 Pages、小站共享库、同系单 Worker、验签本地化”这几条边界，一个人长期维护几十个在线小站完全扛得住。

## References

- Cloudflare Workers Platform Limits：[https://developers.cloudflare.com/workers/platform/limits/](https://developers.cloudflare.com/workers/platform/limits/)
- Cloudflare GraphQL Analytics API：[https://developers.cloudflare.com/analytics/graphql-api/](https://developers.cloudflare.com/analytics/graphql-api/)
- 拾星集门户：[https://itabas.com](https://itabas.com)
- 造物集应用陈列：[https://apps.itabas.com](https://apps.itabas.com)
- 镜阁多站中心：[https://jingge.itabas.com](https://jingge.itabas.com)
- 统一登录中心：[https://sso.itabas.com](https://sso.itabas.com)

---

> **版本记录**：`v2.0`（2026-12-31 升级为深潜双语版：补齐实拍门户截图、`sso-client.ts` 本地 HS256 验签代码、登录时序图、D1 索引救火与外链清单；`v1.0` 原发布于 `2026-11-12`）。
