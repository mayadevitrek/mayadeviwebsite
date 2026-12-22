import { base } from "./common";
import bounds from "../data/bounds.json";
import { Map, Marker, NavigationControl, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import worker from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { treks } from "../data/treks";
setWorkerUrl(worker);
import outline from "../data/nepal.json";
import type { Trek } from "../data/treks";
export function makeMap(
  el: HTMLElement,
  list: Trek[],
  pick: (id: string) => void,
  error: () => void,
) {
  if (!document.createElement("canvas").getContext("webgl2")) {
    error();
    return () => {};
  }
  const [west, south, east, north] = bounds.nepal;
  const map = new Map({
    container: el,
    attributionControl: false,
    scrollZoom: false,
    bounds: [
      [79.9, 26.3],
      [88.3, 30.5],
    ],
    fitBoundsOptions: { padding: 18 },
    style: {
      version: 8,
      sources: {
        relief: {
          type: "image",
          url: base + "terrain/nepal.webp",
          coordinates: [
            [west, north],
            [east, north],
            [east, south],
            [west, south],
          ],
        },
        country: {
          type: "geojson",
          data: {
            type: "Feature",
            properties: outline.properties,
            geometry: {
              type: "Polygon",
              coordinates: outline.geometry.coordinates,
            },
          },
        },
      },
      layers: [
        {
          id: "back",
          type: "background",
          paint: { "background-color": "#22423f" },
        },
        { id: "relief", type: "raster", source: "relief" },
        {
          id: "nepal",
          type: "line",
          source: "country",
          paint: { "line-color": "#fff6de", "line-width": 1.6 },
        },
      ],
    },
  });
  map.on("error", error);
  map.addControl(new NavigationControl());
  for (const t of list) {
    const button = document.createElement("button");
    button.textContent = String(treks.indexOf(t) + 1);
    button.title = t.name;
    button.setAttribute("aria-label", t.name);
    button.className = "marker";
    button.onclick = () => {
      pick(t.id);
      map.easeTo({ center: t.center, zoom: 7 });
    };
    new Marker({
      element: button,
      anchor: (
        {
          everest: "top-right",
          gokyo: "bottom-left",
          mustang: "bottom-right",
          annapurna: "top-right",
          manaslu: "bottom-left",
          langtang: "top-left",
        } as Record<
          string,
          "bottom-left" | "bottom-right" | "top-left" | "top-right"
        >
      )[t.id],
    })
      .setLngLat(t.center)
      .addTo(map);
  }
  return () => map.remove();
}
