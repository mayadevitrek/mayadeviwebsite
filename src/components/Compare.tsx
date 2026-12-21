import { useState } from "react";
import { ArrowUpRight, Check, Link2, Plus } from "lucide-react";
import {
  treks,
  altitude,
  height,
  months,
  season,
  url,
  type Trek,
} from "../data/treks";
import { greeting } from "../data/inquiry";
import { profilePoints } from "../data/relief";
import { base, Picture, useList, useQuery } from "./common";
import { quote } from "./Cards";
import { WhatsApp } from "./WhatsApp";
const rows: [string, (t: Trek) => string][] = [
  ["Duration", (t) => t.stages.length + " days"],
  ["Sample high point", (t) => altitude(height(t))],
  ["Difficulty", (t) => t.level],
  ["Typical months", season],
  ["Region", (t) => t.region],
  ["Journey", (t) => t.intro],
  ["Getting there", (t) => t.access],
  ["Price", quote],
];

function Silhouette({ t }: { t: Trek }) {
  const outline = profilePoints(t, 5500);
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="silhouette"
    >
      <polygon
        fill="#c4dad1"
        points={[
          [outline[0][0], 100],
          ...outline,
          [outline[outline.length - 1][0], 100],
        ].join(" ")}
      />
      <polyline
        stroke="#2b5f51"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        fill="none"
        points={outline.join(" ")}
      />
    </svg>
  );
}
export default function Compare() {
  const { items, toggle } = useList("compare");
  const query = useQuery("trips");
  // A link opens a separate shortlist. Only edits to the visitor's own list sync to storage.
  const [edited, update] = useState<string[] | null>(null);
  const [share, feedback] = useState("");
  const ids = query ? (edited ?? query.split(",")) : items;
  const list = treks.filter((t) => ids.includes(t.id)).slice(0, 3);
  const shared = months.filter((_, i) =>
    list.every((t) => t.months.includes(i + 1)),
  );
  function choose(t: Trek, active: boolean) {
    feedback("");
    if (!query) {
      toggle(t.id);
      return;
    }
    const next = active ? list.filter((i) => i !== t) : [...list, t];
    const selection = next.map((t) => t.id);
    update(selection);
    history.replaceState(
      null,
      "",
      location.pathname + "?trips=" + (selection.join(",") || "none"),
    );
  }
  async function copy() {
    const link =
      location.origin +
      location.pathname +
      "?trips=" +
      list.map((t) => t.id).join(",");
    try {
      await navigator.clipboard.writeText(link);
      feedback("Link copied");
    } catch {
      feedback(link);
    }
  }
  return (
    <div className="comparePage">
      <div className="row justify-between">
        <h2>Choose up to three</h2>
        {query && (
          <a className="textlink" href={base + "compare/"}>
            Back to my shortlist <ArrowUpRight size={17} />
          </a>
        )}
      </div>
      <div className="compareChoices">
        {treks.map((t) => {
          const active = list.includes(t);
          return (
            <label key={t.id}>
              <input
                type="checkbox"
                checked={active}
                disabled={list.length >= 3 && !active}
                onChange={() => choose(t, active)}
              />
              <Picture id={t.id} />
              <span>{t.name}</span>
              {active ? <Check /> : <Plus />}
            </label>
          );
        })}
      </div>
      {list.length > 0 && (
        <>
          <div className="sharedMonths">
            <div>
              <h3>
                {list.length === 1
                  ? "Typical trekking months"
                  : "When the seasons overlap"}
              </h3>
              <p>
                {shared.length
                  ? shared.join(" · ")
                  : "No typical months in common."}{" "}
                &nbsp; <small>Check local conditions before booking.</small>
              </p>
            </div>
            <div className="calendarRow" aria-hidden>
              <span className="calendarNames">
                {list.map((t) => (
                  <i key={t.id}>
                    {t.id === "mustang" ? "Mustang" : t.name.split(" ")[0]}
                  </i>
                ))}
              </span>
              {months.map((m, i) => (
                <span key={m} className={shared.includes(m) ? "best" : ""}>
                  {m[0]}
                  <span className="monthRest">{m.slice(1)}</span>
                  <span>
                    {list.map((t) => (
                      <i
                        key={t.id}
                        className={t.months.includes(i + 1) ? "on" : ""}
                      />
                    ))}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <div className="row shareActions">
            <WhatsApp
              label="Ask about these treks"
              message={
                greeting +
                "\nI’m comparing " +
                list.map((t) => t.name).join(", ") +
                ". Could you help me choose and share your prices?"
              }
            />
            <button className="option" onClick={copy}>
              <Link2 size={17} />
              Copy comparison link
            </button>
            <span role="status">{share}</span>
          </div>
          <div
            className="compareSheet"
            role="region"
            tabIndex={0}
            aria-label="Trip comparison"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">
                    Sample trips
                    <small>
                      Waypoint elevations on a common scale, up to 5,500 m
                    </small>
                  </th>
                  {list.map((t) => (
                    <th key={t.id} scope="col">
                      <a href={base + url(t)}>
                        {t.name} <ArrowUpRight size={19} />
                      </a>
                      <Silhouette t={t} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, display]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {list.map((t) => (
                      <td key={t.id}>{display(t)}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row">Next step</th>
                  {list.map((t) => (
                    <td key={t.id}>
                      <a
                        className="textlink"
                        href={base + "planner/?trek=" + t.id}
                      >
                        Plan this trek <ArrowUpRight size={16} />
                      </a>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
      {!list.length && (
        <p>
          Pick a route to see the daily elevations. Add another to find months
          that suit both treks.
        </p>
      )}
    </div>
  );
}
