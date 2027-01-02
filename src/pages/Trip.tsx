import { trailPhotos } from "../data/trailPhotos";
import { lazy, useRef, useState } from "react";
import { highlights } from "../data/photographs";
import { chapters } from "../data/chapters";
import { TripGuide, Itinerary } from "../components/TripGuide";
import { WhatsApp } from "../components/WhatsApp";
import { trekMessage } from "../data/inquiry";
import { Action, Label, Accordion, useQuery } from "../components/common";
import { Card } from "../components/Cards";
import { Route, Explorer } from "../components/Route";
import { Atlas } from "../components/Atlas";
import { Gallery, Packing } from "../components/Extras";
import { months, treks, byId, type Trek } from "../data/treks";
import { guides } from "../data/content";
const SanctuaryStory = lazy(() => import("../components/SanctuaryStory"));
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
  const [selected, pick] = useState(0);
  const walk = useRef<(day: number) => void>(null);
  if (!t)
    return (
      <section className="wrap section">
        {path === "explorer" ? (
          <>
            <Explorer />
            <div className="mt-16">
              <h2 className="mb-6">View all of Nepal</h2>
              <Atlas list={treks} />
            </div>
          </>
        ) : (
          <Expedition />
        )}
      </section>
    );
  const onWalk =
    t.id === "annapurna" ? (day: number) => walk.current?.(day) : undefined;
  const photos = trailPhotos[t.id];
  const selectedMonth = months[selected - 1];
  const related = treks
    .filter((i) => i !== t)
    .sort(
      (a, b) =>
        Number(b.scenery === t.scenery) - Number(a.scenery === t.scenery),
    )
    .slice(0, 3);
  return (
    <>
      <TripGuide onWalk={onWalk} t={t} selected={selected} pick={pick} />
      <div className="wrap trekBody">
        <section id="route" className="section">
          <Itinerary t={t} />
          <Route
            highlights={onWalk ? highlights : undefined}
            onWalk={onWalk}
            t={t}
          />
        </section>
      </div>
      {onWalk && <SanctuaryStory trek={t} ref={walk} />}
      <div className="wrap trekBody">
        <section id="gallery">
          <Label>Life on the trail</Label>
          {photos ? (
            <Gallery
              images={[
                ...photos.map((_, i) => `${t.id === "mustang" ? "" : "trails/"}${t.id}/${i + 1}`),
                ...(onWalk ? highlights : []),
              ]}
              captions={[
                ...photos,
                ...(onWalk ? t.stages.map(([place]) => place) : []),
              ]}
            />
          ) : (
            <Gallery images={chapters[t.id].map((c) => c[1])} />
          )}
        </section>
        <section id="essentials" className="section split">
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
          <div id="packing">
            <Packing trip={t} />
          </div>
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
        <span>{t.name}</span>
        <WhatsApp
          label="WhatsApp"
          style="ghost"
          message={trekMessage(t.name, selectedMonth)}
        />
        <Action
          to={
            "planner/?trek=" +
            t.id +
            (selectedMonth ? "&month=" + selectedMonth : "")
          }
        >
          Plan This Trek
        </Action>
      </div>
    </>
  );
}
