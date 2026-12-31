import { TrailStory } from "./TrailStory";
import { useState } from "react";
import {
  CalendarDays,
  Mountain,
  Footprints,
  Clock3,
  Printer,
  Play,
  MapPin,
  Route as Path,
  Send,
} from "lucide-react";
import {
  months,
  altitude,
  height,
  season,
  conditions,
  type Trek,
} from "../data/treks";
import { trekMessage, contactNumber } from "../data/inquiry";
import { Label, base } from "./common";
import { WhatsApp } from "./WhatsApp";
import { Save, quote } from "./Cards";

export function TripGuide({
  t,
  selected,
  pick,
  onWalk,
}: {
  t: Trek;
  selected: number;
  onWalk?: (day: number) => void;
  pick: (value: number) => void;
}) {
  const month = selected || (t.months.includes(10) ? 10 : t.months[0]);
  const typical = t.months.includes(month);
  const facts = [
    { Icon: Clock3, key: "Sample duration", value: t.stages.length + " days" },
    { Icon: Mountain, key: "Highest point", value: altitude(height(t)) },
    { Icon: Footprints, key: "Difficulty", value: t.level },
    { Icon: Path, key: "Trek type", value: t.type },
  ];
  return (
    <>
      <div className="tripLinks" role="navigation" aria-label="Trek sections">
        <div className="wrap">
          <a href="#overview">Overview</a>
          <a href="#route">Route & itinerary</a>
          {onWalk && <a href="#trail">Trail story</a>}
          <a href="#gallery">Gallery</a>
          <a href="#essentials">Trip essentials</a>
          <a href="#packing">Packing list</a>
          <button onClick={() => window.print()}>
            <Printer size={17} /> Print itinerary
          </button>
        </div>
      </div>
      <section className="wrap overview" id="overview">
        <div>
          <div className="row justify-between">
            <Label>{t.region} region · Nepal</Label>
            <Save t={t} />
          </div>
          <h2>{t.intro}</h2>
          <dl className="facts">
            {facts.map(({ Icon, key, value }) => (
              <div key={key}>
                <dt>
                  <Icon size={18} />
                  {key}
                </dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="row">
            <MapPin size={19} />
            {t.access}
          </p>
          <p className="note">
            These sample stages and elevations are approximate. Confirm your
            route, acclimatization days and travel arrangements with a guide
            before booking.
          </p>
          <div className="row">
            {onWalk ? (
              <a href="#trail" className="storyLaunch">
                <span>
                  <Play size={13} fill="currentColor" />
                </span>
                Walk the trail
              </a>
            ) : (
              <TrailStory trek={t} />
            )}
            <a className="textlink" href={base + "expedition/?trek=" + t.id}>
              Virtual Expedition <Send size={15} />
            </a>
          </div>
        </div>
        <aside className="monthBox">
          <h3>
            <CalendarDays size={24} />
            When to go
          </h3>
          <p>Typical months · {season(t)}</p>
          <div
            className="monthGrid"
            aria-label="Choose a travel month"
            role="group"
          >
            {months.map((name, i) => (
              <button
                key={name}
                className={t.months.includes(i + 1) ? "typical" : ""}
                aria-pressed={month === i + 1}
                onClick={() => pick(i + 1)}
              >
                {name}
              </button>
            ))}
          </div>
          <p aria-live="polite">
            <b>
              {months[month - 1]} ·{" "}
              {typical ? "In season" : "Outside the usual season"}
            </b>
            <br />
            {conditions[month - 1]}
          </p>
          <div className="row justify-between mb-4">
            <b>Price</b>
            <span>{quote(t)}</span>
          </div>
          <WhatsApp
            label={"Ask about " + months[month - 1] + " on WhatsApp"}
            message={trekMessage(t.name, months[month - 1])}
          />
        </aside>
      </section>
    </>
  );
}

export function Itinerary({ t }: { t: Trek }) {
  const [open, set] = useState(false);
  return (
    <>
      <div className="row justify-between">
        <h2>Day by day</h2>
        <div className="row">
          <button
            className="pill"
            aria-expanded={open}
            aria-controls="all-days"
            onClick={() => set(!open)}
          >
            {open ? "Hide full itinerary" : "View full itinerary"}
          </button>
          <button className="textlink" onClick={() => window.print()}>
            <Printer size={17} />
            Print or save PDF
          </button>
        </div>
      </div>
      <div id="all-days" className={open ? "itinerary" : "itinerary collapsed"}>
        <h3>Sample itinerary · {t.name}</h3>
        <ol>
          {t.stages.map(([name, m, note], i) => (
            <li key={i}>
              <span>Day {i + 1}</span>
              <strong>{name}</strong>
              <b>{altitude(m)}</b>
              <p>{note}</p>
            </li>
          ))}
        </ol>
        <p>
          Confirm {t.permits} before departure. Heights are approximate
          waypoints. Never use this outline for navigation.
        </p>
        <p>Maya Devi Trekking · WhatsApp {contactNumber}</p>
      </div>
    </>
  );
}
