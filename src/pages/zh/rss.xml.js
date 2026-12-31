import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE } from "../../data/site";
import { published, postsByLang, sortedPosts, getCanonicalSlug } from "../../utils/posts";

export async function GET(context) {
  const posts = sortedPosts(postsByLang(published(await getCollection("blog")), "zh")).slice(0, 20);
  return rss({
    title: `${SITE.title} (中文)`,
    description: "Roger Cui (itabas016) 的个人博客：数据库、Linux、homelab 与 AI 协作工程笔记。",
    site: context.site,
    items: posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.pubDate,
      description: p.data.description,
      categories: [p.data.category, ...p.data.tags],
      link: `/zh/blog/${getCanonicalSlug(p)}/`,
    })),
    customData: `<language>zh-cn</language>`,
  });
}
