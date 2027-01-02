import { X, ArrowRight, ArrowLeft, Expand } from "lucide-react";
import { WhatsApp } from "./WhatsApp";
import { greeting, contactNumber } from "../data/inquiry";
import { useState, useRef, useEffect } from "react";
import { Picture, base, useList } from "./common";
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
  images = Object.keys(gallery).filter((id) => id.startsWith("trails/")),
  captions,
}: {
  images?: string[];
  captions?: string[];
}) {
  const [index, show] = useState(0);
  const caption = (i: number) => captions?.[i] ?? gallery[images[i]];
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
        aria-label="Photographs"
        tabIndex={0}
      >
        {images.map((id, i) => (
          <figure key={id}>
            <button
              aria-label={"Enlarge " + caption(i)}
              onClick={() => {
                show(i);
                viewer.current?.showModal();
              }}
            >
              <Picture
                id={
                  (id.startsWith("trails/") || id.startsWith("mustang/"))
                    ? id + "-small"
                    : id.replace("sanctuary/", "sanctuary/compact/")
                }
                alt={caption(i)}
              />
              <Expand size={22} />
            </button>
            <figcaption>{caption(i)}</figcaption>
          </figure>
        ))}
      </div>
      {images.some((id) => id.startsWith("trails/")) && (
        <p className="note">From the Maya Devi Trek photo collection.</p>
      )}
      {images.some((id) => id.startsWith("sanctuary/")) && (
        <a
          className="textlink"
          href={base + "images/sanctuary/credits.txt"}
          target="_blank"
          rel="noreferrer"
        >
          Photo credits
        </a>
      )}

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
          <Picture id={images[index]} alt={caption(index)} />
          <div className="row justify-between">
            <button
              className="circle"
              aria-label="Previous image"
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <span aria-live="polite">
              {index + 1} / {images.length} · {caption(index)}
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
const topics = [
  ["Route advice", "I’d like some help choosing a route."],
  ["Dates & prices", "Could you share available dates and an itemized price?"],
  [
    "Guide & support",
    "Can you tell me about the guide, languages spoken, training and porter arrangements?",
  ],
  ["Permits", "Could you help me check the current permit requirements?"],
];
export function Contact({ team = false }: { team?: boolean }) {
  const [clock, show] = useState("");
  const [topic, choose] = useState(team ? 2 : 0);
  const [message, update] = useState("");
  const [trip, pick] = useState("");
  useEffect(() => {
    const localTime = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kathmandu",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => show(localTime.format(new Date()));
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, []);
  const body = [
    greeting,
    topics[topic][1],
    "Trek: " + (trip || "Still deciding"),
    message,
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <section className="reach">
      <div>
        <h2>{team ? "Get to know your guide" : "Talk to us in Nepal"}</h2>
        <p>
          {team
            ? "Ask who would lead your trek and how the team handles changes on the trail."
            : "Tell us where you’re thinking of going, or start with a question about trekking in Nepal."}
        </p>
        <p className="localTime">Kathmandu · {clock || "Nepal time"}</p>
        <p className="phone">WhatsApp &nbsp; {contactNumber}</p>
        <a className="textlink" href={base + "planner/"}>
          Build a detailed inquiry <ArrowRight size={17} />
        </a>
      </div>
      <div className="questions">
        <fieldset>
          <legend>What can we help with?</legend>
          <div className="row">
            {topics.map(([title], i) => (
              <button
                key={title}
                className="option"
                aria-pressed={topic === i}
                onClick={() => choose(i)}
              >
                {title}
              </button>
            ))}
          </div>
        </fieldset>
        <label>
          Trek
          <select value={trip} onChange={(e) => pick(e.target.value)}>
            <option value="">Still deciding</option>
            {treks.map((t) => (
              <option key={t.id}>{t.name}</option>
            ))}
          </select>
        </label>
        <label>
          Your question (optional)
          <textarea
            rows={3}
            maxLength={850}
            value={message}
            onChange={(e) => update(e.target.value)}
            placeholder="Include any dates or details that would help us answer."
          />
        </label>
        <WhatsApp label="Open WhatsApp draft" message={body} />
        <small>
          Review the message and tap Send in WhatsApp. Please leave out
          sensitive information.
        </small>
      </div>
    </section>
  );
}
