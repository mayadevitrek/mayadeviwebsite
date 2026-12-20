import { WhatsApp } from "../components/WhatsApp";
import { greeting, preferenceMessage, whatsAppUrl } from "../data/inquiry";
import { fromQuery, catalogQuery } from "../data/filter";
import { MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { LayoutGrid, List, Map as MapIcon, Search } from "lucide-react";
import { Action, base, Label, useList, useQuery } from "../components/common";
import { Card, quote } from "../components/Cards";
import {
  treks,
  height,
  altitude,
  months,
  season,
  url,
  type Trek,
} from "../data/treks";
import { blank, match, recommend, type Answers } from "../data/filter";
import { Atlas } from "../components/Atlas";
const values = (key: keyof Trek) =>
  Array.from(new Set(treks.map((t) => String(t[key]))));
const fields: Record<keyof Answers, [string, string[]?]> = {
  region: ["Region", values("region")],
  days: ["Days available"],
  level: ["Difficulty", values("level")],
  altitude: ["Altitude limit (m)"],
  month: ["Travel month", months],
  budget: ["Budget per person (USD)"],
  type: ["Trek type", values("type")],
  scenery: ["Preferred scenery", values("scenery")],
  experience: ["Experience", ["First trek", "Some trekking", "Experienced"]],
};
export function Filters({
  a,
  set,
  finder = false,
}: {
  a: Answers;
  set: (a: Answers) => void;
  finder?: boolean;
}) {
  const keys: (keyof Answers)[] = finder
    ? ["days", "experience", "level", "scenery", "month", "altitude", "budget"]
    : ["region", "days", "level", "altitude", "month", "budget", "type"];
  return (
    <div className="fields">
      {keys.map((k) => {
        const [label, options] = fields[k];
        const change = (v: string) => set({ ...a, [k]: v });
        return (
          <label key={k}>
            {label}
            {options ? (
              <select value={a[k]} onChange={(e) => change(e.target.value)}>
                <option value="">Any</option>
                {options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                min="1"
                value={a[k]}
                onChange={(e) => change(e.target.value)}
                placeholder="Any"
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
export function Finder() {
  const [a, set] = useState(blank),
    [show, toggle] = useState(false);
  const picks = recommend(a).slice(0, 3);
  const message = preferenceMessage(
    a,
    picks.map(({ t }) => t.name),
  );
  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          toggle(true);
          if (
            (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
            "whatsapp"
          ) {
            window.open(whatsAppUrl(message), "_blank", "noopener,noreferrer");
          }
        }}
      >
        <Filters
          a={a}
          set={(v) => {
            toggle(false);
            set(v);
          }}
          finder
        />
        <p className="note">
          We filter by days, month, difficulty and altitude. Scenery counts for
          two points and experience for one. Unpriced trips need a quote. This
          cannot assess fitness or altitude safety.
        </p>
        <div className="row">
          <button value="whatsapp" className="btn chat">
            <MessageCircle size={19} />
            Ask on WhatsApp
          </button>
          <button className="btn green" value="match">
            Find My Trek
          </button>
          <button
            type="button"
            className="underline"
            onClick={() => {
              set(blank);
              toggle(false);
            }}
          >
            Reset
          </button>
        </div>
        <small className="block mt-4">
          WhatsApp opens a draft with your answers and matches. Tap Send there
          to ask our team.
        </small>
      </form>
      <div aria-live="polite">
        {show &&
          (picks.length ? (
            <div className="cards mt-10">
              {picks.map(({ t, reasons }) => (
                <div key={t.id}>
                  <p>
                    {reasons.join(" · ") || "Open match with your preferences"}
                  </p>
                  <Card t={t} />
                </div>
              ))}
            </div>
          ) : (
            <p>
              No trek matches those limits. Try another month or ask about a
              custom journey.
            </p>
          ))}
      </div>
    </div>
  );
}
function Compare() {
  const { items, toggle } = useList("compare");
  const list = treks.filter((t) => items.includes(t.id));
  const rows: [string, (t: Trek) => string][] = [
    ["Duration", (t) => t.stages.length + " days"],
    ["Sample high point", (t) => altitude(height(t))],
    ["Difficulty", (t) => t.level],
    ["Season", season],
    ["Region", (t) => t.region],
    ["Journey", (t) => t.intro],
    ["Price", quote],
  ];
  return (
    <>
      <h2>Choose up to three</h2>
      <div className="row my-8">
        {treks.map((t) => (
          <label className="option" key={t.id}>
            <input
              type="checkbox"
              checked={items.includes(t.id)}
              disabled={list.length >= 3 && !items.includes(t.id)}
              onChange={() => toggle(t.id)}
            />{" "}
            {t.name}
          </label>
        ))}
      </div>
      {list.length > 0 && (
        <WhatsApp
          style="mb-6"
          label="Ask about these treks"
          message={
            greeting +
            "\nI’m comparing " +
            list.map((t) => t.name).join(", ") +
            ". Could you help me choose and share your prices?"
          }
        />
      )}
      {list.length > 0 && (
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Sample trips</th>
                {list.map((t) => (
                  <th key={t.id}>
                    <a className="underline" href={base + url(t)}>
                      {t.name}
                    </a>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, display]) => (
                <tr key={label}>
                  <th>{label}</th>
                  {list.map((t) => (
                    <td key={t.id}>{display(t)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
function Catalog({ saved }: { saved: boolean }) {
  const [q, search] = useState(""),
    [a, set] = useState(blank),
    [sort, order] = useState("Featured"),
    [mode, view] = useState("Grid");
  const savedIds = useList("saved"),
    compare = useList("compare");
  const focus = useQuery("search");
  useEffect(() => set(fromQuery(location.search)), []);
  const applyFilters = (next: Answers) => {
    set(next);
    const query = catalogQuery(next);
    history.replaceState(
      null,
      "",
      location.pathname + (query ? "?" + query : ""),
    );
  };
  const results = match(a, q).filter(
    (t) => !saved || savedIds.items.includes(t.id),
  );
  if (sort === "Shortest first")
    results.sort((a, b) => a.stages.length - b.stages.length);
  if (sort === "Lowest first") results.sort((a, b) => height(a) - height(b));
  if (sort === "Name") results.sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <div className="row justify-between mb-6">
        <label className="search">
          <Search size={19} />
          <input
            ref={(el) => {
              if (el && focus && !q && document.activeElement === document.body)
                el.focus();
            }}
            aria-label="Search treks"
            placeholder="Search by trek, region or peak"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <div className="row">
          <a className="underline" href={base + "finder/"}>
            Help me choose
          </a>
          <Action to="compare/" style="green">
            Compare ({compare.items.length}/3)
          </Action>
        </div>
      </div>
      <Filters a={a} set={applyFilters} />
      <div className="row justify-between my-6">
        <small>
          Sample trips and approximate heights. Ask for a quote to confirm your
          budget.
        </small>
        <WhatsApp
          label="Send preferences on WhatsApp"
          message={preferenceMessage(
            a,
            results.map((t) => t.name),
            q,
            false,
          )}
        />
      </div>
      <div className="row justify-between border-y border-black/20 py-4 mb-9">
        <div className="row">
          <b aria-live="polite">{results.length} treks</b>
          <button
            className="underline"
            onClick={() => {
              applyFilters(blank);
              search("");
              order("Featured");
            }}
          >
            Clear filters
          </button>
        </div>
        <div className="row">
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => order(e.target.value)}
          >
            {["Featured", "Shortest first", "Lowest first", "Name"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {Object.entries({ Grid: LayoutGrid, List, Map: MapIcon }).map(
            ([key, Icon]) => (
              <button
                key={key}
                className="view"
                aria-pressed={mode === key}
                aria-label={key + " view"}
                onClick={() => view(key)}
              >
                <Icon size={20} />
              </button>
            ),
          )}
        </div>
      </div>
      {!results.length ? (
        <>
          <p>
            {saved
              ? "No saved treks to display. Use the heart on a trek to keep it here."
              : "No results. Clear the filters or try a different season."}
          </p>
          <Action to={saved ? "treks/" : "planner/"}>
            {saved ? "Explore Treks" : "Plan a custom trip"}
          </Action>
        </>
      ) : mode === "Map" ? (
        <Atlas list={results} />
      ) : (
        <div className={mode === "Grid" ? "cards" : "list"}>
          {results.map((t) => (
            <Card t={t} key={t.id} compare />
          ))}
        </div>
      )}
      {compare.items.length > 0 && (
        <div className="compareTray">
          <span>{compare.items.length} of 3 selected</span>
          <Action to="compare/">Compare treks</Action>
        </div>
      )}
    </>
  );
}
export default function Discover({ path }: { path: string }) {
  return (
    <section className="wrap section">
      <Label>
        <h2 className="smalltitle">Choose your route</h2>
      </Label>
      {path === "finder" ? (
        <Finder />
      ) : path === "compare" ? (
        <Compare />
      ) : (
        <Catalog saved={path === "saved"} />
      )}
    </section>
  );
}
