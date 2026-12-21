import type { Trek } from "./treks";

// The horizontal axis represents days, not distance. Each line is an
// illustration, with room for a separate marker on acclimatization days.
const bends: Record<string, number[]> = {
  everest: [66, 49, 39, 53, 41, 31, 39, 24, 45, 60, 52, 68],
  annapurna: [42, 61, 70, 50, 41, 26, 35, 56, 69, 53],
  manaslu: [70, 60, 42, 32, 42, 55, 46, 29, 21, 34, 46, 61, 52, 68],
  langtang: [65, 43, 52, 32, 25, 46, 68, 60, 41],
  mustang: [41, 58, 47, 29, 43, 36, 24, 43, 55, 70, 56, 65],
  gokyo: [66, 49, 39, 25, 40, 55, 46, 31, 21, 43, 61, 52, 68],
};
export const subdivisions = 16;
export function station(t: Trek, day: number) {
  const end = t.stages.length - 1;
  const index = Math.max(0, Math.min(end, day));
  const i = Math.min(end - 1, Math.floor(index));
  const u = index - i;
  const mix = u * u * (3 - 2 * u);
  const line = bends[t.id];
  return {
    x: 9 + (82 * index) / end,
    z: line[i] + (line[i + 1] - line[i]) * mix,
    meters: t.stages[i][1] + (t.stages[i + 1][1] - t.stages[i][1]) * mix,
  };
}
export function trace(t: Trek) {
  return Array.from(
    { length: 1 + subdivisions * (t.stages.length - 1) },
    (_, i) => station(t, i / subdivisions),
  );
}
export function profilePoints(t: Trek, ceiling: number) {
  return t.stages.map(([, m], i) => [
    ((i + 0.5) * 100) / t.stages.length,
    92 - (82 * m) / ceiling,
  ]);
}
