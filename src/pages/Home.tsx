import QuickSearch from "../components/QuickSearch";
import { WhatsApp } from "../components/WhatsApp";
import { posts } from "../data/content";
import { ArrowUpRight } from "lucide-react";
import { base } from "../components/common";
import { useEffect, useRef, useState } from "react";
import Hero from "../components/Hero";
import { End } from "../components/Layout";
import { Action, Label, Picture } from "../components/common";
import { Card } from "../components/Cards";
import { Explorer } from "../components/Route";
import { Finder } from "./Discover";
import { treks } from "../data/treks";
const collections = [
  "Signature treks",
  "Up to 10 days",
  "Above 5,000 m",
  "Village walks",
  "Lakes & desert",
];
export default function Home() {
  const [tab, choose] = useState(0);
  const featured = [
    treks.slice(0, 3),
    treks.filter((t) => t.stages.length <= 10),
    treks.filter((t) => t.stages.some((d) => d[1] > 5000)),
    treks.filter((t) => t.scenery === "Villages"),
    treks.filter((t) => t.scenery === "Lakes" || t.scenery === "Desert"),
  ][tab];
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
      <QuickSearch />
      <section className="wrap section featured" id="featured">
        <Label>Explore the Himalayas</Label>
        <div className="row justify-between">
          <h2>
            Find your <em>next trek.</em>
          </h2>
          <a className="textlink" href={base + "treks/"}>
            View all {treks.length} treks <ArrowUpRight size={19} />
          </a>
        </div>
        <div className="collections" role="group" aria-label="Trek collections">
          {collections.map((name, i) => (
            <button
              key={name}
              aria-pressed={i === tab}
              onClick={() => choose(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="cards" aria-live="polite">
          {featured.map((t) => (
            <Card key={t.id} t={t} />
          ))}
        </div>
        <small className="block mt-7">
          Sample itineraries. Ask our team about dates and pricing.
        </small>
      </section>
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
      <section className="wrap section journal">
        <Label>Trail journal</Label>
        <h2>
          Stories from <em>Nepal.</em>
        </h2>
        <div className="duo">
          {Object.entries(posts).map(([id, p]) => (
            <a href={base + "blog/" + id + "/"} key={id}>
              <Picture id={p.image} />
              <h3>
                {p.title}
                <ArrowUpRight />
              </h3>
            </a>
          ))}
        </div>
      </section>
      <section className="dark section">
        <div className="wrap split">
          <div>
            <Label>Why Maya Devi Trekking</Label>
            <h2>Start with a conversation.</h2>
          </div>
          <div>
            <p>
              When does the pass usually open? Which village is worth an extra
              night? Ask about local guides, rest days and the pace that suits
              your group.
            </p>
            <div className="row">
              <WhatsApp />
              <Action to="about/" style="ghost">
                About Us
              </Action>
            </div>
          </div>
        </div>
      </section>
      <End />
    </>
  );
}
