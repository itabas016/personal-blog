---
title: 'Running 80+ Sub-Apps on Cloudflare Free Tier: Quotas, SSO, and Guardrails'
description: 'How I run 89 Workers and 60 domains on Cloudflare Free Tier using a shared D1 schema, GraphQL quota monitoring, local HS256 SSO, and static Pages.'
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
lang: en
draft: false
---

Shipping a side project on Cloudflare's free tier takes ten minutes. Shipping your **eightieth** one without hitting a quota wall or losing track of databases is a different engineering problem. This post documents the real ledger, architecture, and sharp edges behind my `itabas.com` setup — covering shared D1 conventions, a cron-driven quota monitor that cut D1 reads from ~5M/day down under 100k/day, a zero-roundtrip HS256 SSO layer, and the December shift moving pure-static sites back to Cloudflare Pages.

<!-- more -->

> **Context & Live Portals**  
> All numbers below come from the **2026-11-22 account snapshot** in my internal `cf-workers-subapp-launch` skill and live repositories (`cf-quota-monitor`, `sso`, `mirrors`, `home-portal`).  
> Live entry points: [itabas.com (Star Portal)](https://itabas.com) · [apps.itabas.com (Maker's Gallery)](https://apps.itabas.com) · [jingge.itabas.com (Six Mirrors hub)](https://jingge.itabas.com).

## The Free-Tier Ledger (2026-11-22 Snapshot)

Once the catalog crossed ~60 domains, ad-hoc deployment stopped working. I added a mandatory preflight script (`inventory.mjs`) inside `cf-workers-subapp-launch` that prints Workers, domains, D1, KV, and R2 headroom before creating any new app.

| Resource | Free-Tier Ceiling | Observed Peak / Count | Hard Rule |
|---|---|---|---|
| Workers scripts | Account limit varies | 89 Workers, 60 domains | Pure-static apps go to **Pages** (rule added Dec 25) |
| Workers requests | 100k / day | ~29k / day | Serve assets statically; push APIs to cron precompute + TTL cache |
| D1 databases | 10 databases | 7 used | **Freeze new DBs** — small apps share `common-db` (3 slots reserved) |
| KV writes | 1k / day | ~360 / day | Coalesce writes, write only on delta, extend TTLs |
| Workers AI | 10k neurons / day | ~590 / day | Default choice for lightweight batch/summary calls |

<figure>
  <img src="/images/cloudflare-free-tier-80-plus-subapps/itabas-portal.png" alt="itabas.com orbital portal linking Maker, Travel, and Humanities sub-sites" loading="lazy" />
  <figcaption>Figure 1. The root orbital portal at itabas.com unifying the sub-app belts (Maker, Travel, Humanities).</figcaption>
</figure>

## Architecture Choices That Saved Quotas

### 1. One Shared D1 (`common-db`) with Explicit Table Prefixes

With only three independent D1 slots remaining, every new small app shares `common-db` and isolates tables using a numbered prefix: `apNNN_<app>_<table>` (legacy apps keep their existing short prefixes like `em_`, `jp_`, `lb_`, `tp_`). Migrations live in each app's own repo and run explicitly:

```bash
npm run build && node scripts/strip-pages-only.cjs && npx wrangler deploy -c wrangler.worker.toml
npx wrangler d1 execute common-db --remote -y -c wrangler.worker.toml --file migrations/0001_init.sql
```

Only large apps projected to exceed ~100MB (pressuring the 500MB `common-db` ceiling) are allowed to request one of the three reserved databases.

### 2. Multi-Site Single Worker (`mirrors`)

When the "Six Mirrors" humanities sites grew (`boyi`, `qinggan`, `zizhi`), deploying separate Workers for each felt wasteful. The `mirrors` repo serves them all from **one Worker** routed by `Host` header to `dist/<site>/<lang>/`. Adding a new site means registering one line in `sites/registry.mjs` — zero extra Worker slots consumed.

### 3. Local-Verify SSO (`sso.itabas.com`)

I did not want every tiny app maintaining its own OAuth secrets or hammering a central session endpoint on every page load. `sso.itabas.com` uses a minimal code-exchange flow:

```text
Sub-app (/protected)
  -> 302 https://sso.itabas.com/authorize?client=<app>&redirect=<cb>
  -> (OAuth via GitHub / Google if no SSO session)
  -> 302 <cb>?code=<60s one-time code>
Sub-app server (/auth/cb)
  -> POST https://sso.itabas.com/api/token  (atomic DELETE consumes code once)
  <- HS256 JWT (30d exp, iss="itabas-sso")
Subsequent requests
  -> Verified locally via Web Crypto (0 extra requests to SSO!)
```

The shared client SDK (`sso/sdk/sso-client.ts`) is a single dependency-free file copied into each Worker. Local HS256 verification runs directly on Web Crypto:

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

### 4. Quota Monitoring & the D1 5M → <100k Rescue

`cf-quota-monitor` runs a Cron Trigger every 6 hours, queries the [Cloudflare GraphQL Analytics API](https://developers.cloudflare.com/analytics/graphql-api/), stores snapshots in `monitor-db`, and displays 1D/7D/30D sparklines with 80%/95% webhook alerts (via `notify-hub`).

On **2026-11-22**, D1 row reads brushed the **5M/day free ceiling**. The root cause was classic backend hygiene: missing index prefixes causing full-table scans on dashboard/polling queries, plus unbounded reads. Adding targeted indexes, enforcing `LIMIT`, and caching hot rollups dropped daily D1 reads from **~5M to under 100k/day** without upgrading plans.

<figure>
  <img src="/images/cloudflare-free-tier-80-plus-subapps/apps-portal.png" alt="apps.itabas.com Maker's Gallery organizing sub-apps into themed shelves" loading="lazy" />
  <figcaption>Figure 2. The Maker's Gallery at apps.itabas.com, spun out from this blog to catalog 71 side projects across 8 shelves.</figcaption>
</figure>

## Four Real Pitfalls (and Trade-offs)

1. **`run_worker_first = true`, not `/api/*` globs**: Path globs do not cross `/` consistently — nested routes like `/api/auth/me` silently fell through to the SPA fallback and returned `index.html`.
2. **Stale `public/_redirects` breaks Workers deploy**: Leaving a Pages `_redirects` file in a Workers asset bundle triggers hard deploy error `100324`. Strip `_redirects` in the build step while keeping `_headers`.
3. **Explicit `workers_dev = true` and IaC crons**: Once `routes` are attached, declare `workers_dev = true` explicitly, and keep cron schedules in Wrangler config rather than clicking them into the Dashboard.
4. **Pure-static sites move back to Pages (Dec 25 rule)**: Any project without D1, R2, Durable Objects, Cron, or backend secrets now deploys straight to Cloudflare Pages (with a static `/api/health` file), while old 301s use free Redirect Rules. When retiring a Worker to Pages, rename or delete its `wrangler.jsonc/toml` so an automated deploy never resurrects it.

**The trade-off**: A shared D1 database reduces isolation — one bad migration or noisy table scan can affect neighboring micro-apps. That is exactly why the quota monitor and strict index reviews are non-negotiable here.

## Key Takeaways

You can stretch Cloudflare's free tier remarkably far for personal software if you treat quotas like a production budget: measure every 6 hours, share databases carefully, keep pure static sites on Pages, and push auth verification to local Web Crypto.

## References

- Cloudflare Workers Platform Limits — [https://developers.cloudflare.com/workers/platform/limits/](https://developers.cloudflare.com/workers/platform/limits/)
- Cloudflare GraphQL Analytics API — [https://developers.cloudflare.com/analytics/graphql-api/](https://developers.cloudflare.com/analytics/graphql-api/)
- Root Portal (拾星集) — [https://itabas.com](https://itabas.com)
- Maker's Gallery (造物集) — [https://apps.itabas.com](https://apps.itabas.com)
- Six Mirrors Multi-Site Hub — [https://jingge.itabas.com](https://jingge.itabas.com)
- Unified SSO — [https://sso.itabas.com](https://sso.itabas.com)

---

> **Revision log**: `v2.0` (2026-12-31, expanded with live portal screenshots, `sso-client.ts` HS256 code, auth flow diagram, D1 rescue notes, and English primary edition; original `v1.0` drafted retrospectively from Nov–Dec 2026 records).
