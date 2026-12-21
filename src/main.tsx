import { createRoot, hydrateRoot } from "react-dom/client";
import App, { paths } from "./App";
import "./styles.css";
const root = document.getElementById("root")!;
const path = location.pathname
  .slice(import.meta.env.BASE_URL.length)
  .replace(/(index\.html|\/)$/, "");
const app = <App path={paths.includes(path) ? path : "404"} />;
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
import "./travel.css";
import "./expedition.css";
import "./clouds.css";
