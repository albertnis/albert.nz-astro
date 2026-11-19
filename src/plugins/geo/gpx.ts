import { DOMParser } from "@xmldom/xmldom";
import type { GeoRoute } from "./types";
import fs from "fs/promises";
import { haversineDistanceMetres } from "./haversineDistanceMetres";
import crypto from "node:crypto";
import path from "node:path";
import { workspaceRoot } from "../../../astro.config.mjs";

const BREAK_THRESHOLD_MS = 4 * 60 * 60 * 1000;
const DISTANCE_CORRECTION_MULTIPLIER = 0.9;
const VERT_GAIN_THRESHOLD = 2;

export async function gpxPathToOutput(fileUrl: URL) {
  const content = await fs.readFile(fileUrl);
  return await gpxToOutputCached(content);
}

function gpxToOutput(gpxData: Buffer): GeoRoute {
  const xdoc = new DOMParser().parseFromString(
    gpxData.toString("utf8"),
    "text/xml",
  );

  const gpxEl = xdoc.getElementsByTagName("gpx").item(0);
  if (gpxEl == null) {
    throw new Error("No `gpx` element");
  }

  const trksegEl = gpxEl
    .getElementsByTagName("trk")
    .item(0)
    ?.getElementsByTagName("trkseg")
    .item(0);
  if (trksegEl == null) {
    throw new Error("No `trkseg` element");
  }

  let startTime: Date | null = null;
  let endTime: Date | null = null;
  let lastTimeForBreakCheck: Date | null = null;
  let lastPointForDistance: [number, number] | null = null;
  let currentBaselineForElevationGain: number | null = null;
  const highRes: [number, number][] = [];
  const midRes: [number, number][] = [];
  const lowRes: [number, number][] = [];
  const elevations: number[] = [];
  const cumulativeDistances: number[] = [0];
  let distanceMetres = 0;
  let elevationGainMetres = 0;
  const breakIndices: number[] = [];

  // bbox
  let bbox: [number, number, number, number] | undefined = undefined;

  const points = trksegEl.getElementsByTagName("trkpt");
  const pointCount = points.length;
  const highRate = 4;
  const midRate = 8;
  const lowRate = Math.ceil(pointCount / 200);
  /** Sampling rate for elevation array */
  const eleRate = Math.ceil(pointCount / 1000);
  /** Sampling rate for computing vert gain */
  const vertGainRate = 3;
  /** Sample rate for computing distance */
  const distanceRate = Math.floor(pointCount / pointCount ** 0.7);

  for (let i = 0; i < pointCount; i++) {
    const el = points[i];
    const lat = parseFloatNull(el.getAttribute("lat"));
    const lon = parseFloatNull(el.getAttribute("lon"));
    const ele = parseFloatNull(
      el.getElementsByTagName("ele").item(0)?.textContent,
    );

    // Load start time
    if (startTime == null) {
      const time = el.getElementsByTagName("time").item(0)?.textContent;
      if (time != null) {
        startTime = new Date(time);
      }
    }

    if (lat == null || lon == null) {
      continue;
    }

    // Update point arrays
    if (i % highRate === 0) {
      highRes.push([lon, lat]);

      // Update bbox
      if (bbox == null) {
        bbox = [lon, lat, lon, lat];
      } else {
        if (lon < bbox[0]) {
          bbox[0] = lon;
        }
        if (lat < bbox[1]) {
          bbox[1] = lat;
        }
        if (lon > bbox[2]) {
          bbox[2] = lon;
        }
        if (lat > bbox[3]) {
          bbox[3] = lat;
        }
      }
    }
    if (i % midRate === 0) {
      midRes.push([lon, lat]);
    }
    if (i % lowRate === 0) {
      lowRes.push([lon, lat]);
    }

    // Update distance
    if (i % distanceRate === 0) {
      if (lastPointForDistance != null) {
        distanceMetres +=
          haversineDistanceMetres([lon, lat], lastPointForDistance) *
          DISTANCE_CORRECTION_MULTIPLIER;
        cumulativeDistances.push(distanceMetres);
      }
      lastPointForDistance = [lon, lat];
    }

    // Update break array
    if (i % 30 === 0) {
      const time = el.getElementsByTagName("time").item(0)?.textContent;
      if (time != null) {
        const parsedTime = new Date(time);

        if (
          lastTimeForBreakCheck != null &&
          parsedTime.getTime() - lastTimeForBreakCheck.getTime() >
            BREAK_THRESHOLD_MS
        ) {
          breakIndices.push(Math.floor(i / highRate));
        }

        lastTimeForBreakCheck = parsedTime;
      }
    }

    if (i === pointCount - 1) {
      // Last element
      const time = el.getElementsByTagName("time").item(0)?.textContent;
      if (time != null) {
        endTime = new Date(time);
      }
    }

    if (ele == null) {
      continue;
    }

    // Update elevation array
    if (i % eleRate === 0) {
      elevations.push(ele);
    }

    // Update vert gain
    if (i % vertGainRate === 0) {
      if (currentBaselineForElevationGain != null) {
        const climb = ele - currentBaselineForElevationGain;
        if (climb >= VERT_GAIN_THRESHOLD) {
          // We have gone up an appreciable amount
          elevationGainMetres += climb;
          currentBaselineForElevationGain = ele;
        } else if (climb <= -VERT_GAIN_THRESHOLD) {
          // We have gone down an appreciable amount
          currentBaselineForElevationGain = ele;
        }
      } else {
        currentBaselineForElevationGain = ele;
      }
    }
  }

  if (endTime == null || startTime == null) {
    throw new Error();
  }
  if (bbox == null) {
    throw new Error();
  }
  const duration = endTime.getTime() - startTime.getTime();

  return {
    elevationData: {
      elevations,
      elevationGainMetres,
    },
    metadata: {
      breakIndices,
      distanceMetres,
      duration,
      startTime,
    },
    pathData: {
      highRes: {
        type: "LineString",
        coordinates: highRes,
        bbox,
      },
      midRes: {
        type: "LineString",
        coordinates: midRes,
        bbox,
      },
      lowRes: {
        type: "LineString",
        coordinates: lowRes,
        bbox,
      },
    },
  };
}

function parseFloatNull(input: string | null | undefined): number | null {
  if (input == null) {
    return null;
  }

  const parsed = parseFloat(input);
  if (Number.isNaN(parsed)) {
    return null;
  }

  return parsed;
}

const CACHE_DIR = path.resolve(workspaceRoot, "src/.cache/geo");

export async function gpxToOutputCached(x: Buffer): Promise<GeoRoute> {
  await fs.mkdir(CACHE_DIR, { recursive: true });

  const hash = crypto.hash("sha256", x, "hex").slice(0, 16);
  const filePath = path.join(CACHE_DIR, `${hash}.json`);

  try {
    const buf = await fs.readFile(filePath);
    return JSON.parse(buf.toString("utf8")) as GeoRoute;
  } catch {
    const geoRoute = gpxToOutput(x);
    await fs.writeFile(filePath, JSON.stringify(geoRoute));
    return geoRoute;
  }
}
