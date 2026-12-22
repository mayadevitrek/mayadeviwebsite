import { lazy, Suspense } from "react";
import { Header, Footer, Banner } from "./components/Layout";
import { titles, posts } from "./data/content";
import { treks, byId } from "./data/treks";
const Home = lazy(() => import("./pages/Home"));
const Discover = lazy(() => import("./pages/Discover"));
const Trip = lazy(() => import("./pages/Trip"));
const Plan = lazy(() => import("./pages/Plan"));
const Info = lazy(() => import("./pages/Info"));
export const paths = [
  ...Object.keys(titles),
  ...treks.map((t) => "treks/" + t.id),
  ...Object.keys(posts).map((k) => "blog/" + k),
];
export function page(path: string) {
  const trek = byId(path.split("/")[1]),
    article = posts[path.split("/")[1]];
  const title = trek ? trek.name + " Trek" : article?.title || titles[path];
  const image =
    trek?.id ||
    article?.image ||
    (
      {
        "": "dawn",
        treks: "annapurna-wide",
        compare: "pass",
        saved: "gokyo-wide",
        finder: "caravan",
        planner: "tea",
        faq: "tea",
        contact: "namche",
        team: "bridge",
        upcoming: "caravan",
        past: "gompa",
        safety: "pass",
        stories: "dingboche",
        guide: "namche",
        about: "monastery",
        explorer: "gokyo",
        essentials: "manaslu",
        blog: "langtang",
        expedition: "everest",
        gallery: "mustang",
      } as Record<string, string>
    )[path] ||
    "hero";
  return { trek, title, image };
}
export default function App({ path }: { path: string }) {
  const { trek, title, image } = page(path);
  return (
    <>
      <Header />
      <main id="main">
        {path && path !== "planner" && trek?.id !== "annapurna" && (
          <Banner {...{ title, path, image }} />
        )}
        <Suspense fallback={<p className="wrap section">Loading…</p>}>
          {!path ? (
            <Home />
          ) : trek || path === "expedition" || path === "explorer" ? (
            <Trip trek={trek} path={path} />
          ) : ["treks", "compare", "saved", "finder"].includes(path) ? (
            <Discover path={path} />
          ) : path === "planner" ? (
            <Plan />
          ) : (
            <Info path={path} />
          )}
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
