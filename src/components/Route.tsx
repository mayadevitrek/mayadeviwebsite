import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Pause,
  Plus,
  Minus,
  Play,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { treks, altitude, height, url, type Trek } from "../data/treks";
import { station, trace, subdivisions, profilePoints } from "../data/relief";
import outline from "../data/nepal.json";
import { chapters } from "../data/chapters";
import { TrailStory } from "./TrailStory";
import { greeting, whatsAppUrl } from "../data/inquiry";
import { Action, Label, Picture } from "./common";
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
      const { x, z } = station(t, i);
      return [x, z];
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
  const contourId = useId();
  const line = t
    ? trace(t).map(({ x, z }) => [+x.toFixed(2), +z.toFixed(2)])
    : [];
  const contour = line
    .filter((_, i) => i % 4 === 0)
    .map(([x, y]) => [
      x,
      +((y - 46) * 0.75 + 46 + Math.sin(0.29 * x) * 2.2).toFixed(2),
    ]);
  return (
    <div className={t ? "diagram journeyLine" : "diagram"}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {t ? (
          <>
            <g fill="none" stroke="#cee6cc" strokeWidth=".18">
              <defs>
                <polyline
                  id={contourId}
                  points={[
                    [-1, contour[0][1] + 5],
                    ...contour,
                    [101, contour.at(-1)![1] - 7],
                  ].join(" ")}
                />
              </defs>
              {Array.from({ length: 34 }, (_, i) => (
                <use
                  key={i}
                  href={"#" + contourId}
                  opacity={i % 5 === 0 ? 0.36 : 0.13}
                  x={Math.sin(i * 0.33) * 0.93}
                  y={(i - 17) * 3.6}
                />
              ))}
            </g>
            <polyline
              points={line.join(" ")}
              fill="none"
              stroke="#f6e7be"
              strokeWidth="2"
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
            <polyline
              points={line.slice(0, index * subdivisions + 1).join(" ")}
              fill="none"
              stroke="#ff9553"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />
          </>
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
          className={i < index && t ? "dot passed" : "dot"}
          key={i}
          aria-label={labels[i] + " " + (i + 1)}
          aria-pressed={i === index}
          style={{ left: x + "%", top: y + "%" }}
          onClick={() => select(i)}
        >
          {i + 1}
        </button>
      ))}
      {!t && <small>Nepal · Natural Earth</small>}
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
    [zoom, zoomTo] = useState(0),
    [visible, show] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      show(entry.isIntersecting),
    );
    observer.observe(el.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible || ready) return;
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
  }, [visible, ready]);
  const diagram = <Diagram {...{ t, index, select }} />;
  return (
    <div>
      <div ref={el} className="scene">
        {enabled && visible ? (
          <Fallback alt={diagram}>
            <Suspense fallback={diagram}>
              <Terrain {...{ t, index, select, reset, zoom }} />
            </Suspense>
          </Fallback>
        ) : (
          diagram
        )}
        {(t || enabled) && (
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
            <>
              <button aria-label="Zoom in" onClick={() => zoomTo((v) => v + 1)}>
                <Plus size={17} />
              </button>
              <button
                aria-label="Zoom out"
                onClick={() => zoomTo((v) => v - 1)}
              >
                <Minus size={17} />
              </button>
              <button
                aria-label="Reset view"
                onClick={() => setReset((r) => r + 1)}
              >
                <RotateCcw size={18} />
              </button>
            </>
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
  const points = profilePoints(t, height(t));
  const chaptersForTrek = chapters[t.id];
  const sceneIndex = chaptersForTrek.reduce(
    (prev, [day], i) => (day <= index + 1 ? i : prev),
    0,
  );
  const [chapterDay, photo] = chaptersForTrek[sceneIndex];
  return (
    <div className="split route">
      <div>
        <Scene {...{ t, index, select }} />
        <div className="row justify-between">
          <button
            className="pill"
            onClick={() => {
              if (!playing && index === n - 1) setIndex(0);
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
        <div className="profileLabel">
          <strong>
            Day {index + 1} · {place}
          </strong>
          <span>{altitude(m)}</span>
        </div>
        <div className="profile">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <polygon
              fill="#a3cabe6b"
              points={[
                ...points,
                [points[n - 1][0], 100],
                [points[0][0], 100],
              ].join(" ")}
            />
            <polyline
              fill="none"
              stroke="#497368"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              points={points.join(" ")}
            />
            <polyline
              fill="none"
              stroke="#c55118"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
              points={points.slice(0, index + 1).join(" ")}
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
              <span aria-hidden style={{ top: points[i][1] + "px" }} />
              {i + 1}
            </button>
          ))}
        </div>
        <small>
          Day by day · Approximate heights at each stop or high point
        </small>
      </div>
      <div className="dayOverview">
        <div className="stageFrame" data-scene={photo}>
          <Picture key={photo} id={photo} />
          <TrailStory
            label={"Watch from day " + chapterDay}
            trek={t}
            start={sceneIndex}
            onLaunch={() => play(false)}
          />
        </div>
        <div className="stageText" aria-live="polite">
          <Label>Sample itinerary</Label>
          <h3>
            Day {index + 1} · {place}
          </h3>
          <p>
            <strong>{altitude(m)}</strong> — {note}
          </p>
          <a
            className="textlink"
            href={whatsAppUrl(
              greeting +
                "\nI’m interested in " +
                t.name +
                ". Could you tell me about day " +
                (index + 1) +
                " at " +
                place +
                ", including where we would stay?",
            )}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => play(false)}
          >
            Ask about this day on WhatsApp
          </a>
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
