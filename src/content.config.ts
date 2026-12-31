import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

/**
 * blog 集合 —— frontmatter 契约见 docs/ARCHITECTURE.md §3.1
 * schema 校验失败会导致构建失败，这是 Agent 发布流水线的第一道闸门。
 */
const blog = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/blog",
    // EN 与旧文保留 <slug>；配对中文稿 (.zh.md) 加 zh/ 前缀避免 id 冲突
    generateId: ({ entry }) => {
      const file = entry.replace(/\\/g, "/").split("/").pop()!;
      const isZh = file.endsWith(".zh.md");
      const slug = file.replace(/\.zh\.md$/, "").replace(/\.md$/, "");
      return isZh ? `zh/${slug}` : slug;
    },
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(""),
    pubDate: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    ai: z.enum(["human", "co-authored", "agent"]).default("human"),
    lang: z.enum(["en", "zh"]).default("zh"),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
