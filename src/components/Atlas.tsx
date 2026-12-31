import bounds from "../data/bounds.json";
import outline from "../data/nepal.json";
import { useState, useEffect, useRef } from "react";
import { Action, base, useViewed } from "./common";
import { url, altitude, type Trek, treks } from "../data/treks";
// Match the Web Mercator projection of the national relief raster.
const [west, south, east, north] = bounds.nepal;
const mercator = (latitude: number) =>
  Math.asinh(Math.tan((latitude * Math.PI) / 180));
const x = (longitude: number) => (100 * (longitude - west)) / (east - west);
const y = (latitude: number) =>
  (58 * (mercator(north) - mercator(latitude))) /
  (mercator(north) - mercator(south));

export function Atlas({ list }: { list: Trek[] }) {
  const [id, pick] = useState(list[0].id);
  const current = list.find((t) => t.id === id) || list[0];
  const el = useRef<HTMLDivElement>(null);
  const [fallback, set] = useState(false);
  const viewed = useViewed(el);
  const key = list.map((t) => t.id).join();
  useEffect(() => {
    if (!viewed) return;
    let disposed = false;
    let cleanup: () => void;
    import("./offlineMap")
      .then(({ makeMap }) => {
        if (!disposed && el.current)
          cleanup = makeMap(el.current, list, pick, () => set(true));
      })
      .catch(() => set(true));
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [key, viewed]);
  return (
    <div className="split">
      {fallback ? (
        <div className="atlas fallback">
          <svg viewBox="0 0 100 58">
            <image
              href={base + "terrain/nepal.webp"}
              width="100"
              height="58"
              preserveAspectRatio="none"
            />
            <polygon
              fill="#183e3422"
              stroke="#fffbe1"
              strokeWidth=".24"
              points={outline.geometry.coordinates[0]
                .map(([lon, lat]) => [x(lon), y(lat)])
                .join(" ")}
            />
            {list.map((t) => (
              <circle
                stroke="#112f27"
                strokeWidth=".24"
                key={t.id}
                cx={x(t.center[0])}
                cy={y(t.center[1])}
                r={current === t ? 1.7 : 1}
                fill={current === t ? "#ff8040" : "white"}
              />
            ))}
          </svg>
        </div>
      ) : (
        <div className="atlas" ref={el} key="map" />
      )}
      <div>
        <div className="row mb-6">
          {list.map((t) => (
            <button
              key={t.id}
              className="option"
              aria-pressed={current === t}
              onClick={() => pick(t.id)}
            >
              {treks.indexOf(t) + 1}. {t.name}
            </button>
          ))}
        </div>
        <h3>{current.name}</h3>
        <p>
          {current.peak} · {altitude(current.summit)}
        </p>
        <p>{current.intro}</p>
        <Action to={url(current)}>Explore Trek</Action>
        <p className="note">
          NASA SRTM ·{" "}
          <span>
            Approximate regional markers. Natural Earth outline. For trip
            planning only.
          </span>
        </p>
      </div>
    </div>
  );
}
