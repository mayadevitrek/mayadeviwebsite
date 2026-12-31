import { ArrowUpRight, MapPin } from "lucide-react";
import { greeting, whatsAppUrl } from "../data/inquiry";
import { photos } from "../data/photographs";
import { Action, base, Label, Picture } from "./common";

const reasons = [
  {
    title: "Local advice",
    copy: "Ask our team in Nepal how the monsoon changes a trail or which village makes a good stop for the night.",
    link: "Ask on WhatsApp",
    href: whatsAppUrl(
      greeting +
        "\nCould you help me choose a route and season for my trek in Nepal?",
    ),
    sketch: (
      <>
        <circle className="trailSun" cx="107" cy="26" r="14" />
        <path d="M6 54 25 36l8 3 19-19 19 18 9-7 17 15 7-5 9 6 13-14 20 21M38 34l14-14-3 11 6-3 5 6M91 58q25-13 53 6" />
        <path d="M24 66V47l19-13h34l17 13H58L43 34M58 47v19M87 47v19M33 66V52h12v14M64 53h6v6h-6zM75 53h6v6h-6zM20 47h38M43 40v5M31 56h-7" />
        <path d="M115 68V24m-38 9q21 10 38-7M15 67q22-3 46 0t52 0l24 2M52 74h46m-56 0h3" />
        <path
          className="trailFlags"
          d="m81 35 6 1-2 7-5-2zm10 1 6-1v7l-6 1zm10-2 6-3 2 6-6 3z"
        />
      </>
    ),
  },
  {
    title: "A trek at your pace",
    copy: "Tell us how long you like to walk each day and what you’d stop for. We’ll help you choose a route that fits your group.",
    link: "Find Your Perfect Trek",
    href: base + "finder/",
    sketch: (
      <>
        <circle className="trailSun" cx="52" cy="25" r="12" />
        <path d="M6 49 32 30l11 8 6-4 17 9 25-25 9 8 6-2 19 17 6-3 15 11M78 31l13-13-3 11 6-4 4 6 8-7M21 58q21-15 52-13 36 0 65 20M11 67q14-7 31-8M108 69l23 3M18 73l22-3" />
        <path d="M40 63V40l-9 14 5-1-7 9 11-3 11 3-7-9 5 1-9-14M23 66V50l-7 12 7-2 6 2M119 51V34l-8 14 8-2 7 2" />
        <path
          className="trailPath"
          d="M73 45c-39 10 47 5 18 15-12 4-35 3-45 15h25c-2-6 12-7 25-12 35-14-55-7-23-18Z"
        />
      </>
    ),
  },
  {
    title: "Time to acclimatize",
    copy: "Where you sleep matters at altitude. We’ll talk through the climbs, overnight stops and rest days on your route.",
    link: "Safety & Preparation",
    href: base + "safety/",
    sketch: (
      <>
        <circle className="trailSun" cx="100" cy="30" r="18" />
        <path d="m6 65 30-34 5 5 8-3 7 9 20-32 9 14 6 2 17 22 7-8 6 4 4-3 21 24M23 46l13-15-3 14 8-9 4 6M56 42 39 62M76 10l-5 24 6-4-1 9 9-15m-14 10-9 14 7-3-7 11M88 35l5 12-7-5 4 11m18-5 12 14M24 64l19-15 5 2m47 7 6-5 12 10" />
        <path d="M9 71q16-2 27-7l15 3 27-11 32 12 16-3 13 5M52 73l23-8 19 7M4 22h15m-6-6h20M122 26h18m-12 5h6" />
      </>
    ),
  },
];

export function HomeCompany() {
  const photo = photos[46];
  return (
    <>
      <section
        id="why-us"
        className="wrap section homeReasons"
        aria-labelledby="why-title"
      >
        <h2 id="why-title">Why us?</h2>
        <ul>
          {reasons.map(({ title, copy, link, href, sketch }) => (
            <li key={title}>
              <svg
                viewBox="0 0 152 86"
                aria-hidden="true"
                className="reasonSketch"
              >
                {sketch}
              </svg>
              <h3>{title}</h3>
              <p>{copy}</p>
              <a
                className="textlink"
                href={href}
                target={
                  href.startsWith("https://wa.me/") ? "_blank" : undefined
                }
                rel="noopener"
              >
                {link} <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section
        id="about-us"
        className="homeAbout sand section"
        aria-labelledby="about-title"
      >
        <div className="wrap">
          <figure>
            <Picture
              id="sanctuary/compact/46"
              alt="Trekkers gathered on a lodge terrace beneath the mountains in Chhomrong"
            />
            <figcaption>
              <span>
                <MapPin size={15} aria-hidden="true" />
                Chhomrong, Nepal
              </span>
              <span translate="no">
                <a href={photo.source} title={photo.title}>
                  {photo.author}
                </a>
                {" · "}
                <a href={photo.terms}>{photo.license}</a>
              </span>
            </figcaption>
          </figure>
          <div>
            <Label>Maya Devi Trekking</Label>
            <h2 id="about-title">About Us</h2>
            <p>
              We’re based in Nepal. We help you plan treks from the forests of
              Langtang to the high passes of Manaslu.
            </p>
            <p>
              For us, breakfast on a lodge terrace in Chhomrong is as much a
              part of the trek as reaching Annapurna Base Camp. What would you
              like to make time for along the way?
            </p>
            <Action to="about/" style="green">
              More about us
            </Action>
          </div>
        </div>
      </section>
    </>
  );
}
