// @ts-check

import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders, sharpImageService } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { satteriMathMl } from "./src/plugins/satteriMathMl";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs/promises";

const configDir = path.dirname(fileURLToPath(import.meta.url));

/**
 * Syncs generated or cached files from `public/mapbox` into the final
 * build output directory after Astro finishes prerendering routes.
 *
 * @returns {import("astro").AstroIntegration}
 */
function syncMapboxPublicDir() {
  return {
    name: "sync-mapbox-public-dir",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const srcMapbox = path.join(configDir, "public", "mapbox");
        const outMapbox = path.resolve(fileURLToPath(dir), "mapbox");

        try {
          await fs.access(srcMapbox);
        } catch {
          return;
        }

        await fs.cp(srcMapbox, outMapbox, { recursive: true, force: true });
        logger.info("Synced public/mapbox to build output.");
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site: "https://albert.nz",
  integrations: [mdx(), sitemap(), syncMapboxPublicDir()],
  fonts: [
    {
      name: "Switzer",
      cssVariable: "--font-switzer",
      provider: fontProviders.fontshare(),
      weights: ["400", "800"],
      styles: ["normal"],
      subsets: ["latin"],
    },
  ],
  image: {
    layout: "constrained",
  },
  markdown: {
    processor: satteri({
      features: {
        math: true,
      },
      mdastPlugins: [satteriMathMl],
    }),
  },
});
