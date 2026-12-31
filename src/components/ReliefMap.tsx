import { useRef, useState, useEffect, type RefObject } from "react";
import { places, sheet, summits } from "../data/relief";
import { altitude, type Trek } from "../data/treks";
import { base } from "./common";
import { Mountain, Navigation2 } from "lucide-react";

export interface View {
  t: Trek;
  index: number;
  select: (day: number) => void;
  zoom: number;
  reset: number;
}
export function locations(t: Trek) {
  const { project } = sheet(t);
  return [
    ...t.stages.slice(0, -1).map(([name]) => project(places[name])),
    project(summits[t.id]),
  ];
}

// Both renderers use the same overlay. On return journeys, only show the
// active visit or the first visit to each place. All days remain in the profile.
export function Pins({
  view: { t, index, select },
  layer,
  positions,
}: {
  view: View;
  layer?: RefObject<HTMLDivElement | null>;
  positions?: number[][];
}) {
  const stops = t.stages.slice(0, -1);
  const style = (i: number) =>
    positions
      ? { left: positions[i][0] + "%", top: positions[i][1] + "%" }
      : {};
  const path = positions
    ?.slice(0, -1)
    .map((p) => p.join(","))
    .join(" ");
  return (
    <div className="mapPins" ref={layer}>
      <svg preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden>
        <polyline points={path} vectorEffect="non-scaling-stroke" />
        <polyline points={path} vectorEffect="non-scaling-stroke" />
      </svg>
      {stops.map(([name], i) => {
        const active = i === index;
        const duplicate =
          !active &&
          (t.stages[index][0] === name ||
            stops.findIndex(([n]) => n === name) !== i);
        return (
          <button
            key={i}
            hidden={duplicate}
            className="dot"
            aria-pressed={active}
            style={style(i)}
            onClick={() => select(i)}
            aria-label={"Day " + (i + 1) + " · " + name}
            title={name}
          >
            {i + 1}
          </button>
        );
      })}
      <span className="peakPin" style={style(stops.length)}>
        <Mountain size={14} />
        {t.peak} · {altitude(t.summit)}
      </span>
      <span className="compass" aria-hidden>
        <Navigation2 size={19} />N
      </span>
    </div>
  );
}

export function Diagram(view: View & { visible: boolean; expanded: boolean }) {
  const { t, index, zoom, reset } = view;
  const { id, width, depth } = sheet(t);
  const el = useRef<HTMLDivElement>(null);
  const [aspect, resize] = useState(1);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      if (w && h) resize(w / h);
    });
    observer.observe(el.current!);
    return () => observer.disconnect();
  }, []);
  const points = locations(t);
  const [offset, pan] = useState({ x: 0, y: 0, index, reset });
  const focus =
    index === t.stages.length - 1 ||
    (index === 0 && zoom === 0 && aspect < 1.35)
      ? [0.5, 0.5]
      : points[index];
  const scale = 1.28 ** zoom;
  const w = 100 * Math.max(1, width / depth / aspect) * scale;
  const h = 100 * Math.max(1, (depth / width) * aspect) * scale;
  const constrain = (v: number, s: number) => Math.min(0, Math.max(100 - s, v));
  const moved = offset.index === index && offset.reset === reset;
  const left = constrain(50 - w * focus[0] + (moved ? offset.x : 0), w);
  const top = constrain(50 - h * focus[1] + (moved ? offset.y : 0), h);
  const drag = useRef<number[] | null>(null);
  return (
    <div
      className="diagram"
      ref={el}
      onPointerDown={(e) => {
        if ((e.target as Element).closest("button")) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = [e.clientX, e.clientY, left, top];
      }}
      onPointerMove={(e) => {
        if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId))
          return;
        const [x, y, l, u] = drag.current;
        pan({
          x:
            constrain(
              l + ((e.clientX - x) * 100) / e.currentTarget.clientWidth,
              w,
            ) -
            50 +
            w * focus[0],
          y:
            constrain(
              u + ((e.clientY - y) * 100) / e.currentTarget.clientHeight,
              h,
            ) -
            50 +
            h * focus[1],
          index,
          reset,
        });
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
    >
      {view.visible && (
        <img
          className="reliefTexture"
          alt=""
          draggable="false"
          loading="lazy"
          src={
            base +
            "terrain/" +
            (zoom || view.expanded ? "" : "compact/") +
            id +
            ".webp"
          }
          style={{
            left: left + "%",
            top: top + "%",
            width: w + "%",
            height: h + "%",
          }}
        />
      )}
      <Pins
        view={view}
        positions={points.map(([x, y]) => [left + x * w, top + y * h])}
      />
    </div>
  );
}
