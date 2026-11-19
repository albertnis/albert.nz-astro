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
  site: "https://example.com",
  integrations: [mdx(), sitemap()],
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Atkinson",
      cssVariable: "--font-atkinson",
      fallbacks: ["sans-serif"],
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/atkinson-regular.woff"],
            weight: 400,
            style: "normal",
            display: "swap",
          },
          {
            src: ["./src/assets/fonts/atkinson-bold.woff"],
            weight: 700,
            style: "normal",
            display: "swap",
          },
        ],
      },
    },
  ],
  image: {
    layout: "constrained",
    domains: ["api.mapbox.com"],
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
