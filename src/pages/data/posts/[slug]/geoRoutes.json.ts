import type { APIRoute } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";

export const GET: APIRoute<CollectionEntry<"blog">> = async ({
  params,
  request,
  props,
}) => {
  const geoRoutes = await getCollection(
    "geoRoutes",
    (gr) => (gr.data.blog as unknown as string) === props.id,
  );

  if (geoRoutes.length > 0) {
    console.warn(`Post ${props.id} has multiple routes`);
  }
  return new Response(JSON.stringify(geoRoutes));
};

export async function getStaticPaths() {
  const posts = await getCollection("blog");
  return posts
    .filter((post) => post.data.routes != null)
    .map((post) => ({
      params: { slug: post.id },
      props: post,
    }));
}
