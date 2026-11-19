import type { APIRoute } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";
import { gpxPathToOutput } from "../../../plugins/geo/gpx";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const GET: APIRoute<CollectionEntry<"blog">> = async ({
  params,
  request,
  props,
}) => {
  const geoRelPath = props.data.routes?.at(0);
  if (geoRelPath == null) {
    throw new Error("No geo route in that post");
  }
  if (props.filePath == null) {
    throw new Error("No file path for that post");
  }
  const filePath = path.resolve(path.dirname(props.filePath), geoRelPath);
  const fileUrl = pathToFileURL(filePath);
  const geoRoute = await gpxPathToOutput(fileUrl);
  return new Response(JSON.stringify(geoRoute));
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
