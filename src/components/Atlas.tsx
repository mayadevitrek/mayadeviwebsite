import outline from "../data/nepal.json";
import { useState, useEffect, useRef } from "react";
import { Action } from "./common";
import { url, altitude, type Trek, treks } from "../data/treks";
export function Atlas({ list }: { list: Trek[] }) {
  const [id, pick] = useState(list[0].id);
  const current = list.find((t) => t.id === id) || list[0];
  const el = useRef<HTMLDivElement>(null);
  const [fallback, set] = useState(false);
  const key = list.map((t) => t.id).join();
  useEffect(() => {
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
  }, [key]);
  return (
    <div className="split">
      {fallback ? (
        <div className="atlas fallback">
          <svg viewBox="0 0 100 65">
            <polygon
              fill="#456558"
              points={outline.geometry.coordinates[0]
                .map(([x, y]) => [(x - 79.6) * 11, (31 - y) * 13])
                .join(" ")}
            />
            {list.map((t) => (
              <circle
                key={t.id}
                cx={(t.center[0] - 79.6) * 11}
                cy={(31 - t.center[1]) * 13}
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
          Approximate regional markers. Natural Earth outline. For trip planning
          only.
        </p>
      </div>
    </div>
  );
}
