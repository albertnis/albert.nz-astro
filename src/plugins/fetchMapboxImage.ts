import type { ImageMetadata } from "astro";
import type { GeoRoute } from "./geo/types";
import path from "node:path";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import { workspaceRoot } from "../../astro.config.mjs";
import type { Feature } from "geojson";

const CACHE_DIR = path.resolve(workspaceRoot, "src/.cache/mapbox");
const MAPBOX_STYLE_ID_LIGHT = "ckqu3o4rn6np917qz18x1whbz";
const MAPBOX_STYLE_ID_DARK = "ckqu1h7gs6e7x17q093ii0ltr";

interface LightDarkImage {
  light: ImageMetadata;
  dark: ImageMetadata;
}

export async function fetchMapboxImage(
  geoRoute: GeoRoute,
): Promise<LightDarkImage> {
  const [light, dark] = await Promise.all([
    fetchMapboxImageForScheme(geoRoute, "light"),
    fetchMapboxImageForScheme(geoRoute, "dark"),
  ]);

  return { light, dark };
}

export async function fetchMapboxImageForScheme(
  geoRoute: GeoRoute,
  schema: "light" | "dark",
): Promise<ImageMetadata> {
  await fs.mkdir(CACHE_DIR, { recursive: true });

  const styleId =
    schema === "light" ? MAPBOX_STYLE_ID_LIGHT : MAPBOX_STYLE_ID_DARK;

  const geoJson: Feature = {
    type: "Feature",
    properties: {
      "stroke-width": "4",
      stroke: "#0ea5e9",
    },
    geometry: geoRoute.pathData.lowRes,
  };

  const width = 700;
  const height = 700;
  const url = `https://api.mapbox.com/styles/v1/albertnis/${styleId}/static/geojson(${encodeURIComponent(JSON.stringify(geoJson))})/[${geoRoute.pathData.lowRes.bbox.join(",")}]/${width}x${height}@2x.webp?access_token=${import.meta.env.PUBLIC_MAPBOX_ACCESS_TOKEN}`;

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
