import type { BBox } from "geojson";
import { MAPBOX_BBOX_PADDING } from "../consts";

/** @returns 2d bounding box with padding incorporated */
export function padBounds(bbox: BBox): [number, number, number, number] {
  if (bbox.length === 4) {
    const [lonMin, latMin, lonMax, latMax] = bbox;
    return [
      lonMin - MAPBOX_BBOX_PADDING,
      latMin - MAPBOX_BBOX_PADDING,
      lonMax + MAPBOX_BBOX_PADDING,
      latMax + MAPBOX_BBOX_PADDING,
    ];
  }

  if (bbox.length === 6) {
    const [lonMin, latMin, _, lonMax, latMax, __] = bbox;
    return [
      lonMin - MAPBOX_BBOX_PADDING,
      latMin - MAPBOX_BBOX_PADDING,
      lonMax + MAPBOX_BBOX_PADDING,
      latMax + MAPBOX_BBOX_PADDING,
    ];
  }

  throw new Error("Could not pad BBox");
}
