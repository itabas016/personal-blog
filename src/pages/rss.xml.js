import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE } from "../data/site";
import { published, postsByLang, sortedPosts, getCanonicalSlug } from "../utils/posts";

export async function GET(context) {
  const posts = sortedPosts(postsByLang(published(await getCollection("blog")), "en")).slice(0, 20);
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site,
    items: posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.pubDate,
      description: p.data.description,
      categories: [p.data.category, ...p.data.tags],
      link: `/blog/${getCanonicalSlug(p)}/`,
    })),
    customData: `<language>en</language>`,
  });
}
