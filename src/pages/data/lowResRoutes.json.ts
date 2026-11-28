import { getCollection } from "astro:content";
import { z } from "astro/zod";
import { GeoRoute } from "../../plugins/geo/types";

const GeoRouteSlim = GeoRoute.extend({
  pathData: GeoRoute.shape.pathData.pick({ lowRes: true }),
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
      },
    });
  }

  return new Response(JSON.stringify(lowResRoutes));
};
