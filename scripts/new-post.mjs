#!/usr/bin/env node
/**
 * 新文章脚手架
 * 用法：npm run new-post -- "标题" [--slug kebab-case] [--date YYYY-MM-DD|ISO] [--tags a,b] [--category Tools] [--ai agent] [--draft]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const args = process.argv.slice(2);
const VALUE_FLAGS = new Set(["tags", "category", "ai", "slug", "date"]);
const getArg = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

let title;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a.startsWith("--")) {
    if (VALUE_FLAGS.has(a.slice(2))) i++;
    continue;
  }
  if (!title) title = a;
}
if (!title) {
  console.error(
    '用法: npm run new-post -- "标题" [--slug kebab-case] [--date YYYY-MM-DD|ISO] [--tags a,b] [--category Tools] [--ai agent] [--draft]',
  );
  process.exit(1);
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const category = (getArg("category") ?? "Uncategorized").trim();
const tags = (getArg("tags") ?? "")
  .split(",")
  .map((t) => t.trim())
  .filter(Boolean);
const ai = getArg("ai") ?? "human";
const draft = args.includes("--draft");

const dateArg = getArg("date");
const pubDate = dateArg
  ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateArg) ? `${dateArg}T00:00:00.000Z` : dateArg)
  : new Date();
if (Number.isNaN(pubDate.valueOf())) {
  console.error(`✗ 无效日期: ${dateArg}（请使用 YYYY-MM-DD 或 ISO 字符串）`);
  process.exit(1);
}

const slugArg = getArg("slug");
if (slugArg !== undefined && !/^[a-z0-9-]+$/.test(slugArg)) {
  console.error(`✗ 无效 slug: ${slugArg}（仅允许小写字母、数字与连字符）`);
  process.exit(1);
}

// 显式 --slug 优先；否则 ASCII 标题转 kebab-case，含中文时退化为日期戳
const slug =
  slugArg ??
  (/^[\w\s-]+$/.test(title)
    ? title.toLowerCase().trim().replace(/\s+/g, "-")
    : `post-${pubDate.toISOString().slice(0, 10).replace(/-/g, "")}`);

const dir = path.join(ROOT, "src", "content", "blog", category.toLowerCase().replace(/\s+/g, "-"));
const file = path.join(dir, `${slug}.md`);
if (fs.existsSync(file)) {
  console.error(`✗ 文件已存在: ${file}`);
  process.exit(1);
}

const frontmatter = {
  title,
  description: "（一句话摘要，60 字内 —— Agent 请如实填写）",
  pubDate: pubDate.toISOString(),
  category,
  tags,
  ai,
  ...(draft ? { draft: true } : {}),
};
const body = `<!-- 摘要分隔符：以上首段会作为列表页摘要，正文从这里开始 -->

`;
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(file, matter.stringify(body, frontmatter), "utf8");
console.log(`✓ 已创建 ${path.relative(ROOT, file)}`);
console.log("  下一步：填写正文 → npm run build 自检 → git commit -m \"post: 标题\"");
