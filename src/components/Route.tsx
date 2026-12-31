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
  Map as MapIcon,
  Mountain,
  Maximize,
  Minimize,
  Plus,
  Minus,
  Play,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { treks, altitude, height, url, type Trek } from "../data/treks";
import { places, profilePoints } from "../data/relief";
import { Diagram } from "./ReliefMap";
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
export function Scene({
  t,
  index,
  select,
}: {
  t: Trek;
  index: number;
  select: (i: number) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const [ready, set] = useState(false);
  const [enabled, enable] = useState(false);
  const [reset, setReset] = useState(0);
  const [zoom, zoomTo] = useState(0);
  const [visible, show] = useState(false);
  const [scale, exaggerate] = useState(1.6);
  const [expanded, expand] = useState(false);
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
  useEffect(() => {
    if (!expanded) return;
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") expand(false);
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [expanded]);
  function home() {
    setReset((r) => r + 1);
    zoomTo(0);
  }
  const view = { t, index, select, reset, zoom };
  const diagram = (
    <Diagram
      {...view}
      visible={visible}
      expanded={expanded}
      zoom={Math.max(0, zoom)}
    />
  );
  const [name, m] = t.stages[index];
  const [lon, lat] = places[name];
  return (
    <div className="relief">
      <div ref={el} className={"scene" + (expanded ? " expanded" : "")}>
        {enabled && visible ? (
          <Fallback alt={diagram}>
            <Suspense fallback={diagram}>
              <Terrain {...view} exaggeration={scale} />
            </Suspense>
          </Fallback>
        ) : (
          diagram
        )}
        <div className="sceneTools">
          {ready && (
            <button
              onClick={() => {
                enable(!enabled);
                home();
              }}
            >
              {enabled ? <MapIcon size={16} /> : <Mountain size={16} />}
              {enabled ? "2D map" : "3D terrain"}
            </button>
          )}
          {enabled && (
            <button
              aria-label="Vertical scale"
              title="Vertical scale"
              onClick={() => exaggerate(scale === 1 ? 1.6 : 1)}
            >
              {scale}×
            </button>
          )}
          <button
            aria-label={expanded ? "Close" : "Full screen"}
            onClick={() => expand(!expanded)}
          >
            {expanded ? <Minimize size={17} /> : <Maximize size={17} />}
          </button>
        </div>
        <div className="mapZoom">
          <button
            aria-label="Zoom in"
            onClick={() => zoomTo((v) => Math.min(v + 1, 9))}
          >
            <Plus size={17} />
          </button>
          <button
            aria-label="Zoom out"
            onClick={() => zoomTo((v) => Math.max(v - 1, enabled ? -9 : 0))}
          >
            <Minus size={17} />
          </button>
          <button aria-label="Reset view" onClick={home}>
            <RotateCcw size={17} />
          </button>
        </div>
        <div className="mapCaption">
          <strong>
            {name} · {altitude(m)}
          </strong>
          <span>
            {index === t.stages.length - 1
              ? "Return transfer outside this map"
              : lat.toFixed(3) + "° N   " + lon.toFixed(3) + "° E"}
          </span>
        </div>
        {expanded && (
          <div className="mapStep">
            <button
              aria-label="Previous day"
              disabled={!index}
              onClick={() => select(index - 1)}
            >
              <ChevronLeft />
            </button>
            {index + 1} / {t.stages.length}
            <button
              aria-label="Next day"
              disabled={index === t.stages.length - 1}
              onClick={() => select(index + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      <p className="note">
        <a
          href="https://doi.org/10.5067/MEaSUREs/SRTM/SRTMGL1.003"
          target="_blank"
          rel="noreferrer"
        >
          NASA SRTM
        </a>{" "}
        ·{" "}
        {enabled && (
          <>
            {" "}
            <span>Vertical scale</span> {scale}× ·{" "}
            <span>Drag to orbit · Pinch or scroll to zoom.</span>{" "}
          </>
        )}
        <span>
          Dashed lines connect approximate stops. Never use for navigation.
        </span>
      </p>
    </div>
  );
}

export function Explorer() {
  const [index, pick] = useState(0);
  const [day, select] = useState(0);
  const t = treks[index];
  const [name, m, note] = t.stages[day];
  return (
    <div className="explorer">
      <Label>Explore Nepal</Label>
      <h2>Himalayan Explorer</h2>
      <div className="ranges">
        {treks.map((choice, i) => (
          <button
            key={choice.id}
            className="option"
            aria-pressed={index === i}
            onClick={() => {
              pick(i);
              select(0);
            }}
          >
            {choice.name}
          </button>
        ))}
      </div>
      <div className="exploreGrid">
        <Scene key={t.id} t={t} index={day} select={select} />
        <div className="exploreStory">
          <div className="rangePeak">
            <Mountain size={19} /> {t.peak} · {altitude(t.summit)}
          </div>
          <h3>{t.name}</h3>
          <p>{t.intro}</p>
          <div className="rangeDays">
            <div className="row justify-between">
              <button
                className="circle"
                aria-label="Previous day"
                disabled={day === 0}
                onClick={() => select(day - 1)}
              >
                <ChevronLeft />
              </button>
              <strong>
                Day {day + 1} / {t.stages.length}
              </strong>
              <button
                className="circle"
                aria-label="Next day"
                disabled={day === t.stages.length - 1}
                onClick={() => select(day + 1)}
              >
                <ChevronRight />
              </button>
            </div>
            <input
              type="range"
              aria-label="Trek days"
              min={1}
              max={t.stages.length}
              value={day + 1}
              onChange={(e) => select(Number(e.target.value) - 1)}
            />
            <div aria-live="polite">
              <b>
                {name} · {altitude(m)}
              </b>
              <p>{note}</p>
            </div>
          </div>
          <Action to={url(t)}>Explore Trek</Action>
        </div>
      </div>
    </div>
  );
}
export function Route({
  t,
  onWalk,
  highlights,
}: {
  t: Trek;
  highlights?: string[];
  onWalk?: (day: number) => void;
}) {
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
  const [chapterDay, illustration] = chaptersForTrek[sceneIndex];
  const photo = highlights?.[index] ?? illustration;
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
          <Picture
            story={!highlights}
            key={photo}
            id={
              highlights
                ? photo.replace("sanctuary/", "sanctuary/compact/")
                : photo
            }
            alt={highlights ? place : undefined}
          />
          <TrailStory
            onWalk={
              onWalk
                ? () => {
                    play(false);
                    onWalk(index);
                  }
                : undefined
            }
            label={"Watch from day " + (onWalk ? index + 1 : chapterDay)}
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
