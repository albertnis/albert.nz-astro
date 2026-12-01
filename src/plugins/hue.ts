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
