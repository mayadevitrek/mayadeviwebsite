import { useEffect, useRef } from "react";
import Hero from "../components/Hero";
import { End } from "../components/Layout";
import { Action, Label, Picture } from "../components/common";
import { Card } from "../components/Cards";
import { Explorer } from "../components/Route";
import { Finder } from "./Discover";
import { treks } from "../data/treks";
export default function Home() {
  const journey = useRef<HTMLElement>(null);
  useEffect(() => {
    let revert: (() => void) | undefined;
    const el = journey.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          observer.disconnect();
          Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
            ([{ gsap }, { ScrollTrigger }]) => {
              if (!el.isConnected) return;
              gsap.registerPlugin(ScrollTrigger);
              const context = gsap.context(() => {
                gsap.fromTo(
                  "img",
                  { scale: 1.18 },
                  {
                    scale: 1,
                    scrollTrigger: {
                      trigger: el,
                      start: "top bottom",
                      end: "bottom top",
                      scrub: true,
                    },
                  },
                );
                gsap.from("h2", {
                  y: 24,
                  scrollTrigger: {
                    trigger: el,
                    start: "top bottom",
                    end: "center center",
                    scrub: true,
                  },
                });
              }, el);
              revert = () => context.revert();
            },
          );
        }
      },
      { rootMargin: "100px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      revert?.();
    };
  }, []);
  return (
    <>
      <Hero />
      <section id="journey" ref={journey} className="wrap section split story">
        <div>
          <Label>Journey into Nepal</Label>
          <h2>
            From village paths
            <br />
            to the high <em>Himalayas.</em>
          </h2>
          <p>
            In the morning, the trail belongs to schoolchildren and mule trains.
            By afternoon, a bend in the path can bring a wall of snow into view.
            In between, there’s time for tea.
          </p>
          <Action style="green" to="guide/">
            Discover Nepal
          </Action>
        </div>
        <Picture id="namche" />
      </section>
      <section className="dark section">
        <div className="wrap">
          <Explorer />
        </div>
      </section>
      <section className="wrap section">
        <Label>Six ways into the mountains</Label>
        <div className="row justify-between mb-10">
          <h2>Signature expeditions</h2>
          <Action style="green" to="treks/">
            All Treks
          </Action>
        </div>
        <div className="cards">
          {treks.map((t) => (
            <Card t={t} key={t.id} />
          ))}
        </div>
        <p className="note">
          Sample durations and elevations. Confirm details and prices with the
          team.
        </p>
      </section>
      <section className="sand section">
        <div className="wrap">
          <Label>Choose your trail</Label>
          <h2 className="mb-8">Find your perfect trek</h2>
          <Finder />
        </div>
      </section>
      <section className="wrap section split story">
        <Picture id="monastery" />
        <div>
          <Label>More than mountains</Label>
          <h2>The rhythm of a village.</h2>
          <p>
            Prayer wheels turn beneath a monastery roof. In the lodge kitchen, a
            pot of lentils simmers for dal bhat. Walk with a local guide, learn
            how to pass a mani wall and ask before lifting your camera.
          </p>
          <Action to="blog/" style="green">
            Read the Journal
          </Action>
        </div>
      </section>
      <section className="wrap duo section">
        <div>
          <Label>Why Maya Devi Trekking</Label>
          <h3>Start with a conversation.</h3>
          <p>
            Bring your questions about guides, local lodges, acclimatization and
            the pace that works for your group. Build your inquiry around what
            matters to you.
          </p>
          <Action to="about/" style="green">
            About Us
          </Action>
        </div>
        <div>
          <Label>Traveler stories</Label>
          <h3>From the trail.</h3>
          <p>
            Verified traveler accounts are still to come. For now, take a look
            at illustrated scenes from the valleys and high passes of Nepal.
          </p>
          <Action to="gallery/" style="green">
            View Gallery
          </Action>
        </div>
      </section>
      <End />
    </>
  );
}
