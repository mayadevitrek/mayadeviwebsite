# Maya Devi Trekking • implementation log

## Baseline and plan
The selected GitHub repository had no refs or files. Both company site domains returned proxy denials on inspection. The brief supplies the name, site URL and six trek names. Build an English, noindex testing site. Use original AI landscape illustrations pending authorized photography. Use illustrative day stages and approximate heights, never navigational tracks. Withhold unverified business details, dates, rates, inclusions, reviews and contacts. Provide offline inquiry export.

1. Vite, strict TypeScript, shared React shell, Tailwind, page registry and static build. Use ivory editorial serif display type, clean DM Sans, dark evergreen backgrounds, fine contour lines and orange controls.
2. Image-first homepage with depth, parallax, motion controls and regional storytelling.
3. Data-driven trek guide, discovery and details.
4. Lazy Three terrain, offline maps, linked daily stages and elevation charts.
5. Local comparison, finder, planner and exports.
6. Guide, company, journal, privacy and navigation.
7. Static HTML, accessible responsive layouts and performance.
8. Browser QA, deployment and checks. No production or DNS changes.

## Implementation and review
- Shared header, footer, local fonts, gradient overlays, photo-depth hero, responsive views and reduced motion. Chromium screenshots reviewed at 390, 768, 1024, 1440 and 1920 px. Generated artwork remains provisional.
- Six sample itineraries, region picker, discovery, favorites, comparison, match explanations, seasonal guide, trip details and packing. Three unit tests cover stage data and matching.
- Linked stage playback, orbitable relief, 2D fallback and MapLibre country map. Fixed the production worker URL, checked the rendered outline, and moved labels out of the WebGL tree to avoid a DOM error when switching views.
- Planner, articles, policy pages, travel guidance and editable empty states for unavailable business content. Local copy/download only. No fabricated credentials, bookings, reviews or prices.
- Preview build covers 30 routes and a custom 404. Added GitHub Pages address guard. The deployment should stop when a custom domain is present.
- Pending operator review of every stage and height, geography, dates, prices, contact channels, staffing, qualifications, policies and licensed media. See README for the migration and launch checklist.

## Preview QA

The local production build passed TypeScript, ESLint, three unit tests, six Chromium Playwright tests and a 390 px screen sweep of all 30 pages. The tests cover directory paths and assets, noindex, menu and hero controls, saved preferences, filtering and comparison, MapLibre, 3D playback, WebGL fallback, reduced motion, refresh, packing, recommendations, month selection and both inquiry exports. These are representative flows. Physical devices, screen readers and other browsers still need manual review. Chromium software rendering reported GPU readback warnings and the Three integration uses a deprecated clock. No browser errors were observed in the final automated run.

Lighthouse 13.9.1, local Vite production preview on the repository subpath, headless Chromium 156, default mobile simulation, one run per URL. Scores are local observations and will vary with network and hardware.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 91 | 100 | 100 | 66 | 0.76 s | 0.000 |
| Explore treks | 96 | 100 | 100 | 66 | 2.04 s | 0.002 |
| Everest Base Camp | 91 | 100 | 100 | 66 | 2.79 s | 0.001 |

The required noindex directive fails Lighthouse's crawlability audit. Keep it until production approval. Everest exceeds the 2.5 s LCP target in this run. Investigate responsive banner images and repeat with real hosting latency. Automated accessibility scores do not certify WCAG compliance.

The initial main deployment succeeded via Actions run 50608602374. The cloud runner denied direct access to github.io, so the deployment workflow also checks public HTTPS paths after publishing.

## Trek discovery and WhatsApp update

- Moved discovery below the hero. Region, month, duration and difficulty flow into a shareable catalog URL. New destination illustrations, swipe controls, trek collections, comparison tray, journal previews and keyboard gallery navigation support browsing.
- Trek pages now include section shortcuts, month guidance, a printable itinerary and a WhatsApp inquiry with the selected month. The same month can prefill the planner.
- The planner and finder open WhatsApp drafts at the owner-supplied number. Additional WhatsApp links include search results, comparisons, seasonal choices and packing selections. Visitors must confirm in WhatsApp. No server submission or delivery tracking. The privacy page explains message sharing.
- Type checking, lint, build, three unit tests and nine Playwright scenarios passed. Verified special characters, Unicode, line breaks and every planner/finder field using intercepted WhatsApp drafts. No messages were sent. Checked all 30 pages at 390 px and confirmed the sample Everest printout included day 12 even when the screen itinerary was collapsed.
- The cloud proxy blocked the requested reference sites, so this iteration used the existing preview and original brief. A restricted network configuration draft awaits application for external review. The Lighthouse results above document the previous version.
