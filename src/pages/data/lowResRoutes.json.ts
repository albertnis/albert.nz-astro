import { getCollection } from "astro:content";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { gpxPathToOutput } from "../../plugins/geo/gpx";
import type { LineString } from "geojson";

export interface LowResRoute {
  id: string;
  path: LineString;
}

export const GET = async () => {
  const posts = await getCollection("blog");

  const lowResRoutes: LowResRoute[] = [];

  for (const post of posts) {
    if (post.data.routes == null) {
      continue;
    }
    if (post.filePath == null) {
      throw new Error("No file path for that post");
    }

    for (const geoRelPath of post.data.routes) {
      const filePath = path.resolve(path.dirname(post.filePath), geoRelPath);
      const fileUrl = pathToFileURL(filePath);
      const geoRoute = await gpxPathToOutput(fileUrl);
      lowResRoutes.push({
        id: post.id,
        path: geoRoute.pathData.lowRes,
      });
    }
  }

  return new Response(JSON.stringify(lowResRoutes));
};
