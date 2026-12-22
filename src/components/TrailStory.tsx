import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { type Trek, altitude, url } from "../data/treks";
import { chapters } from "../data/chapters";
import { Action, base, storyImage } from "./common";
import { ambience } from "./ambient";
import { gallery } from "../data/content";
const duration = 8500;

export function TrailStory({
  trek,
  label = "Walk the trail",
  hero = false,
  start = 0,
  onLaunch,
  onWalk,
}: {
  trek: Trek;
  label?: string;
  hero?: boolean;
  start?: number;
  onLaunch?: () => void;
  onWalk?: (day: number) => void;
}) {
  const [open, set] = useState(false);
  return (
    <>
      <button
        className={"storyLaunch" + (hero ? " launchHero" : "")}
        aria-haspopup={onWalk ? undefined : "dialog"}
        onClick={() => {
          if (onWalk) return onWalk(0);
          onLaunch?.();
          set(true);
        }}
      >
        <span>
          <Play size={hero ? 16 : 13} fill="currentColor" />
        </span>
        {label}
      </button>
      {open &&
        createPortal(
          <Viewer trek={trek} start={start} close={() => set(false)} />,
          document.body,
        )}
    </>
  );
}
function Viewer({
  trek,
  close,
  start,
}: {
  trek: Trek;
  close: () => void;
  start: number;
}) {
  const scenes = chapters[trek.id];
  const [step, go] = useState(start);
  const [playing, play] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [sound, toggle] = useState(false);
  const [failure, setFailure] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const audio = useRef<ReturnType<typeof ambience> | null>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const touch = useRef(0);
  const [day, image, title, copy] = scenes[step];
  const [village, meters] = trek.stages[day - 1];
  const last = step === scenes.length - 1;
  useEffect(() => {
    if (last) return;
    const next = new Image();
    next.fetchPriority = "low";
    next.src = storyImage(scenes[step + 1][1]);
    next.decode().catch(() => {});
  }, [scenes, step, last]);
  function select(i: number) {
    go(i);
    elapsed.current = 0;
    if (bar.current) bar.current.style.transform = "scaleX(0)";
  }
  function changeSound() {
    if (!sound && !audio.current) {
      try {
        audio.current = ambience();
      } catch {
        setFailure(true);
        return;
      }
    }
    if (!sound && !playing) pause();
    toggle(!sound);
  }
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    function visible() {
      if (document.hidden) play(false);
    }
    document.addEventListener("visibilitychange", visible);
    return () => {
      document.removeEventListener("visibilitychange", visible);
      audio.current?.close();
      node.close();
    };
  }, []);
  useEffect(() => {
    const track = audio.current;
    if (track) {
      if (playing && sound) track.play().catch(() => setFailure(true));
      else track.pause();
    }
    if (!playing) return;
    let frame = 0;
    const started = performance.now() - elapsed.current;
    function tick(time: number) {
      elapsed.current = Math.max(0, time - started);
      if (bar.current)
        bar.current.style.transform =
          "scaleX(" + Math.min(1, elapsed.current / duration) + ")";
      if (elapsed.current >= duration) {
        if (last) play(false);
        else select(step + 1);
      } else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, sound, step, last]);
  function pause() {
    if (!playing && elapsed.current >= duration) select(0);
    play(!playing);
  }
  return (
    <dialog
      ref={dialog}
      className="walk"
      aria-label={trek.name + " illustrated journey"}
      onCancel={close}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" && !last) select(step + 1);
        if (e.key === "ArrowLeft" && step > 0) select(step - 1);
      }}
      onTouchStart={(e) => {
        e.stopPropagation();
        touch.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        e.stopPropagation();
        const dx = e.changedTouches[0].clientX - touch.current;
        if (dx > 60 && step > 0) select(step - 1);
        if (dx < -60 && !last) select(step + 1);
      }}
    >
      <div className="walkView">
        <div key={image} className="walkArt" data-scene={image}>
          <img
            src={storyImage(image)}
            alt={gallery[image]}
            fetchPriority="high"
          />
        </div>
        <div className="walkHead">
          <div className="walkName">
            <img src={base + "mark.svg"} alt="" />
            <span>
              {trek.name}
              <small>Illustrated journey</small>
            </span>
          </div>
          {!failure && (
            <button
              className="circle"
              aria-label="Sound"
              aria-pressed={sound}
              onClick={changeSound}
            >
              {sound ? <Volume2 /> : <VolumeX />}
            </button>
          )}
          <button className="circle" aria-label="Close journey" onClick={close}>
            <X />
          </button>
        </div>
        <div className="walkText" key={day} aria-live="polite">
          <small>
            Day {day} &nbsp; / &nbsp; {village} &nbsp; · &nbsp;{" "}
            {altitude(meters)}
          </small>
          <h2>{title}</h2>
          <p>{copy}</p>
          {last && (
            <Action to={"planner/?trek=" + trek.id}>Plan this trek</Action>
          )}
        </div>
        <div className="walkChapters">
          {scenes.map(([d, , name], i) => (
            <button
              key={d}
              aria-label={"Day " + d + " — " + name}
              aria-pressed={i === step}
              onClick={() => select(i)}
            >
              <span
                key={i === step ? "active" : "inactive"}
                className={i < step ? "complete" : ""}
                ref={i === step ? bar : null}
              />
            </button>
          ))}
        </div>
        <div className="walkNav">
          <button
            className="circle"
            aria-label={playing ? "Pause story" : "Play story"}
            onClick={pause}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <span>
            {step + 1} / {scenes.length}
          </span>
          <a href={base + url(trek)}>
            View trek <ArrowRight size={17} />
          </a>
          <button
            className="circle"
            aria-label="Previous chapter"
            disabled={!step}
            onClick={() => select(step - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="circle"
            aria-label={last ? "Restart journey" : "Next chapter"}
            onClick={() => select(last ? 0 : step + 1)}
          >
            {last ? <RotateCcw /> : <ArrowRight />}
          </button>
        </div>
      </div>
    </dialog>
  );
}
