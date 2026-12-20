import { X, ArrowRight, ArrowLeft, Expand } from "lucide-react";
import { WhatsApp } from "./WhatsApp";
import { greeting, contactNumber } from "../data/inquiry";
import { useState, useRef } from "react";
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
        <WhatsApp
          style="mt-6"
          label="Ask about this month"
          message={
            greeting +
            "\nI’m planning to trek in " +
            months[m] +
            ". Which routes would you recommend?"
          }
        />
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
      <WhatsApp
        style="mt-6"
        label="Check my kit on WhatsApp"
        message={[
          greeting,
          "Could you check my packing list for " + t.name + "?",
          "Packed: " +
            (kit.filter((k) => items.includes(k)).join(", ") || "Nothing yet"),
          "Still to pack: " +
            (kit.filter((k) => !items.includes(k)).join(", ") || "Nothing"),
        ].join("\n")}
      />
    </div>
  );
}
export function Gallery({
  images = Object.keys(gallery),
}: {
  images?: string[];
}) {
  const [index, show] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  function slide(delta: number) {
    const track = rail.current!;
    const distance = track.querySelector("figure")!.clientWidth + 22;
    if (
      delta > 0 &&
      track.scrollLeft + track.clientWidth >= track.scrollWidth - 2
    )
      track.scrollTo({ left: 0 });
    else if (delta < 0 && track.scrollLeft <= 1)
      track.scrollTo({ left: track.scrollWidth });
    else track.scrollBy({ left: distance * delta });
  }
  function move(delta: number) {
    show((index + delta + images.length) % images.length);
  }
  return (
    <div>
      <div className="row justify-between mb-5">
        <h3>Along the trail</h3>
        <div className="row">
          <button
            className="circle"
            aria-label="Scroll gallery back"
            onClick={() => slide(-1)}
          >
            <ArrowLeft size={19} />
          </button>
          <button
            className="circle"
            aria-label="Scroll gallery forward"
            onClick={() => slide(1)}
          >
            <ArrowRight size={19} />
          </button>
        </div>
      </div>
      <div
        ref={rail}
        className="gallery"
        role="region"
        aria-label="Preview illustrations"
        tabIndex={0}
      >
        {images.map((id, i) => (
          <figure key={id}>
            <button
              aria-label={"Enlarge " + gallery[id]}
              onClick={() => {
                show(i);
                viewer.current?.showModal();
              }}
            >
              <Picture id={id} />
              <Expand size={22} />
            </button>
            <figcaption>{gallery[id]}</figcaption>
          </figure>
        ))}
      </div>
      <p className="note">AI-generated illustrations of Nepal.</p>
      <dialog
        className="lightbox"
        aria-label="Gallery viewer"
        ref={viewer}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        onClick={(e) => {
          if (e.target === viewer.current) viewer.current?.close();
        }}
      >
        <div>
          <button
            className="closebox circle"
            aria-label="Close gallery"
            onClick={() => viewer.current?.close()}
          >
            <X />
          </button>
          <Picture id={images[index]} />
          <div className="row justify-between">
            <button
              className="circle"
              aria-label="Previous image"
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <span aria-live="polite">
              {index + 1} / {images.length} · {gallery[images[index]]}
            </span>
            <button
              className="circle"
              aria-label="Next image"
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
export function Contact() {
  return (
    <div>
      <h3>Talk to a local guide</h3>
      <p>
        Message Maya Devi Trekking on WhatsApp at {contactNumber}. Ask about
        dates, permits and prices, or use the planner to send a detailed
        request.
      </p>
      <div className="row">
        <WhatsApp />
        <Action to="planner/">Plan Your Trek</Action>
      </div>
    </div>
  );
}
