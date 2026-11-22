import type { BBox } from "geojson";
import { MAPBOX_BBOX_PADDING } from "../consts";

export function padBounds(bbox: BBox) {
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
    const [lonMin, latMin, minElev, lonMax, latMax, maxElev] = bbox;
    return [
      lonMin - MAPBOX_BBOX_PADDING,
      latMin - MAPBOX_BBOX_PADDING,
      minElev,
      lonMax + MAPBOX_BBOX_PADDING,
      latMax + MAPBOX_BBOX_PADDING,
      maxElev,
    ];
  }

  throw new Error("Could not pad BBox");
}
