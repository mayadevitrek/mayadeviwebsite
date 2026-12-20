import { useState } from "react";
import { Action, Picture, base, useList } from "./common";
import {
  treks,
  url,
  months,
  conditions,
  height,
  type Trek,
} from "../data/treks";
import { gallery } from "../data/content";
export function Seasons() {
  const [m, set] = useState(9);
  const trips = treks.filter((t) => t.months.includes(m + 1));
  return (
    <div>
      <h3>When to walk</h3>
      <div className="row mt-6">
        {months.map((name, i) => (
          <button
            className="option"
            key={name}
            aria-pressed={i === m}
            onClick={() => set(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <p>
          {conditions[m]} Typical patterns only. Check current forecasts before
          leaving.
        </p>
        <div className="row">
          {trips.length
            ? trips.map((t) => (
                <a className="textlink" key={t.id} href={base + url(t)}>
                  {t.name}
                </a>
              ))
            : "No regular season matches. Ask about lower routes."}
        </div>
      </div>
    </div>
  );
}
export function Packing({ trip }: { trip?: Trek }) {
  const [t, set] = useState(trip || treks[0]);
  const { items, toggle } = useList("pack-" + t.id);
  const kit = [
    "Travel documents and permits",
    "Insurance and emergency contacts",
    "Boots and trekking socks",
    "Waterproof shell and trousers",
    "Warm layers, gloves and hat",
    "Sun protection and sunglasses",
    "Water treatment and bottles",
    "Headlamp and power bank",
    "First aid and personal medication",
    "Sleeping bag suited to the season",
    height(t) >= 4000 ? "Insulated high-altitude jacket" : "Warm mid-layer",
    t.id === "mustang"
      ? "Dust scarf and wind protection"
      : t.id === "manaslu"
        ? "Guide-approved pass equipment"
        : "Trekking poles",
  ];
  return (
    <div>
      <h3>Packing checklist</h3>
      {!trip && (
        <select
          className="mt-5"
          aria-label="Packing trek"
          value={t.id}
          onChange={(e) => set(treks.find((t) => t.id === e.target.value)!)}
        >
          {treks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      )}
      <p>
        {kit.filter((k) => items.includes(k)).length} of {kit.length} packed ·
        Saved on this device
      </p>
      <div className="packing">
        {kit.map((k) => (
          <label key={k}>
            <input
              type="checkbox"
              checked={items.includes(k)}
              onChange={() => toggle(k)}
            />
            {k}
          </label>
        ))}
      </div>
    </div>
  );
}
export function Gallery({
  images = Object.keys(gallery),
}: {
  images?: string[];
}) {
  return (
    <div>
      <div
        className="gallery"
        role="region"
        aria-label="Preview illustrations"
        tabIndex={0}
      >
        {images.map((id) => (
          <figure key={id}>
            <Picture id={id} />
            <figcaption>{gallery[id]}</figcaption>
          </figure>
        ))}
      </div>
      <p className="note">
        AI-generated illustrations of Nepal. Scroll horizontally to view the
        collection.
      </p>
    </div>
  );
}
export function Contact() {
  return (
    <div>
      <h3>Talk to a local guide</h3>
      <p>
        Create a trip summary, then use Maya Devi Trekking’s official website to
        confirm current contact details and share your plans.
      </p>
      <div className="row">
        <Action to="planner/">Plan Your Trek</Action>
        <a className="textlink" href="https://www.mayadevitrek.com/">
          Official website ↗
        </a>
      </div>
    </div>
  );
}
