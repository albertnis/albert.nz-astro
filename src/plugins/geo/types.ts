import type { LineString } from "geojson";

export interface GeoOptions {
  samplingRate: number;
}

export interface GeoRoute {
  elevationData: GeoElevationData;
  pathData: {
    /**
     * Highest res GeoJSON, for use on post page map.
     *
     * Downsampled from original by factor of 4
     */
    highRes: LineString;
    /**
     * Medium res GeoJSON, for use on aggregate map.
     *
     * Downsampled from original by factor of 8.
     */
    midRes: LineString;
    /**
     * Low res GeoJSON, for use in preview or map image URL.
     *
     * Target 200 points so that it fits in 8,192 URL character limit.
     */
    lowRes: Required<LineString>;
  };
  metadata: GeoMetadata;
}

export interface GeoElevationData {
  elevationGainMetres: number;
  /**
   * Target 1600 points
   */
  elevations: number[];
}

export interface GeoMetadata {
  /**
   * Indexes in high res data which correspond to breaks
   */
  breakIndices: number[];
  /** In milliseconds */
  duration: number | null;
  startTime: Date | null;
  distanceMetres: number;
}
