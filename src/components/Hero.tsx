import { TrailStory } from "./TrailStory";
import { byId } from "../data/treks";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  MapPin,
  Pause,
  Play,
} from "lucide-react";
import { base, Picture } from "./common";
const landscapes = [
  [
    "dawn",
    "Everest Region",
    "everest",
    "Beyond the Ordinary.",
    "Into the Himalayas.",
    "Discover Nepal on foot, from the villages of the foothills to the high trails of the Himalayas.",
  ],
  [
    "annapurna-wide",
    "Annapurna Region",
    "annapurna",
    "From the foothills.",
    "To the sanctuary.",
    "Climb through rhododendron forests and Gurung villages to the snowy heart of the Annapurna range.",
  ],
  [
    "gokyo-wide",
    "Gokyo Lakes",
    "gokyo",
    "Beyond Namche.",
    "The lakes of Gokyo.",
    "Take the quieter fork in the Khumbu. Follow the valley to a chain of turquoise lakes beside the glacier.",
  ],
];
export default function Hero() {
  const [slide, setSlide] = useState(0),
    [still, setStill] = useState(true);
  const el = useRef<HTMLElement>(null);
  const touch = useRef<[number, number] | null>(null);
  useEffect(() => {
    const scene = el.current!;
    const visibility = new IntersectionObserver(([entry]) => {
      scene.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    visibility.observe(scene);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(media.matches);
    sync();
    media.addEventListener("change", sync);
    function onMove(e: PointerEvent) {
      if (media.matches || e.pointerType !== "mouse") return;
      scene.style.setProperty("--x", String(e.clientX / innerWidth - 0.5));
      scene.style.setProperty("--y", String(e.clientY / innerHeight - 0.5));
    }
    scene.addEventListener("pointermove", onMove);
    return () => {
      visibility.disconnect();
      scene.removeEventListener("pointermove", onMove);
      media.removeEventListener("change", sync);
    };
  }, []);
  useEffect(() => {
    if (still || innerWidth < 900 || navigator.hardwareConcurrency < 4) return;
    let cancelled = false,
      cleanup: (() => void) | undefined;
    import("./depth")
      .then(({ depth }) => {
        if (!cancelled && el.current) cleanup = depth(el.current);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [still, slide]);
  const [id, location, trek, title, line, intro] = landscapes[slide];
  return (
    <section
      ref={el}
      className={"hero " + (still ? "still" : "")}
      aria-label="Himalayan landscapes"
      onTouchStart={(e) => {
        touch.current =
          e.touches.length === 1
            ? [e.touches[0].clientX, e.touches[0].clientY]
            : null;
      }}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const [x, y] = touch.current;
        const dx = e.changedTouches[0].clientX - x,
          dy = e.changedTouches[0].clientY - y;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.8)
          setSlide((s) => (s + (dx > 0 ? 2 : 1)) % 3);
        touch.current = null;
      }}
    >
      <div
        key={id}
        className={slide ? "landscape fade" : "landscape"}
        data-scene={id}
      >
        <Picture id={id} priority tallCrop />
        <div className="clouds" aria-hidden="true">
          <div className="highWind" />
          <div className="sunCloud" />
          <div className="lowCloud" />
          <div className="veil" />
        </div>
      </div>
      <div className="heroText">
        <div className="heroKicker">
          <span aria-hidden="true" className="flags">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          Maya Devi Trekking
        </div>
        <h1>
          {title}
          <br />
          <em>{line}</em>
        </h1>
        <p>{intro}</p>
        <div className="row">
          <a
            className="btn"
            href={base + (slide ? "treks/" + trek + "/" : "treks/")}
          >
            {slide === 1
              ? "See Annapurna"
              : slide === 2
                ? "Explore Gokyo"
                : "Explore Our Treks"}{" "}
            <ArrowRight size={20} />
          </a>
          <TrailStory trek={byId(trek)!} hero />
        </div>
      </div>
      <div className="heroBottom">
        <div className="switch">
          <button
            aria-label="Previous landscape"
            onClick={() => setSlide((slide + 2) % 3)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Next landscape"
            onClick={() => setSlide((slide + 1) % 3)}
          >
            <ArrowRight />
          </button>
          <span>0{slide + 1}</span>
          <div className="track">
            <i style={{ width: ((slide + 1) * 100) / 3 + "%" }} />
          </div>
          <span>03</span>
        </div>
        <a className="scroll" href="#find">
          Scroll to explore <ArrowDown size={17} />
        </a>
        <div className="location">
          <a href={base + "treks/" + trek + "/"} aria-live="polite">
            <MapPin size={18} />
            {location}, Nepal
          </a>
          <button
            aria-label={still ? "Enable motion" : "Pause motion"}
            onClick={() => setStill(!still)}
          >
            {still ? <Play /> : <Pause />}
          </button>
        </div>
      </div>
    </section>
  );
}
