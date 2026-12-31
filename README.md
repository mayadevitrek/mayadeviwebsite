# Maya Devi Trekking

English static preview for [GitHub Pages](https://mayadevitrek.github.io/mayadeviwebsite/). No production domain, backend, credentials, analytics or live bookings. The generated illustrations, schematic routes and sample itineraries are for design and planning discussions only.

## Development

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Open the dev server's printed path ending in `/mayadeviwebsite/`. In constrained environments set npm_config_cache to a writable directory. Each cloud task has its own checkout. A separate worktree is unnecessary.

- `npm run check`, `npm run lint`, `npm test` check TypeScript, source and data behavior.
- `npm run build` renders the browser bundle, then prerenders the React routes to directory indexes in dist with metadata, sitemap and 404.html.
- `npm run preview` serves the production build. Use `npx playwright install chromium` or point CHROMIUM at an installed executable before `npm run e2e`. The browser tests expect the default repository path and start a preview server if necessary.
- Lighthouse mobile example after starting the preview server — `npx lighthouse http://localhost:4173/mayadeviwebsite/ --chrome-flags="--headless" --output=html --output-path=report.html`. See PROGRESS.md for measurements.

## Publishing with GitHub Pages

Use GitHub Actions as the source. On a push to main or a manual run, Publish Maya Devi Trekking reads the Pages custom domain. With no custom domain it builds the noindex preview at /mayadeviwebsite/. With www.mayadevitrek.com it builds from the domain root and enables indexing except on the 404 page. Unexpected domains stop deployment. Run the workflow again after changing the Pages domain. The workflow leaves DNS untouched.

## Updating content

- Edit src/data/treks.ts. Each unique id selects the image, URL and saved state. Keep IDs stable. Sample stages contain a place, approximate waypoint height in metres and a note. Months are 1–12. Replace sample stages with operator-reviewed plans, verify the maximum (including excursions), access, guide and permit requirements, and replace null USD prices only with approved quotes. Regional marker centers use longitude and latitude. When editing a route, update its stop and summit coordinates in src/data/relief.ts. The last stage represents the return transfer outside the mountain map. Keep the dashed connections clearly identified as approximate until verified tracks are available.
- src/data/content.ts holds English page labels, gallery captions, guide, FAQs, articles and business records. Fill team, departures, stories and contacts only after verification and consent. Prices remain on request. The owner supplied the WhatsApp number in company.whatsapp. Use digits only, including the Nepal country code. The planner, trek finder and contact area open a wa.me draft with the selected fields. The visitor must press Send in WhatsApp. No server stores these responses. Copy and download remain available in the planner. Do not enter medical, payment or passport data in these drafts. Update the destination assertions in the tests and deployment checks if the contact number changes.
- Replace files under public/images with licensed WebP files using matching names and captions. The cover uses dawn.webp on desktop and dawn-portrait.webp on phones. Keep both compositions up to date. The current landscapes are AI illustrations and must be labeled accordingly. No authentic spherical panoramas or videos were supplied. Add viewers only with approved media. The mountain mark is a new proposal.
- Signature treks are selected by ID in src/pages/Home.tsx. The cover animation uses two repeating cloud textures and separate desktop and phone foreground masks. After changing a cover image, align the ridge and hiker masks in public/images/dawn-ridge*.svg and update the crop and wind placement in src/clouds.css. To regenerate the cloud textures, use `node scripts/clouds.mjs` with FFmpeg installed. Regular builds use the committed WebP files.
- The country outline in src/data/nepal.json is Nepal from Natural Earth 1:50m Admin 0 Countries (public domain, naturalearthdata.com). Village and summit markers are approximate. The fonts are Newsreader and DM Sans from Fontsource under the SIL OFL. See public/licenses.
- Pages use the registry in src/App.tsx and src/data/content.ts. Use relative slugs and the shared base helper. Update the locale files when changing a displayed string. Run build and e2e after content changes.

## Languages

English is the default for prerendered pages. The globe control stores a language code locally. Vite loads one dictionary from src/locales on request. English text, with whitespace normalized, serves as the key. The JSX adapter in src/local translates displayed text and accessible labels, retaining form values and links. For generated sentences, add complete messages or a formatting rule in src/i18n.ts. Keep visitor input, place names, and WhatsApp drafts intact.

The seven preview translations were prepared offline with Bergamot and edited for key interface and safety text. Arrange native-language and operator review before production, especially for safety, permits, accommodation and privacy. No visitor data is sent for translation.

## Elevation and maps

Regional maps and 3D meshes use NASA SRTMGL1 elevation samples (https://doi.org/10.5067/MEaSUREs/SRTM/SRTMGL1.003). The build script documents the GeoTIFF mirror and revision. To regenerate the derived assets after editing src/data/bounds.json, run `python3 scripts/terrain.py /path/to/tiles` with GDAL, NumPy and FFmpeg. Add a region key to rebuild only that sheet. Normal builds use public/terrain and need no third-party map key or elevation service.

Each regional grid has 385 × 385 unsigned 16-bit little-endian heights in metres, ordered from north to south and west to east. Everest and Gokyo share the Khumbu sheet. The 2D maps and 3D surfaces use the same locally scaled longitude and latitude grid. The nationwide atlas uses Web Mercator. Relief colours and shading are synthetic. Default vertical exaggeration is 1.6× with a 1× option. Sample day heights in the profile are editorial data and can differ from the nearest terrain sample. Do not use these maps to navigate.

## Annapurna Base Camp story

The trek page at `treks/annapurna/` follows the existing ten-day sample itinerary. Each day in `src/data/annapurna.ts` has five scenes, from morning through night. The walking line illustrates relative heights and is unsuitable for navigation. Scrolling, the arrow keys, and the day and time controls move through the story. With reduced motion or without WebGL the page uses the rendered hiker image.

The rows in `src/data/photographs.ts` follow the same order. The gallery and route preview use one highlight per day. Keep originals, author names, licenses, and source links in sync with `public/images/sanctuary/credits.txt` when changing the WebPs. Some photographs show the surrounding region, with time of day suggested by lighting. The assets are served locally.

## Illustrated journeys and comparisons

- src/data/chapters.ts ties each scene to a day number in the sample itinerary. Each asset needs a caption in src/data/content.ts and a matching WebP. The story player uses public/images/stories for full-screen illustrations and reuses the two wide cover scenes. Review the day numbers, notes and waypoints together when changing an itinerary. The illustrated journey can be stepped through, played with optional synthesized sound, or launched from an itinerary. Reduced motion starts it paused.
- A comparison link uses the repository path followed by `compare/?trips=everest,gokyo`. It accepts up to three known trek IDs. Editing a shared link leaves the recipient’s own browser shortlist in place. The comparison calendar highlights overlapping typical months. These are planning estimates and do not indicate seat availability.
- The site includes AVIF covers and cards with WebP fallbacks, compact mobile cloud textures, smaller terrain maps for the default view, 1080px trail photos and two static Newsreader display faces. The committed files are sufficient for a normal build. To regenerate them from the WebP originals and the installed font package, run `bash scripts/media.sh` with FFmpeg including libaom-av1 and Python FontTools with Brotli support. Keep public/licenses with the release. Check the homepage cover in the deployment workflow if you rename a file.

## Loading media

The opening cover loads immediately. Other pictures enter the page as their frames become visible, including photos in horizontal galleries. Keep the frame sizes defined in CSS so the browser can detect visibility before downloading the image. Trail viewers request the selected scene without fetching the next one. The full-size gallery photo loads on enlargement.

Run `npm run e2e -- --grep "images follow|Annapurna loads"` to check image requests at phone and desktop widths. When changing the gallery, update the asset list in `scripts/media.sh` and keep matching AVIF and fallback files. The Pages workflow pairs each upload with its own run attempt so retries select the correct artifact.

## Production checklist

1. Get explicit production approval. Reconcile every itinerary and business record against company sources. Approve imagery, branding, permissions, insurance, safety text, support workflow and legal policies.
2. Test on physical devices, with assistive technology and on slow connections. Verify planner delivery if enabled, redirects from existing URLs, external links, structured data, accessibility and performance.
3. Test the root build with `SITE_ORIGIN=https://www.mayadevitrek.com SITE_BASE=/ npm run build`. Check canonical links, the sitemap, sharing images and HTTPS before directing traffic to the new site.
4. Arrange HTTPS, DNS and rollback separately with the domain owner. Re-run QA against the intended origin before indexing.
