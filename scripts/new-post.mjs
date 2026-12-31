#!/usr/bin/env node
/**
 * 新文章脚手架（默认英文 + 可选 --bilingual 生成中英配对）
 * 用法：npm run new-post -- "Title" [--slug kebab-case] [--date YYYY-MM-DD|ISO] [--tags a,b] [--category Tools] [--ai agent] [--lang en|zh] [--bilingual] [--draft]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const args = process.argv.slice(2);
const VALUE_FLAGS = new Set(["tags", "category", "ai", "slug", "date", "lang"]);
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
    '用法: npm run new-post -- "Title" [--slug kebab-case] [--date YYYY-MM-DD|ISO] [--tags a,b] [--category Tools] [--ai agent] [--lang en|zh] [--bilingual] [--draft]',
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
const bilingual = args.includes("--bilingual");
const langArg = (getArg("lang") ?? "en").trim();

if (!["en", "zh"].includes(langArg)) {
  console.error(`✗ 无效语言: ${langArg}（仅允许 en 或 zh）`);
  process.exit(1);
}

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

const slug =
  slugArg ??
  (/^[\w\s-]+$/.test(title)
    ? title.toLowerCase().trim().replace(/\s+/g, "-")
    : `post-${pubDate.toISOString().slice(0, 10).replace(/-/g, "")}`);

const dir = path.join(ROOT, "src", "content", "blog", category.toLowerCase().replace(/\s+/g, "-"));
fs.mkdirSync(dir, { recursive: true });

const targets = bilingual
  ? [
      { lang: "en", file: path.join(dir, `${slug}.md`), desc: "(One-sentence summary, <=155 chars)" },
      { lang: "zh", file: path.join(dir, `${slug}.zh.md`), desc: "（一句话摘要，60 字内 —— Agent 请如实填写）" },
    ]
  : [
      {
        lang: langArg,
        file: path.join(dir, `${slug}${langArg === "zh" ? ".zh" : ""}.md`),
        desc: langArg === "zh" ? "（一句话摘要，60 字内 —— Agent 请如实填写）" : "(One-sentence summary, <=155 chars)",
      },
    ];

for (const t of targets) {
  if (fs.existsSync(t.file)) {
    console.error(`✗ 文件已存在: ${t.file}`);
    process.exit(1);
  }
}

for (const t of targets) {
  const frontmatter = {
    title,
    description: t.desc,
    pubDate: dateArg && /Z$|[+-]\d{2}:\d{2}$/.test(dateArg) ? dateArg : pubDate.toISOString(),
    category,
    tags,
    ai,
    lang: t.lang,
    ...(draft ? { draft: true } : {}),
  };
  const body =
    t.lang === "zh"
      ? `<!-- 摘要分隔符：以上首段会作为列表页摘要，正文从这里开始 -->\n\n## References\n\n`
      : `<!-- Summary separator: opening paragraph appears on index cards -->\n\n## References\n\n`;
  fs.writeFileSync(t.file, matter.stringify(body, frontmatter), "utf8");
  console.log(`✓ 已创建 ${path.relative(ROOT, t.file)}`);
}
console.log("  下一步：填写正文（含来源外链、代码/架构、踩坑、截图）→ npm run build 自检 → git commit");
