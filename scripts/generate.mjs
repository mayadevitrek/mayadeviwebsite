import { readFile, writeFile, mkdir } from "node:fs/promises";
import { render, page, paths, photoPath } from "../.ssr/render.js";
const origin = process.env.SITE_ORIGIN || "https://mayadevitrek.github.io";
const base = process.env.SITE_BASE || "/mayadeviwebsite/";
const site = origin + base;
const production = site === "https://www.mayadevitrek.com/";
const template = await readFile("dist/index.html", "utf8");
const urls = [];
for (const path of paths) {
  const { title, trek, image } = page(path);
  const full = title + " | Maya Devi Trekking";
  const description =
    trek?.intro ||
    (path ? title + " with Maya Devi Trekking. " : "") +
      "Explore trekking regions in Nepal, compare Himalayan routes and prepare your own itinerary.";
  const url = site + path + (path ? "/" : "");
  const photo = site + "images/" + photoPath(image) + ".webp";
  const graph = [
    {
      "@type": "TravelAgency",
      name: "Maya Devi Trekking",
      url: site,
      image: site + "images/" + photoPath("dawn") + ".webp",
      areaServed: "Nepal",
    },
  ];
  if (path)
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: ["Home", title].map((name, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: i ? url : site,
      })),
    });
  if (trek)
    graph.push({
      "@type": "TouristTrip",
      name: title,
      description,
      image: photo,
      url,
    });
  const robots =
    production && path !== "404" ? "index,follow" : "noindex,nofollow";
  const meta = `<meta name="robots" content="${robots}">
 <meta name="description" content="${description}">
 <link rel="canonical" href="${url}">
 <meta property="og:title" content="${full}">
 <meta property="og:type" content="website">
 <meta property="og:description" content="${description}">
 <meta property="og:image" content="${photo}">
 <meta property="og:url" content="${url}">
 <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`;
  const markup = await render(path);
  const html = template
    .replace("<!--metadata-->", meta)
    .replace("<title>Maya Devi Trekking</title>", "<title>" + full + "</title>")
    .replace("<!--app-->", () => markup);
  const dir = "dist/" + (path ? path + "/" : "");
  if (path === "404") {
    await writeFile("dist/404.html", html);
    continue;
  }
  await mkdir(dir, { recursive: true });
  await writeFile(dir + "index.html", html);
  urls.push(url);
}
await writeFile(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => "<url><loc>" + u + "</loc></url>").join("") +
    "</urlset>",
);
await writeFile(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + site + "sitemap.xml\n",
);
await writeFile("dist/.nojekyll", "");
console.log("Generated " + urls.length + " pages and 404.html");
