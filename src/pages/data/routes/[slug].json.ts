import type { APIRoute } from "astro";
import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import { gpxPathToOutput } from "../../../plugins/geo/gpx";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const GET: APIRoute<CollectionEntry<"geoRoutes">> = async ({
  params,
  request,
  props,
}) => {
  const geoRoute = await getEntry("geoRoutes", props.id);
  return new Response(JSON.stringify(geoRoute));
};

export async function getStaticPaths() {
  const geoRoutes = await getCollection("geoRoutes");
  return geoRoutes.map((geoRoute) => ({
    params: { slug: geoRoute.id },
    props: geoRoute,
  }));
}
