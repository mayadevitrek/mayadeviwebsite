import { useState } from "react";
import {
  Sunrise,
  Footprints,
  Soup,
  Mountain,
  Moon,
  ArrowUpRight,
} from "lucide-react";
import { Picture, base, Label } from "./common";

const moments = [
  {
    at: "06:00",
    icon: Sunrise,
    image: "tea",
    title: "The first cup",
    copy: "The ridgeline turns pink before the village wakes. Wrap both hands around a cup of milk tea and listen for the first clatter from the kitchen.",
    page: "blog/tea-house/",
    link: "Inside a teahouse",
  },
  {
    at: "09:30",
    icon: Footprints,
    image: "bridge",
    title: "A bend in the river",
    copy: "A line of fluttering flags gives away the crossing. Wait for the last pack animal to step off the bridge, then take your turn above the water.",
    page: "guide/",
    link: "Walking in Nepal",
  },
  {
    at: "12:00",
    icon: Soup,
    image: "dal-bhat",
    title: "Time for dal bhat",
    copy: "A ladleful of lentils, a mound of rice, a spoonful of sharp pickle. The vegetables on the plate can tell you what grows on the terraces below.",
    page: "blog/tea-house/",
    link: "Read the teahouse journal",
  },
  {
    at: "15:00",
    icon: Mountain,
    image: "monastery",
    title: "The village path",
    copy: "The path narrows at a line of prayer wheels. Follow the local direction around the wall. Put the camera away for a moment and listen to the turning spindles.",
    page: "blog/two-khumbu-trails/",
    link: "Two paths from Namche",
  },
  {
    at: "18:00",
    icon: Moon,
    image: "dingboche",
    title: "Before the light goes",
    copy: "From the lodge window, trace tomorrow’s path across fields edged with stone. Check in with your guide about how you feel and agree on the morning plan.",
    page: "essentials/",
    link: "Pack for the trail",
  },
];
export function TrailDay() {
  const [time, choose] = useState(0);
  const current = moments[time];
  return (
    <section className="daylight" aria-label="A day on the trail">
      <div key={current.image} className="dayImage" data-scene={current.image}>
        <Picture story id={current.image} />
      </div>
      <div className="wrap">
        <Label>Life in Nepal · A sample day</Label>
        <h2>
          A day on <em>the trail.</em>
        </h2>
        <div className="moment" aria-live="polite">
          <h3>{current.title}</h3>
          <p>{current.copy}</p>
          <a href={base + current.page} className="textlink">
            {current.link}
            <ArrowUpRight size={17} />
          </a>
        </div>
        <div className="dayTimeline" role="group" aria-label="Time of day">
          {moments.map(({ at, icon: Icon, title }, i) => (
            <button
              key={at}
              onClick={() => choose(i)}
              aria-pressed={time === i}
              aria-label={at + " " + title}
            >
              <span>
                <Icon size={21} />
              </span>
              <time>{at}</time>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
