import { formatHex, toGamut } from "culori";
import { z } from "astro/zod";

export function randomHueFromSlug(slug: string) {
  const num = stringToSeededRandom(slug);
  return Math.floor(360 * num);
}

function stringToSeededRandom(input: string) {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = hash * 31 + input.charCodeAt(i);
  }
  return (Math.abs(hash) % 10000) / 10000;
}

export const HexTheme = z.object({
  light: z.string(),
  dark: z.string(),
});
type HexTheme = z.infer<typeof HexTheme>;

export function hueToRgbTheme(hue: number): HexTheme {
  const accent3 = `oklch(48% 0.22 ${hue}deg)`;
  const accent7 = `oklch(81% 0.11 ${hue}deg)`;

  function oklchToHex(oklchString: string) {
    const mapped = toGamut("rgb", "oklch")(oklchString);
    if (!mapped) {
      throw new Error(`Invalid color: ${oklchString}`);
    }

    return formatHex(mapped);
  }

  return {
    dark: oklchToHex(accent7),
    light: oklchToHex(accent3),
  };
}
