import { z } from "astro/virtual-modules/live-config.js";
import type { LineString } from "geojson";

const BoundingBox = z.tuple([z.number(), z.number(), z.number(), z.number()]);

const LineString = z.object({
  type: z.literal("LineString"),
  bbox: BoundingBox,
  coordinates: z.array(z.array(z.number())),
});

const GeoMetadata = z.object({
  breakIndices: z.array(z.number()),
  /** In milliseconds */
  duration: z.number().nullable(),
  startTime: z.coerce.date().nullable(),
  distanceMetres: z.number(),
  elevationGainMetres: z.number(),
});
export type GeoMetadata = z.infer<typeof GeoMetadata>;

export const GeoRoute = z.object({
  pathData: z.object({
    /**
     * Highest res GeoJSON, for use on post page map.
     *
     * Downsampled from original by factor of 8
     */
    highRes: LineString,
    /**
     * Low res GeoJSON, for use in preview or map image URL.
     *
     * Target 200 points so that it fits in 8,192 URL character limit.
     */
    lowRes: LineString,
  }),
  /**
   * Target 1600 points
   */
  elevations: z.array(z.number()),
  distances: z.array(z.number()),
  metadata: GeoMetadata,
  samplingRates: z.object({
    highRes: z.number(),
    lowRes: z.number(),
    elevations: z.number(),
    distance: z.number(),
  }),
});
export type GeoRoute = z.infer<typeof GeoRoute>;
