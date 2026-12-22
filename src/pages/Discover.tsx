import { translate } from "../i18n";
import { WhatsApp } from "../components/WhatsApp";
import Compare from "../components/Compare";
import { preferenceMessage, whatsAppUrl } from "../data/inquiry";
import { fromQuery, catalogQuery } from "../data/filter";
import { MessageCircle, SlidersHorizontal, X, Check, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import { LayoutGrid, List, Map as MapIcon, Search } from "lucide-react";
import {
  Action,
  base,
  Label,
  Picture,
  useList,
  useQuery,
} from "../components/common";
import { Card } from "../components/Cards";
import { treks, height, months, type Trek } from "../data/treks";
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
  keys,
}: {
  a: Answers;
  set: (a: Answers) => void;
  keys: (keyof Answers)[];
}) {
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
const preferences = [
  ["Peaks", "annapurna"],
  ["Villages", "namche"],
  ["Lakes", "gokyo"],
  ["Desert", "mustang"],
];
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
        className="matchForm"
        onSubmit={(e) => {
          e.preventDefault();
          toggle(true);
          if (
            (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
            "whatsapp"
          ) {
            window.open(whatsAppUrl(message), "_blank", "noopener,noreferrer");
          } else
            requestAnimationFrame(() =>
              document.getElementById("suggestions")?.focus(),
            );
        }}
      >
        <fieldset>
          <legend>Which landscape draws you in?</legend>
          <div className="matchScenery">
            {preferences.map(([label, image]) => {
              const active = a.scenery === label;
              return (
                <button
                  type="button"
                  key={label}
                  aria-label={label}
                  aria-pressed={active}
                  onClick={() => {
                    toggle(false);
                    set({ ...a, scenery: active ? "" : label });
                  }}
                >
                  <Picture id={image} />
                  <span>{label}</span>
                  {active ? <Check size={17} /> : <Plus size={17} />}
                </button>
              );
            })}
          </div>
        </fieldset>
        <Filters
          a={a}
          set={(v) => {
            toggle(false);
            set(v);
          }}
          keys={["days", "month", "experience", "level", "altitude", "budget"]}
        />
        <details className="matchNote">
          <summary>How we choose your matches</summary>
          <p>
            We filter by days, month, difficulty and altitude. Scenery counts
            for two points and experience for one. Ask for a quote to check your
            budget. This tool cannot assess fitness or altitude safety.
          </p>
        </details>
        <div className="row">
          <button className="btn" value="match">
            Find My Trek
          </button>
          <button value="whatsapp" className="btn chat">
            <MessageCircle size={19} />
            Ask on WhatsApp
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
      <div id="suggestions" tabIndex={-1} aria-live="polite">
        {show &&
          (picks.length ? (
            <>
              <div className="row justify-between">
                <h2>
                  {picks.length === 1 ? "Your closest match" : "Your shortlist"}
                </h2>
                {picks.length > 1 && (
                  <Action
                    to={
                      "compare/?trips=" + picks.map(({ t }) => t.id).join(",")
                    }
                    style="green"
                  >
                    Compare these treks
                  </Action>
                )}
              </div>
              <div className="cards mt-6">
                {picks.map(({ t, reasons }) => (
                  <div key={t.id}>
                    <p>
                      {reasons.map(translate).join(" · ") ||
                        "Open match with your preferences"}
                    </p>
                    <Card t={t} />
                  </div>
                ))}
              </div>
            </>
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
function Catalog({ saved }: { saved: boolean }) {
  const [q, search] = useState(""),
    [a, set] = useState(blank),
    [expanded, expand] = useState(false),
    [sort, order] = useState("Featured"),
    [mode, view] = useState("Grid");
  const savedIds = useList("saved"),
    compare = useList("compare");
  const focus = useQuery("search");
  const extras: (keyof Answers)[] = [
    "days",
    "level",
    "month",
    "altitude",
    "budget",
    "type",
  ];
  const active = extras.filter((k) => a[k]);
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
  const results = match(a, q, translate).filter(
    (t) => !saved || savedIds.items.includes(t.id),
  );
  if (sort === "Shortest first")
    results.sort((a, b) => a.stages.length - b.stages.length);
  if (sort === "Lowest first") results.sort((a, b) => height(a) - height(b));
  if (sort === "Name") results.sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <h2 className="sr-only">Search and filter treks</h2>
      <div className="catalogTools">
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
        <Filters a={a} set={applyFilters} keys={["region"]} />
        <button
          className="option filtersToggle"
          aria-expanded={expanded}
          aria-controls="refine"
          onClick={() => expand(!expanded)}
        >
          <SlidersHorizontal size={18} />
          Filters{active.length > 0 && " (" + active.length + ")"}
        </button>
        <Action to="compare/" style="green">
          Compare ({compare.items.length}/3)
        </Action>
      </div>
      <div id="refine" hidden={!expanded}>
        <Filters a={a} set={applyFilters} keys={extras} />
      </div>
      {!expanded && active.length > 0 && (
        <div className="row mt-4">
          {active.map((k) => (
            <button
              className="filterTag"
              key={k}
              onClick={() => applyFilters({ ...a, [k]: "" })}
            >
              {fields[k][0]} · {a[k]} <X size={13} />
            </button>
          ))}
        </div>
      )}
      <div className="row justify-between catalogHelp">
        <a className="underline" href={base + "finder/"}>
          Help me choose
        </a>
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
      <div className="row justify-between catalogSort">
        <div className="row">
          <b aria-live="polite">
            {results.length} {results.length === 1 ? "trek" : "treks"}
          </b>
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
          {results.map((t, i) => (
            <Card t={t} key={t.id} compare priority={i === 0} />
          ))}
        </div>
      )}
      <small className="block mt-6">
        Sample trips and approximate heights. Ask for a quote to confirm your
        budget.
      </small>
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
    <section className="wrap section discover">
      {path === "finder" && <Label>Choose your route</Label>}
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
