import type { ImageMetadata } from "astro";
import type { GeoRoute } from "./geo/types";
import path from "node:path";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import { workspaceRoot } from "../consts";
import type { Feature } from "geojson";
import { MAPBOX_STYLE_ID_DARK, MAPBOX_STYLE_ID_LIGHT } from "../consts";
import { padBounds } from "./map";
import type { CollectionEntry } from "astro:content";

const CACHE_DIR = path.resolve(workspaceRoot, "src/.cache/mapbox");

interface LightDarkImage {
  light: ImageMetadata;
  dark: ImageMetadata;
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

export async function fetchMapboxImageForScheme(
  geoRoute: CollectionEntry<"geoRoutes">,
  schema: "light" | "dark",
): Promise<ImageMetadata> {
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
  const width = height * 1.5;
  const bbox = padBounds(geoRoute.data.pathData.lowRes.bbox);
  const url = `https://api.mapbox.com/styles/v1/${styleId}/static/geojson(${encodeURIComponent(JSON.stringify(geoJson))})/[${bbox.join(",")}]/${width}x${height}@2x.webp?access_token=${import.meta.env.PUBLIC_MAPBOX_ACCESS_TOKEN}`;

  const hash = crypto
    .createHash("sha256")
    .update(url)
    .digest("hex")
    .slice(0, 16);
  const filePath = path.join(CACHE_DIR, `${hash}.webp`);

  try {
    await fs.access(filePath);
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
    await fs.writeFile(filePath, buffer);
  }

  // Importing from src/ hands the file to Astro's local asset pipeline
  const mod = await import(/* @vite-ignore */ `${filePath}`);

  return mod.default as ImageMetadata;
}
