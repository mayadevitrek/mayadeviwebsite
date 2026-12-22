import type { Trek } from "./treks";
import bounds from "./bounds.json" with { type: "json" };

// WGS84 longitude, latitude. Representative village / camp locations,
// not recorded GPS tracks. Return transfers are outside the mountain sheets.
export const places: Record<string, [number, number]> = {
  Phakding: [86.714, 27.741],
  "Namche Bazaar": [86.713, 27.806],
  Tengboche: [86.764, 27.836],
  Dingboche: [86.831, 27.893],
  Lobuche: [86.81, 27.949],
  "Everest Base Camp": [86.852, 28.002],
  Pheriche: [86.82, 27.895],
  Lukla: [86.731, 27.688],
  Ghandruk: [83.807, 28.376],
  Chhomrong: [83.819, 28.416],
  Bamboo: [83.848, 28.447],
  Himalaya: [83.871, 28.464],
  Deurali: [83.893, 28.485],
  "Machapuchare Base Camp": [83.912, 28.517],
  "Annapurna Base Camp": [83.878, 28.53],
  "Jhinu Danda": [83.822, 28.403],
  "Machha Khola": [84.875, 28.233],
  Jagat: [84.896, 28.352],
  Deng: [84.873, 28.472],
  Namrung: [84.766, 28.545],
  Lho: [84.691, 28.575],
  Samagaun: [84.642, 28.586],
  Samdo: [84.629, 28.655],
  Dharamsala: [84.582, 28.657],
  "Larkya La": [84.524, 28.66],
  Tilije: [84.388, 28.55],
  Dharapani: [84.355, 28.525],
  Syabrubesi: [85.347, 28.162],
  "Lama Hotel": [85.43, 28.161],
  Ghodatabela: [85.464, 28.202],
  Langtang: [85.523, 28.215],
  "Kyanjin Gompa": [85.569, 28.211],
  Kagbeni: [83.784, 28.837],
  Chele: [83.831, 28.944],
  Syangboche: [83.877, 29.041],
  Ghami: [83.875, 29.065],
  Tsarang: [83.967, 29.102],
  "Lo La": [83.951, 29.156],
  "Lo Manthang": [83.956, 29.184],
  Jomsom: [83.73, 28.782],
  "Phortse Thanga": [86.741, 27.856],
  Dole: [86.731, 27.87],
  Machhermo: [86.714, 27.905],
  Gokyo: [86.694, 27.954],
  Kathmandu: [85.324, 27.717],
  Pokhara: [83.959, 28.21],
};
export const summits: Record<string, [number, number]> = {
  everest: [86.925, 27.988],
  annapurna: [83.82, 28.596],
  manaslu: [84.556, 28.552],
  langtang: [85.517, 28.256],
  mustang: [83.747, 28.689],
  gokyo: [86.661, 28.094],
};
export function sheet(t: Trek) {
  const id = (t.id === "gokyo" ? "everest" : t.id) as keyof typeof bounds;
  const [west, south, east, north] = bounds[id];
  const width =
    (east - west) * 111320 * Math.cos(((north + south) * Math.PI) / 360);
  const depth = (north - south) * 111320;
  const project = ([lon, lat]: number[]) => [
    (lon - west) / (east - west),
    (north - lat) / (north - south),
  ];
  return {
    id,
    width,
    depth,
    project,
    cols: 385,
    rows: 385,
  };
}
export function profilePoints(t: Trek, ceiling: number) {
  return t.stages.map(([, m], i) => [
    ((i + 0.5) * 100) / t.stages.length,
    92 - (82 * m) / ceiling,
  ]);
}
