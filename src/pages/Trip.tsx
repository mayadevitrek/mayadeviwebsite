import { useState } from "react";
import { Action, Label, Accordion, base, useQuery } from "../components/common";
import { Card, Save, quote } from "../components/Cards";
import { Route, Explorer } from "../components/Route";
import { Atlas } from "../components/Atlas";
import { Gallery, Packing } from "../components/Extras";
import {
  treks,
  season,
  height,
  altitude,
  byId,
  type Trek,
} from "../data/treks";
import { guides } from "../data/content";
function Expedition() {
  const id = useQuery("trek");
  const [choice, set] = useState("");
  const t = byId(choice || id) || treks[0];
  return (
    <>
      <label className="block mb-8">
        Select a journey
        <select value={t.id} onChange={(e) => set(e.target.value)}>
          {treks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </label>
      <Route key={t.id} t={t} />
    </>
  );
}
export default function Trip({ trek: t, path }: { trek?: Trek; path: string }) {
  if (!t)
    return (
      <section className="wrap section">
        {path === "explorer" ? (
          <>
            <Explorer />
            <div className="mt-16">
              <Atlas list={treks} />
            </div>
          </>
        ) : (
          <Expedition />
        )}
      </section>
    );
  const facts = [
    ["Sample duration", t.stages.length + " days"],
    ["High point", altitude(height(t))],
    ["Difficulty", t.level],
    ["Typical months", season(t)],
    ["Price", quote(t)],
  ];
  const related = treks
    .filter((i) => i !== t)
    .sort(
      (a, b) =>
        Number(b.scenery === t.scenery) - Number(a.scenery === t.scenery),
    )
    .slice(0, 3);
  return (
    <>
      <div className="wrap">
        <section className="section">
          <Label>
            {t.region} region · {t.type}
          </Label>
          <div className="row justify-between">
            <h2 className="max-w-5xl">{t.intro}</h2>
            <Save t={t} />
          </div>
          <dl className="facts">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p>
            Use these example stages to start planning. Confirm the route,
            acclimatization, travel days and current trail conditions directly
            before booking.
          </p>
          <Route t={t} />
        </section>
        <section>
          <Label>Life on the trail</Label>
          <Gallery
            images={[
              t.id,
              t.region === "Everest" ? "namche" : "monastery",
              t.region === "Everest" ? "hero" : "namche",
            ]}
          />
        </section>
        <section className="section split">
          <div>
            <h3>Trip essentials</h3>
            <Accordion
              rows={[
                [
                  "Getting there",
                  t.access +
                    ". Allow extra days for disruptions and confirm transfer arrangements.",
                ],
                [
                  "Permit checks",
                  "Check " +
                    t.permits +
                    " with the operator. Requirements and fees change.",
                ],
                [
                  "Accommodation and meals",
                  "Ask about teahouse rooms, bedding and meals at each stop. Options are limited at higher elevations. Confirm dietary needs before departure.",
                ],
                [
                  "Inclusions and exclusions",
                  "No inclusions are confirmed in this preview. Request an itemized quote covering guides, porters, permits, meals, lodging and transfers. Check exclusions for flights, insurance, rescue, tips and changes.",
                ],
                ...guides.safety,
                ...guides.faq,
              ]}
            />
          </div>
          <Packing trip={t} />
        </section>
        <section className="pb-16">
          <Label>Related treks</Label>
          <div className="cards">
            {related.map((t) => (
              <Card key={t.id} t={t} />
            ))}
          </div>
        </section>
      </div>
      <div className="stickybar">
        <a href={base + "expedition/?trek=" + t.id}>Virtual Expedition</a>
        <Action to={"planner/?trek=" + t.id}>Plan This Trek</Action>
      </div>
    </>
  );
}
