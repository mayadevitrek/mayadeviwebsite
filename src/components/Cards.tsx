import { TrailStory } from "./TrailStory";
import {
  Heart,
  ArrowUpRight,
  Clock3,
  Mountain,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";
import { base, Picture, useList } from "./common";
import { height, altitude, url, type Trek } from "../data/treks";
export const quote = (t: Trek) =>
  t.price === null ? "On request" : "USD " + t.price;
export function Save({ t }: { t: Trek }) {
  const saved = useList("saved"),
    active = saved.items.includes(t.id);
  return (
    <button
      className="circle"
      aria-label={"Save " + t.name}
      aria-pressed={active}
      onClick={() => saved.toggle(t.id)}
    >
      <Heart size={20} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
export function Card({
  t,
  compare = false,
  priority = false,
}: {
  t: Trek;
  compare?: boolean;
  priority?: boolean;
}) {
  const list = useList("compare"),
    picked = list.items.includes(t.id);
  return (
    <article className="trek">
      <a className="cover" href={base + url(t)}>
        <Picture id={t.id} priority={priority} />
      </a>
      <Save t={t} />
      <div className="cardcopy">
        <div className="eyebrow">{t.region} region</div>
        <h3>
          <a href={base + url(t)}>{t.name}</a>
        </h3>
        <div className="metrics">
          <span>
            <Clock3 />
            {t.stages.length} days
          </span>
          <span>
            <Mountain />
            {altitude(height(t))}
          </span>
          <span>
            <ChartNoAxesColumnIncreasing />
            {t.level}
          </span>
        </div>
        <p>{t.intro}</p>
        <div className="row justify-between">
          <a className="textlink" href={base + url(t)}>
            Explore Trek <ArrowUpRight size={18} />
          </a>
          {compare ? (
            <label className="flex gap-2 items-center">
              <input
                type="checkbox"
                checked={picked}
                disabled={!picked && list.items.length >= 3}
                onChange={() => list.toggle(t.id)}
              />
              Compare
            </label>
          ) : (
            <TrailStory trek={t} label="Trail story" />
          )}
        </div>
      </div>
    </article>
  );
}
