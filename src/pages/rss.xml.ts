import { getCollection, render } from "astro:content";
import rss, { type RSSFeedItem } from "@astrojs/rss";
import { SITE_DESCRIPTION, SITE_TITLE } from "../consts";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { loadRenderers } from "astro:container";
import { getContainerRenderer as getMDXRenderer } from "@astrojs/mdx/container-renderer";
import type { APIRoute } from "astro";
import sanitizeHtml from "sanitize-html";

export const GET: APIRoute = async (context) => {
  const renderers = await loadRenderers([getMDXRenderer()]);
  const container = await AstroContainer.create({ renderers });
  const posts = (await getCollection("blog")).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );

  const items: RSSFeedItem[] = [];

  for (const post of posts) {
    const { Content } = await render(post);
    const rawHtml = await container.renderToString(Content);
    const html = sanitizeHtml(rawHtml, {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img"]),
      allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        img: ["src", "alt", "title", "width", "height", "loading"],
      },
    })
      .replaceAll(`href="/`, `href="${context.url.origin}/`)
      .replaceAll(`src="/`, `src="${context.url.origin}/`);
    items.push({
      title: post.data.title,
      description: post.data.description,
      link: `/${post.id}/`,
      pubDate: post.data.date,
      content: html,
      customData: `<guid isPermaLink="false">/${post.id}/</guid>`,
    });
  }

  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.url.origin,
    items,
  });
};
