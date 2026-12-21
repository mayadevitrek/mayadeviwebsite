# Maya Devi Trekking

English static preview for [GitHub Pages](https://mayadevitrek.github.io/mayadeviwebsite/). No production domain, backend, credentials, analytics or live bookings. The generated illustrations, schematic routes and sample itineraries are for design and planning discussions only.

## Development

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Open the dev server's printed path ending in `/mayadeviwebsite/`. In constrained environments set npm_config_cache to a writable directory. Each cloud task has its own checkout. A separate worktree is unnecessary.

- `npm run check`, `npm run lint`, `npm test` check TypeScript, source and data behavior.
- `npm run build` renders the browser bundle, then prerenders the React routes to directory indexes in dist with metadata, sitemap and 404.html.
- `npm run preview` serves the production build. Use `npx playwright install chromium` or point CHROMIUM at an installed executable before `npm run e2e`. The browser tests expect the default repository path and start a preview server if necessary.
- Lighthouse mobile example after starting the preview server — `npx lighthouse http://localhost:4173/mayadeviwebsite/ --chrome-flags="--headless" --output=html --output-path=report.html`. See PROGRESS.md for measurements.

## Publishing the test site

In GitHub Pages settings select GitHub Actions and keep Custom domain empty. Push main or run Publish test site manually. The workflow uses Node 24, the lockfile, lint, unit tests and both builds. It checks the Pages URL and absence of a custom domain before deploying dist with the short-lived GitHub token. No DNS change or CNAME file is needed. A public noindex test site is still publicly accessible.

## Updating content

- Edit src/data/treks.ts. Each unique id selects the image, URL and saved state. Keep IDs stable. Sample stages contain a place, approximate waypoint height in metres and a note. Months are 1–12. Replace sample stages with operator-reviewed plans, verify the maximum (including excursions), access, guide and permit requirements, and replace null USD prices only with approved quotes. The marker centers are approximate longitude/latitude pairs. The stage line represents the order of days. Each trek needs a corresponding set of bends in src/data/relief.ts with one entry per day. Heights come from the stages. The valleys, side slopes and horizontal spacing are illustrative. Never relabel this line as a GPS route. Add authorized GPX/GeoJSON and validated terrain data with licensing before offering geographic route playback.
- src/data/content.ts holds English page labels, gallery captions, guide, FAQs, articles and business records. Fill team, departures, stories and contacts only after verification and consent. Prices remain on request. The owner supplied the WhatsApp number in company.whatsapp. Use digits only, including the Nepal country code. The planner, trek finder and contact area open a wa.me draft with the selected fields. The visitor must press Send in WhatsApp. No server stores these responses. Copy and download remain available in the planner. Do not enter medical, payment or passport data in these drafts. Update the destination assertions in the tests and deployment checks if the contact number changes.
- Replace files under public/images with licensed WebP files using matching names and captions. The cover uses dawn.webp on desktop and dawn-portrait.webp on phones. Keep both compositions up to date. The current landscapes are AI illustrations and must be labeled accordingly. No authentic spherical panoramas or videos were supplied. Add viewers only with approved media. The mountain mark is a new proposal.
- Signature treks are selected by ID in src/pages/Home.tsx. The cover animation uses two repeating cloud textures and separate desktop and phone foreground masks. After changing a cover image, align the ridge and hiker masks in public/images/dawn-ridge*.svg and update the crop and wind placement in src/clouds.css. To regenerate the cloud textures, use `node scripts/clouds.mjs` with FFmpeg installed. Regular builds use the committed WebP files.
- The country outline in src/data/nepal.json is Nepal from Natural Earth 1:50m Admin 0 Countries (public domain, naturalearthdata.com). Relief, village positions and approximate summit references are illustrative. The fonts are Newsreader and DM Sans from Fontsource under the SIL OFL. See public/licenses.
- Pages use the registry in src/App.tsx and src/data/content.ts. Use relative slugs and the shared base helper. Keep public copy and translations in locale-specific data before launching additional languages. Run build and e2e after content changes.

## Illustrated journeys and comparisons

- src/data/chapters.ts ties each scene to a day number in the sample itinerary. Each asset needs a caption in src/data/content.ts and a matching WebP. Review the day numbers, notes and waypoints together when changing an itinerary. The illustrated journey can be stepped through, played with optional synthesized sound, or launched from an itinerary. Reduced motion starts it paused.
- A comparison link uses the repository path followed by `compare/?trips=everest,gokyo`. It accepts up to three known trek IDs. Editing a shared link leaves the recipient’s own browser shortlist in place. The comparison calendar highlights overlapping typical months. These are planning estimates and do not indicate seat availability.
- The site includes compact AVIF versions for mobile and two static Newsreader display faces. The committed files are sufficient for a normal build. To regenerate them from the WebP originals and the installed font package, run `bash scripts/media.sh` with FFmpeg including libaom-av1 and Python FontTools with Brotli support. Keep public/licenses with the release. Check the homepage cover in the deployment workflow if you rename a file.

## Production checklist

1. Get explicit production approval. Reconcile every itinerary and business record against company sources. Approve imagery, branding, permissions, insurance, safety text, support workflow and legal policies.
2. Test on physical devices, with assistive technology and on slow connections. Verify planner delivery if enabled, redirects from existing URLs, external links, structured data, accessibility and performance.
3. For a separately authorized root build set SITE_ORIGIN=https://www.mayadevitrek.com and SITE_BASE=/ together. Keep the preview workflow isolated. Update the robots meta in scripts/generate.mjs only for production, keep 404 excluded and check canonical, sitemap, sharing and robots paths. On GitHub project sites the host root controls robots.txt, so each page also has a noindex meta tag.
4. Arrange HTTPS, DNS and rollback separately with the domain owner. Re-run QA against the intended origin before indexing.
