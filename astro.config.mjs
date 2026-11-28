// @ts-check

import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders, sharpImageService } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { satteriMathMl } from "./src/plugins/satteriMathMl";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

export const workspaceRoot = dirname(fileURLToPath(new URL(import.meta.url)));

// https://astro.build/config
export default defineConfig({
  site: "https://albert.nz",
  integrations: [mdx(), sitemap()],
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
