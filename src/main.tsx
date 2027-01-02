import "./clouds.css";
import { createRoot, hydrateRoot } from "react-dom/client";
import { locale, chooseLanguage, preferredLanguage, translate } from "./i18n";
import App, { paths, page } from "./App";
import "./styles.css";
const root = document.getElementById("root")!;
const path = location.pathname
  .slice(import.meta.env.BASE_URL.length)
  .replace(/(index\.html|\/)$/, "");
const route = paths.includes(path) ? path : "404";
const app = () => <App path={route} />;
const originalTitle = document.title;
async function start() {
  const saved = preferredLanguage();
  if (saved !== "en") await chooseLanguage(saved).catch(() => {});
  const hydrate = locale === "en" && root.firstElementChild;
  const view = hydrate ? hydrateRoot(root, app()) : createRoot(root);
  function render() {
    const { title } = page(route);
    document.title = originalTitle.replace(title, () => translate(title));
    view.render(app());
  }
  if (!hydrate) render();
  window.addEventListener("language-selected", render);
}
void start();
import "./travel.css";
import "./expedition.css";

import "./languages.css";
import "./relief.css";
import "./sanctuary.css";
