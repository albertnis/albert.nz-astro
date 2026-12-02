import { defineCollection, getCollection, reference } from "astro:content";
import { glob, type Loader } from "astro/loaders";
import { z } from "astro/zod";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { gpxPathToOutput } from "../plugins/geo/gpx";
import { GeoRoute } from "../plugins/geo/types";
import { HexTheme, hueToRgbTheme, randomHueFromSlug } from "../plugins/hue";

const blogRouteSchema = z.object({
  title: z.string(),
  routes: z.array(z.string()).optional(),
});

const geoRouteLoader = {
  name: "geo-route-loader",
  load: async (context) => {
    const { store, parseData, generateDigest, logger } = context;
    await glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" }).load({
      ...context,
      parseData: async ({ data }) => {
        return (await blogRouteSchema.parseAsync(
          data,
        )) as unknown as typeof data;
      },
    });

    const routeFilesPerSlug: Record<string, { name: string; urls: URL[] }> = {};
    for (const [id, post] of context.store.entries()) {
      const { filePath } = post;
      if (filePath == null) {
        continue;
      }

      const data = blogRouteSchema.parse(post.data);
      const { routes } = data;
      if (routes == null) {
        continue;
      }

      const fileUrls = routes
        .map((rel) => path.resolve(path.dirname(filePath), rel))
        .map((abs) => pathToFileURL(abs));
      routeFilesPerSlug[id] = { name: data.title, urls: fileUrls };
    }

    store.clear();

    for (const [id, { name, urls }] of Object.entries(routeFilesPerSlug)) {
      if (urls.length > 1) {
        throw new Error("Multiple routes are not yet supported");
      }
      const url = urls[0];

      const hue = randomHueFromSlug(id);
      const theme = hueToRgbTheme(hue);

      const geoRoute = await gpxPathToOutput(url);
      const data = {
        ...geoRoute,
        blog: id,
        name,
        theme,
      };
      await parseData({
        id,
        data,
      });

      const digest = generateDigest(data);
      store.set({
        id,
        data,
        digest,
      });
    }
  },
  schema: GeoRoute.extend({
    name: z.string(),
    theme: HexTheme,
    blog: reference("blog").optional(),
  }),
} satisfies Loader;

export const geoRoutes = defineCollection({ loader: geoRouteLoader });
