export { photoPath } from "./data/trailPhotos";
import { prerender } from "react-dom/static";
import App from "./App";
export { page, paths } from "./App";
export async function render(path: string) {
  const { prelude } = await prerender(<App path={path} />, { progressiveChunkSize: 1024 * 1024 });
  return new Response(prelude).text();
}
