import { useEffect, useState, useRef } from "react";
import {
  Search,
  Heart,
  ChevronDown,
  Menu,
  X,
  ArrowUpRight,
  MapPin,
} from "lucide-react";
import { base, Action, Picture, useList } from "./common";
import { treks, url } from "../data/treks";
import { titles } from "../data/content";
const groups: Record<string, string[]> = {
  Treks: ["treks", "finder", "compare", "upcoming", "past", "expedition"],
  "Travel Guide": ["guide", "essentials", "safety", "faq", "blog"],
  "About Us": ["about", "team", "stories", "gallery", "contact"],
};
function Logo() {
  return (
    <a className="logo" href={base}>
      <img src={base + "mark.svg"} alt="" />
      <span>
        Maya Devi<small>Trekking</small>
      </span>
    </a>
  );
}
function Links({ group }: { group: string }) {
  return (
    <div className="links">
      {groups[group].map((i) => (
        <a key={i} href={base + i + "/"}>
          {titles[i]}
        </a>
      ))}
    </div>
  );
}
export function Header() {
  const [menu, setMenu] = useState(""),
    [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const saved = useList("saved");
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    const close = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setMenu("");
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu("");
        header.current
          ?.querySelector<HTMLButtonElement>("[aria-expanded=true]")
          ?.focus();
      }
    };
    update();
    window.addEventListener("scroll", update);
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", update);
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", key);
    };
  }, []);
  function dropdown(name: string) {
    return (
      <div>
        <button
          className="flex items-center gap-1.5"
          aria-expanded={menu === name}
          onClick={() => setMenu(menu === name ? "" : name)}
        >
          {name}
          <ChevronDown size={14} />
        </button>
        {menu === name && (
          <div className="mega">
            <Links group={name} />
            {name === "Treks" && (
              <div className="links">
                {treks.map((t) => (
                  <a href={base + url(t)} key={t.id}>
                    {t.name}
                  </a>
                ))}
              </div>
            )}
            <Picture
              id={
                name === "Treks"
                  ? "annapurna"
                  : name === "Travel Guide"
                    ? "namche"
                    : "monastery"
              }
            />
          </div>
        )}
      </div>
    );
  }
  return (
    <header ref={header} className={scrolled || menu ? "solid" : ""}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Logo />
      <nav>
        {dropdown("Treks")}
        <a href={base + "explorer/"}>Himalayan Explorer</a>
        {dropdown("Travel Guide")}
        {dropdown("About Us")}
      </nav>
      <div className="tools">
        <a href={base + "treks/?search=1"} aria-label="Search treks">
          <Search />
        </a>
        <a className="relative" aria-label="Saved treks" href={base + "saved/"}>
          <Heart />
          {saved.items.length > 0 && <i />}
        </a>
        <span className="divider" />
        <Action to="planner/">Plan Your Trek</Action>
        <button
          className="mobile"
          aria-label="Menu"
          aria-expanded={menu === "mobile"}
          onClick={() => setMenu(menu ? "" : "mobile")}
        >
          {menu === "mobile" ? <X /> : <Menu />}
        </button>
      </div>
      {menu === "mobile" && (
        <div className="mobilemenu">
          <Action to="planner/">Plan Your Trek</Action>
          <a href={base + "explorer/"}>Himalayan Explorer</a>
          {Object.keys(groups).map((name) => (
            <Links key={name} group={name} />
          ))}
        </div>
      )}
    </header>
  );
}
export function Banner({
  title,
  path,
  image,
}: {
  title: string;
  path: string;
  image: string;
}) {
  const parent = path.includes("/") ? path.split("/")[0] : "";
  return (
    <div className="banner">
      <Picture priority id={image} />
      <div className="wrap">
        <div className="crumb">
          <a href={base}>Home</a> /{" "}
          {parent && (
            <>
              <a href={base + parent + "/"}>{titles[parent]}</a> /{" "}
            </>
          )}
          {title}
        </div>
        <h1>{title}</h1>
      </div>
    </div>
  );
}
export function End() {
  return (
    <section className="ending">
      <Picture id="annapurna" />
      <div>
        <h2>The mountains are calling.</h2>
        <p>
          Let us help you discover the Himalayan journey that feels right for
          you.
        </p>
        <div className="row justify-center">
          <Action to="planner/">Plan My Trek</Action>
          <Action style="ghost" to="contact/">
            Talk to a Local Guide
          </Action>
        </div>
      </div>
    </section>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footergrid">
          <div>
            <Logo />
            <p className="flex gap-2 items-center">
              <MapPin size={16} />
              Nepal
            </p>
            <a className="flex items-center gap-2" href={base + "planner/"}>
              Plan your trek <ArrowUpRight size={16} />
            </a>
          </div>
          {Object.keys(groups).map((name) => (
            <div key={name}>
              <b>{name}</b>
              <Links group={name} />
            </div>
          ))}
        </div>
        <div className="fine">
          Maya Devi Trekking · Preview with AI-generated illustrations and
          sample itineraries.
          <div className="flex gap-6">
            <a href={base + "privacy/"}>Privacy</a>
            <a href={base + "terms/"}>Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
