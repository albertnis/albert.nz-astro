import type { ImageMetadata } from "astro";
import type { GeoRoute } from "./geo/types";
import path from "node:path";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import { workspaceRoot } from "../../astro.config.mjs";

const CACHE_DIR = path.resolve(workspaceRoot, "src/.cache/mapbox");

export async function fetchMapboxImage(
  geoRoute: GeoRoute,
): Promise<ImageMetadata> {
  await fs.mkdir(CACHE_DIR, { recursive: true });

  const width = 1280;
  const height = 1280;
  const url = `https://api.mapbox.com/styles/v1/albertnis/ckqu3o4rn6np917qz18x1whbz/static/geojson(${JSON.stringify(geoRoute.pathData.lowRes)})/[${geoRoute.pathData.lowRes.bbox.join(",")}]/${width}x${height}@2x.webp?access_token=${import.meta.env.PUBLIC_MAPBOX_ACCESS_TOKEN}`;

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
      throw new Error(`Mapbox fetch failed (${res.status}) for ${url}`);
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(filePath, buffer);
  }

  // Importing from src/ hands the file to Astro's local asset pipeline
  const mod = await import(/* @vite-ignore */ `${filePath}`);

  // console.log("===mod===", mod.default);

  return mod.default as ImageMetadata;
}
