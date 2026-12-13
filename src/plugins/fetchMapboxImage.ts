import path from "node:path";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import { MAPBOX_ASPECT_RATIO } from "../consts";
import type { Feature } from "geojson";
import { MAPBOX_STYLE_ID_DARK, MAPBOX_STYLE_ID_LIGHT } from "../consts";
import { padBounds } from "./map";
import type { CollectionEntry } from "astro:content";
import { fileURLToPath } from "node:url";
import { publicDir } from "astro:config/server";
import { workspaceRoot } from "../workspaceRoot";

const CACHE_DIR = path.resolve(workspaceRoot, "src/.cache/mapbox");

interface LightDarkImage {
  light: string;
  dark: string;
}

export async function fetchMapboxImage(
  geoRoute: CollectionEntry<"geoRoutes">,
): Promise<LightDarkImage> {
  const [light, dark] = await Promise.all([
    fetchMapboxImageForScheme(geoRoute, "light"),
    fetchMapboxImageForScheme(geoRoute, "dark"),
  ]);

  return { light, dark };
}

const MAPBOX_IMAGE_DIR = "mapbox";

export async function fetchMapboxImageForScheme(
  geoRoute: CollectionEntry<"geoRoutes">,
  schema: "light" | "dark",
): Promise<string> {
  const publicPath = `${MAPBOX_IMAGE_DIR}/${geoRoute.id}-${schema}.webp`;
  const publicRoot = fileURLToPath(publicDir);
  const destFile = path.resolve(publicRoot, publicPath);
  await fs.mkdir(path.dirname(destFile), { recursive: true });
  await fs.mkdir(CACHE_DIR, { recursive: true });

  const styleId =
    schema === "light" ? MAPBOX_STYLE_ID_LIGHT : MAPBOX_STYLE_ID_DARK;

  const lineColor =
    schema === "light" ? geoRoute.data.theme.light : geoRoute.data.theme.dark;

  const geoJson: Feature = {
    type: "Feature",
    properties: {
      "stroke-width": "4",
      stroke: lineColor,
    },
    geometry: {
      ...geoRoute.data.pathData.lowRes,
      coordinates: geoRoute.data.pathData.lowRes.coordinates.map(
        ([lon, lat]) => [
          Math.round(lon * 1e5) / 1e5,
          Math.round(lat * 1e5) / 1e5,
        ],
      ),
    },
  };

  const height = 550;
  const width = height * MAPBOX_ASPECT_RATIO;
  const bbox = padBounds(geoRoute.data.pathData.lowRes.bbox);
  const url = `https://api.mapbox.com/styles/v1/${styleId}/static/geojson(${encodeURIComponent(JSON.stringify(geoJson))})/[${bbox.join(",")}]/${width}x${height}@2x.webp?access_token=${import.meta.env.PUBLIC_MAPBOX_ACCESS_TOKEN}`;

  const hash = crypto
    .createHash("sha256")
    .update(url)
    .digest("hex")
    .slice(0, 16);
  const cachePath = path.join(CACHE_DIR, `${hash}.webp`);

  try {
    await fs.access(cachePath);
  } catch {
    const res = await fetch(url, {
      headers: {
        Referer: "http://localhost:4321/",
      },
    });

    if (!res.ok) {
      throw new Error(
        `Mapbox fetch failed (${res.status}) for ${url}: ${await res.text()}`,
      );
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(cachePath, buffer);
  }

  await fs.rm(destFile, { force: true });
  await fs.link(cachePath, destFile);

  // Importing from src/ hands the file to Astro's local asset pipeline
  return `/${publicPath}`;
}
