import { getCollection } from "astro:content";
import { z } from "astro/zod";
import { GeoRoute } from "../../plugins/geo/types";
import { HexTheme, hueToRgbTheme, randomHueFromSlug } from "../../plugins/hue";

const GeoRouteSlim = GeoRoute.extend({
  pathData: GeoRoute.shape.pathData.pick({ lowRes: true }),
  theme: HexTheme,
});
export type GeoRouteSlim = z.infer<typeof GeoRouteSlim>;

export interface LowResRoute {
  id: string;
  data: GeoRouteSlim;
}

export const GET = async () => {
  const geoRoutes = await getCollection("geoRoutes");

  const lowResRoutes: LowResRoute[] = [];

  for (const geoRoute of geoRoutes) {
    lowResRoutes.push({
      id: geoRoute.id,
      data: {
        ...geoRoute.data,
        pathData: {
          lowRes: geoRoute.data.pathData.lowRes,
        },
        theme: geoRoute.data.theme,
      },
    });
  }

  return new Response(JSON.stringify(lowResRoutes));
};
