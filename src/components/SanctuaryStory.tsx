import {
  useEffect,
  useRef,
  useState,
  useImperativeHandle,
  type Ref,
  type CSSProperties,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowLeft,
  ArrowRight,
  Camera,
  ChevronDown,
  Mountain,
  Sunrise,
  Utensils,
  Sun,
  Sunset,
  Moon,
  X,
  ArrowUpRight,
  Footprints,
} from "lucide-react";
import { base } from "./common";
import { altitude, type Trek } from "../data/treks";
import { periods, sanctuary } from "../data/annapurna";
import { translate } from "../i18n";
import { frames, photos } from "../data/photographs";

const icons = [Sunrise, Utensils, Sun, Sunset, Moon];
const slots = periods.length;
const count = sanctuary.length * slots;
const last = count - 1;
const number = (n: number) => String(n).padStart(2, "0");
const limit = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

// One trail segment per time of day. Both the SVG and the walker sample this
// curve, so the boots meet the same path at every screen width.
// These small elevation profiles illustrate the day's climbs and descents.
// Show rolling terrain even on days spent exploring a single village.
const paths = sanctuary.map((stops, day) => {
  const mean = stops.reduce((total, [, metres]) => total + metres, 0) / slots;
  const rises = stops.map(([, metres]) => Math.tanh((mean - metres) / 300));
  function height(x: number) {
    const pos = limit((x - 10) / 20, 0, slots - 1);
    const i = Math.floor(pos),
      next = Math.min(i + 1, slots - 1);
    const slope =
      rises[i] +
      ((rises[next] - rises[i]) * (1 - Math.cos(Math.PI * (pos - i)))) / 2;
    return (
      47 +
      14 * slope +
      10 * Math.sin(((x + day * 12 - 2) * Math.PI) / 40) +
      4 * Math.cos((x * Math.PI) / 16)
    );
  }
  const curve = Array.from(
    { length: 201 },
    (_, i) => (i ? "L" : "M") + i / 2 + "," + height(i / 2).toFixed(2),
  ).join(" ");
  return { height, curve };
});
const pathX = (fraction: number) => 10 + fraction * 20;

const points = periods.map((_, i) => pathX(i));

export default function SanctuaryStory({
  trek,
  ref,
}: {
  trek: Trek;
  ref: Ref<(day: number) => void>;
}) {
  const [scene, change] = useState(0);
  const [inView, setInView] = useState(false);
  const day = Math.floor(scene / slots),
    part = scene % slots;
  const { height: pathHeight, curve } = paths[day];
  const [place, metres, copy] = sanctuary[day][part];
  const photo = frames[day][part];

  const TimeIcon = icons[part];
  const container = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const actor = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const credit = useRef<HTMLDialogElement>(null);
  const [compact, setCompact] = useState(false);
  const photoRoot = base + "images/sanctuary/" + (compact ? "compact/" : "");
  const [layers, setLayers] = useState<number[]>([]);
  const loaded = layers.at(-1) ?? photo;
  const info = photos[loaded];
  const position = useRef(0);
  useImperativeHandle(
    ref,
    () => (day) => {
      viewport.current?.focus({ preventScroll: true });
      go(day * slots);
    },
    [],
  );

  // The height of the sticky section defines the scroll distance. Do not
  // intercept wheel, touch or browser history navigation.
  function go(step: number) {
    const area = container.current!,
      stage = viewport.current!;
    const top =
      scrollY +
      area.getBoundingClientRect().top +
      ((area.offsetHeight - stage.offsetHeight) * limit(step, 0, last)) / last;
    window.scrollTo({ top, behavior: "instant" });
  }
  function jumpTo(section: "overview" | "gallery") {
    const target = document.getElementById(section)!;
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: "instant", block: "start" });
  }
  useEffect(() => {
    const area = container.current!,
      stage = viewport.current!,
      walker = actor.current!,
      track = rail.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      actual = 0,
      destination = 0,
      stride = 0.11,
      stopped = false;
    let model: ReturnType<typeof import("./hiker").makeHiker> | undefined;
    let lastTime = 0;
    function paint(now: number) {
      const delta = destination - actual;
      const dt = Math.min(0.055, (now - lastTime) / 1000);
      lastTime = now;
      const instant = reduce.matches || Math.abs(delta) > 1.45;
      const amount = instant ? delta : delta * (1 - Math.exp(-13 * dt));
      actual = Math.abs(delta) < 0.003 ? destination : actual + amount;
      const activeDay = Math.floor(position.current / slots);
      const phase = actual - activeDay * slots;
      const x = limit(pathX(phase), 5, 95),
        y = paths[activeDay].height(x);
      walker.style.left = x + "%";
      walker.style.top = y + "%";

      if (!instant && Math.abs(amount) > 0.0005) {
        stride +=
          (Math.abs(amount) * track.clientWidth * 0.2) /
          (walker.clientHeight * 0.65);
        walker.style.setProperty("--direction", amount < 0 ? "-1" : "1");
      } else if (instant) walker.style.setProperty("--direction", "1");
      track.style.setProperty("--distance", x + "%");
      if (model && (!reduce.matches || !walker.dataset.ready)) {
        model.draw(stride);
        walker.dataset.ready = "true";
      }
      frame = actual === destination ? 0 : requestAnimationFrame(paint);
    }
    function wake() {
      if (frame) return;
      lastTime = performance.now() - 16;
      frame = requestAnimationFrame(paint);
    }
    function update() {
      const rect = area.getBoundingClientRect();
      const active = rect.top <= 1 && rect.bottom >= stage.offsetHeight - 1;
      area.dataset.active = String(active);
      const next = limit(
        (-rect.top / Math.max(1, rect.height - stage.offsetHeight)) * last,
        0,
        last,
      );
      const index = Math.round(next);
      change(index);
      position.current = index;
      destination = reduce.matches ? index : next;
      if (active || actual !== destination) wake();
    }
    function key(e: KeyboardEvent) {
      if (
        area.dataset.active !== "true" ||
        credit.current?.open ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return;
      if (
        (e.target as Element)?.closest?.(
          "select,input,textarea,header,dialog,[contenteditable]",
        )
      )
        return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        go(position.current + (e.key === "ArrowRight" ? 1 : -1));
      }
    }
    function jump() {
      if (location.hash === "#trail") go(0);
    }
    update();
    jump();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("keydown", key);
    window.addEventListener("hashchange", jump);
    reduce.addEventListener("change", update);
    let started = false;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (!entry.isIntersecting || started) return;
      started = true;
      setCompact(matchMedia("(max-width: 760px)").matches);
      if (reduce.matches) return;
      if (
        !canvas.current?.getContext("webgl2", {
          alpha: true,
          antialias: true,
        })
      )
        return;
      import("./hiker")
        .then(({ makeHiker }) => {
          if (stopped) return;
          model = makeHiker(canvas.current!);
          wake();
        })
        .catch(() => {
          /* The prerendered walker remains visible. */
        });
    });
    observer.observe(area);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      model?.dispose();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("keydown", key);
      window.removeEventListener("hashchange", jump);
      reduce.removeEventListener("change", update);
    };
  }, []);
  useEffect(() => {
    if (!inView || (loaded === photo && layers.length)) return;
    // Skip intermediate frames during fast scrolling. Keep the old layer
    // visible until the selected photograph is ready to crossfade.
    let current = true;
    const timer = window.setTimeout(
      () => {
        const image = new Image();
        image.src = photoRoot + photo + ".webp";
        image
          .decode()
          .then(() => {
            if (current) setLayers((images) => [...images.slice(-1), photo]);
          })
          .catch(() => {
            // Keep the last decoded photograph on network errors.
          });
      },
      layers.length ? 75 : 0,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [inView, photoRoot, photo, loaded, layers.length]);
  return (
    <section
      ref={container}
      id="trail"
      className="sanctuary"
      data-active="false"
      style={{ "--frames": last } as CSSProperties}
      aria-label="Trail story"
    >
      <div
        className="sanctuaryView"
        tabIndex={-1}
        ref={viewport}
        data-time={part}
      >
        <div className="sanctuaryPhoto">
          {layers.map((id) => (
            <img
              className="trailPhoto"
              key={id}
              src={photoRoot + id + ".webp"}
              loading="lazy"
              aria-hidden={id !== loaded}
              alt={id === loaded ? photos[id].title : ""}
            />
          ))}
        </div>
        <div className="sanctuaryTitle">
          <span>{trek.name + " Trek"}</span>
          <button onClick={() => jumpTo("overview")}>
            <ArrowUp size={16} /> Trip details
          </button>
          <button onClick={() => jumpTo("gallery")}>
            Gallery <ArrowDown size={16} />
          </button>
        </div>
        <div className="sanctuaryCaption" aria-live="polite" aria-atomic="true">
          <div className="trailKicker">
            <TimeIcon size={21} />
            Day {number(day + 1)} <i /> {periods[part]}
          </div>
          <div key={scene} className="trailWords">
            <div>
              <h2>{place}</h2>
              <span>
                <Mountain size={17} />
                {altitude(metres)}
              </span>
            </div>
            <p>{copy}</p>
          </div>
        </div>
        <div
          className="walkingLine"
          ref={rail}
          role="group"
          aria-label="Time of day"
        >
          <svg
            className="trailLine"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d={curve} vectorEffect="non-scaling-stroke" />
            <path d={curve} vectorEffect="non-scaling-stroke" />
          </svg>
          <div ref={actor} className="trailWalker" aria-hidden="true">
            {inView && (
              <img
                src={base + "images/sanctuary/hiker.webp"}
                loading="lazy"
                alt=""
              />
            )}
            <canvas width="320" height="320" ref={canvas} />
          </div>
          {periods.map((label, i) => {
            const Icon = icons[i];
            return (
              <button
                className="trailPart"
                key={label}
                style={
                  {
                    left: points[i] + "%",
                    "--point": pathHeight(points[i]) + "%",
                  } as CSSProperties
                }
                aria-pressed={i === part}
                onClick={() => go(day * slots + i)}
              >
                <span />
                <b>
                  <Icon size={15} />
                  {label}
                </b>
              </button>
            );
          })}
        </div>
        <div className="trailBar">
          <div className="trailControls">
            <button
              aria-label="Previous scene"
              disabled={!scene}
              onClick={() => go(scene - 1)}
            >
              <ArrowLeft size={18} />
            </button>
            <label>
              <span>
                Day {number(day + 1)} <i>/ {trek.stages.length}</i>
              </span>
              <ChevronDown size={15} />
              <select
                aria-label="Jump to day"
                value={day}
                onChange={(e) => go(Number(e.target.value) * slots)}
              >
                {trek.stages.map(([name], i) => (
                  <option key={i} value={i}>
                    {translate("Day")} {i + 1} · {name}
                  </option>
                ))}
              </select>
            </label>
            <button
              aria-label={scene === last ? "Gallery" : "Next scene"}
              onClick={() =>
                scene === last ? jumpTo("gallery") : go(scene + 1)
              }
            >
              {scene === last ? (
                <ArrowDown size={18} />
              ) : (
                <ArrowRight size={18} />
              )}
            </button>
          </div>
          <button
            className="trailHint"
            onClick={() => (scene === last ? jumpTo("gallery") : go(scene + 1))}
          >
            <Footprints size={15} />
            {scene === last ? "Gallery" : "Scroll to walk"}
            <ArrowDown size={14} />
          </button>
          <button
            className="trailCredit"
            aria-label="Photo credits"
            onClick={() => credit.current?.showModal()}
          >
            <Camera size={16} />
            <span>Photo credits</span>
          </button>
        </div>
        <div className="dayMeter" aria-hidden>
          {trek.stages.map((_, i) => (
            <i
              key={i}
              style={
                {
                  "--filled":
                    limit((scene + 1 - i * slots) / slots, 0, 1) * 100 + "%",
                } as CSSProperties
              }
            />
          ))}
        </div>
        <dialog className="photoInfo" ref={credit} aria-label="Photo credits">
          <button onClick={() => credit.current?.close()} aria-label="Close">
            <X size={19} />
          </button>
          <small>Photo credits</small>
          <h3 translate="no">{info.title}</h3>
          <p translate="no">{info.author}</p>
          <a href={info.terms} target="_blank" rel="noreferrer" translate="no">
            {info.license}
          </a>
          <p>
            Some scenes show the surrounding region. Lighting effects suggest
            the time of day.
          </p>
          <a
            href={base + "images/sanctuary/credits.txt"}
            target="_blank"
            rel="noreferrer"
          >
            Photo credits
          </a>{" "}
          ·
          <a href={info.source} target="_blank" rel="noreferrer">
            View original <ArrowUpRight size={17} />
          </a>
        </dialog>
      </div>
    </section>
  );
}
