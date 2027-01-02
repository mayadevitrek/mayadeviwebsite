import { languages, locales, locale, chooseLanguage } from "../i18n";
import { greeting, whatsAppUrl } from "../data/inquiry";
import { WhatsApp } from "./WhatsApp";
import { useEffect, useState, useRef } from "react";
import {
  Search,
  Globe2,
  Check,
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
    <a className="logo" translate="no" href={base}>
      <img src={base + "mark.svg"} alt="" />
      <span translate="no">
        Maya Devi<small translate="no">Trekking</small>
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
  const [languageError, setLanguageError] = useState(false);
  const languageButton = useRef<HTMLButtonElement>(null);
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
      <div className="navigation">
        <nav>
          {dropdown("Treks")}
          <a href={base + "explorer/"}>Himalayan Explorer</a>
          {dropdown("Travel Guide")}
          {dropdown("About Us")}
        </nav>
        <div className="language">
          <button
            type="button"
            ref={languageButton}
            className="languageToggle"
            aria-label="Language"
            aria-expanded={menu === "language"}
            aria-controls="languages"
            onClick={() => {
              setMenu(menu === "language" ? "" : "language");
              setLanguageError(false);
            }}
          >
            <Globe2 size={18} />
            {locale.toUpperCase()}
            <ChevronDown size={14} />
          </button>
          <div id="languages" hidden={menu !== "language"}>
            {locales.map((code) => (
              <button
                key={code}
                lang={code}
                aria-pressed={code === locale}
                onClick={async () => {
                  try {
                    await chooseLanguage(code);
                    setMenu("");
                    languageButton.current?.focus();
                  } catch {
                    setLanguageError(true);
                  }
                }}
              >
                {languages[code]}
                {code === locale && <Check size={17} />}
              </button>
            ))}
            {languageError && (
              <p role="alert">Could not load language. Try again.</p>
            )}
          </div>
        </div>
      </div>
      <div className="tools">
        <a href={base + "treks/?search=1"} aria-label="Search treks">
          <Search />
        </a>
        <a className="relative" aria-label="Saved treks" href={base + "saved/"}>
          <Heart />
          {saved.items.length > 0 && <i />}
        </a>
        <a
          title="Message Maya Devi Trekking"
          aria-label="WhatsApp"
          href={whatsAppUrl(greeting + "\nI’d like to plan a trek in Nepal.")}
          rel="noreferrer"
          target="_blank"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeLinejoin="round"
          >
            <path d="M3.4 17A10 10 0 1 1 7 20.6L2 22Z" />
            <path
              fill="currentColor"
              stroke="none"
              d="M8.9 6.6c-.6 0-1 .2-1.4.7-.7.9-1 2.1-.2 3.9 1.5 3.1 4.6 5.5 7.3 5.8 1.2.2 2.8-.6 3-2 .1-.5 0-.7-.3-.9l-2.5-1.2c-.4-.2-.6-.1-.9.3l-.8 1c-1.6-.6-3.2-2.1-3.8-3.4l.8-1c.3-.4.2-.7.1-1l-.8-1.9c-.1-.2-.3-.3-.5-.3Z"
            />
          </svg>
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
    <div className="banner" data-page={path}>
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
          <WhatsApp label="Talk to a Local Guide" style="ghost" />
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
            <WhatsApp style="mt-5" />
          </div>
          {Object.keys(groups).map((name) => (
            <div key={name}>
              <b>{name}</b>
              <Links group={name} />
            </div>
          ))}
        </div>
        <div className="fine">
          Maya Devi Trekking · Sample itineraries
          <div className="flex gap-6">
            <a href={base + "images/mustang/credits.txt"}>Photo credits</a>
            <a href={base + "privacy/"}>Privacy</a>
            <a href={base + "terms/"}>Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
