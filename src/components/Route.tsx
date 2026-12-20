import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Pause,
  Play,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { treks, altitude, height, url, type Trek } from "../data/treks";
import outline from "../data/nepal.json";
import { Action, Label } from "./common";
const Terrain = lazy(() => import("./Terrain"));
class Fallback extends Component<{ children: ReactNode; alt: ReactNode }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? this.props.alt : this.props.children;
  }
}
export const point = (i: number, n: number) => [
  9 + (82 * i) / (n - 1),
  50 + 17 * Math.sin((i / (n - 1)) * 10),
];
const xy = ([lon, lat]: number[]) => [(lon - 79.6) * 11, (31 - lat) * 19];
function Diagram({
  t,
  index,
  select,
}: {
  t?: Trek;
  index: number;
  select: (i: number) => void;
}) {
  const labels = t ? t.stages.map((d) => d[0]) : treks.map((t) => t.region);
  const dots = labels.map((_, i) => {
    if (t) {
      const [x, y] = point(i, labels.length);
      return [x, y + (i % 2 ? 5 : -5)];
    }
    const [x, y] = xy(treks[i].center);
    const [dx, dy] = [
      [4, 4],
      [-2, 4],
      [3, -4],
      [0, 7],
      [-3, -3],
      [-4, -4],
    ][i];
    return [x + dx, y + dy];
  });
  return (
    <div className="diagram">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {t ? (
          <polyline
            points={dots.join(" ")}
            fill="none"
            stroke="#ffd2a7"
            strokeWidth=".55"
            strokeDasharray="1 1"
          />
        ) : (
          <polygon
            points={outline.geometry.coordinates[0].map(xy).join(" ")}
            fill="#56786b"
            stroke="#b7d5e5"
            strokeWidth=".35"
          />
        )}
      </svg>
      {dots.map(([x, y], i) => (
        <button
          className="dot"
          key={i}
          aria-label={labels[i] + " " + (i + 1)}
          aria-pressed={i === index}
          style={{ left: x + "%", top: y + "%" }}
          onClick={() => select(i)}
        >
          {i + 1}
        </button>
      ))}
      <small>{t ? "Schematic stages" : "Nepal · Natural Earth"}</small>
    </div>
  );
}
export function Scene({
  t,
  index,
  select,
}: {
  t?: Trek;
  index: number;
  select: (i: number) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const [ready, set] = useState(false),
    [enabled, enable] = useState(false),
    [reset, setReset] = useState(0),
    [visible, show] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      show(entry.isIntersecting),
    );
    observer.observe(el.current!);
    const gl = document.createElement("canvas").getContext("webgl2");
    if (gl) {
      set(true);
      enable(
        innerWidth >= 800 &&
          navigator.hardwareConcurrency >= 4 &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    return () => observer.disconnect();
  }, []);
  const diagram = <Diagram {...{ t, index, select }} />;
  return (
    <div>
      <div ref={el} className="scene">
        {enabled && visible ? (
          <Fallback alt={diagram}>
            <Suspense fallback={diagram}>
              <Terrain {...{ t, index, select, reset }} />
            </Suspense>
          </Fallback>
        ) : (
          diagram
        )}
        {enabled && (
          <span className="marker absolute left-3 bottom-3 z-4 pointer-events-none">
            {t
              ? t.stages[index][0] + " · " + altitude(t.stages[index][1])
              : treks[index].name}
          </span>
        )}
        <div className="sceneTools">
          {ready && (
            <button onClick={() => enable(!enabled)}>
              {enabled ? "2D map" : "3D terrain"}
            </button>
          )}
          {enabled && (
            <button
              aria-label="Reset view"
              onClick={() => setReset((r) => r + 1)}
            >
              <RotateCcw size={18} />
            </button>
          )}
        </div>
      </div>
      <p className="note">
        {enabled ? "Drag to orbit · Pinch or scroll to zoom. " : ""}Illustrative
        terrain and markers. Approximate heights. Never use for navigation.
      </p>
    </div>
  );
}
export function Explorer() {
  const [index, select] = useState(0);
  const current = treks[index];
  return (
    <div className="split">
      <Scene {...{ index, select }} />
      <div>
        <Label>Explore Nepal</Label>
        <h2>Himalayan Explorer</h2>
        <div className="row my-7">
          {treks.map((t, i) => (
            <button
              className="option"
              key={t.id}
              aria-pressed={i === index}
              onClick={() => select(i)}
            >
              {i + 1}. {t.name}
            </button>
          ))}
        </div>
        <h3>
          {current.peak} · {altitude(current.summit)}
        </h3>
        <p>{current.intro}</p>
        <Action to={url(current)}>Explore Trek</Action>
      </div>
    </div>
  );
}
export function Route({ t }: { t: Trek }) {
  const [index, setIndex] = useState(0),
    [playing, play] = useState(false);
  const days = t.stages,
    n = days.length;
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (index === n - 1) play(false);
      else setIndex(index + 1);
    }, 3250);
    return () => clearTimeout(timer);
  }, [playing, index, n]);
  function select(day: number) {
    play(false);
    setIndex(day);
  }
  const [place, m, note] = days[index];
  return (
    <div className="split route">
      <div>
        <Scene {...{ t, index, select }} />
        <div className="row justify-between">
          <button
            className="pill"
            onClick={() => {
              if (index === n - 1) setIndex(0);
              play(!playing);
            }}
          >
            {playing ? <Pause size={17} /> : <Play size={17} />}
            {playing ? "Pause" : "Play route"}
          </button>
          <div className="row">
            <button
              className="circle"
              aria-label="Previous day"
              disabled={!index}
              onClick={() => select(index - 1)}
            >
              <ChevronLeft />
            </button>
            {index + 1} / {n}
            <button
              className="circle"
              aria-label="Next day"
              disabled={index === n - 1}
              onClick={() => select(index + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="profile">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <polygon
              fill="#98b5aa"
              points={
                "0,100 " +
                days
                  .map((d, i) => [
                    ((i + 0.5) * 100) / n,
                    95 - (d[1] / height(t)) * 86,
                  ])
                  .join(" ") +
                " 100,100"
              }
            />
          </svg>
          {days.map(([name, h], i) => (
            <button
              key={i}
              aria-label={"Day " + (i + 1) + " " + name + " " + h + " m"}
              title={name + " · " + h + " m"}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <small>
          Day by day · Approximate waypoint elevations, not sleeping heights
        </small>
      </div>
      <div>
        <Label>Sample itinerary</Label>
        <div aria-live="polite">
          <h3>
            Day {index + 1} · {place}
          </h3>
          <p>
            <strong>{altitude(m)}</strong> — {note}
          </p>
        </div>
        <div
          className="days"
          ref={(node) => {
            const active = node?.querySelector<HTMLElement>(
              "[aria-pressed=true]",
            );
            if (node && active)
              node.scrollTop = active.offsetTop - node.clientHeight / 2;
          }}
        >
          {days.map(([name, h], i) => (
            <button
              key={i}
              aria-pressed={i === index}
              onClick={() => select(i)}
            >
              {i + 1}. {name}
              <span>{altitude(h)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
