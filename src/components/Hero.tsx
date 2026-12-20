import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  Compass,
  MapPin,
  Pause,
  Play,
} from "lucide-react";
import { base, Label, Picture } from "./common";
const landscapes = [
  ["hero", "Everest Region", "everest"],
  ["annapurna", "Annapurna Region", "annapurna"],
  ["gokyo", "Gokyo Lakes", "gokyo"],
];
export default function Hero() {
  const [slide, setSlide] = useState(0),
    [still, setStill] = useState(false);
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    const scene = el.current!;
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
      scene.removeEventListener("pointermove", onMove);
      media.removeEventListener("change", sync);
    };
  }, []);
  useEffect(() => {
    if (
      still ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      innerWidth < 900 ||
      navigator.hardwareConcurrency < 4
    )
      return;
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
  const [id, location, trek] = landscapes[slide];
  return (
    <section
      ref={el}
      className={"hero " + (still ? "still" : "")}
      aria-label="Himalayan landscapes"
    >
      <div key={id} className={slide ? "landscape fade" : "landscape"}>
        <Picture id={id} priority />
      </div>
      <div className="mist" />
      <div className="heroText">
        <Label>Maya Devi Trekking</Label>
        <h1>
          Beyond the Ordinary.
          <br />
          <em>Into the Himalayas.</em>
        </h1>
        <p>
          Discover Nepal through extraordinary journeys, authentic local
          experiences and the mountains we call home.
        </p>
        <div className="row">
          <a className="btn" href={base + "treks/"}>
            Explore Our Treks <ArrowRight size={20} />
          </a>
          <a className="btn ghost" href={base + "planner/"}>
            <Compass size={21} />
            Plan Your Adventure
          </a>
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
        <a className="scroll" href="#journey">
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
