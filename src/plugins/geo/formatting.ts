export function formatDistance(distanceMetres: number) {
  const distanceKilometres = distanceMetres / 1000;
  return { value: distanceKilometres.toFixed(1), unit: "km" };
}

export function formatDuration(durationMilliseconds: number) {}
