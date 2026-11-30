# Implementation handover

Historical handover for the earlier SEO/engagement work. The subsequent source relocation and final paths are documented in [ARCHITECTURE.md](ARCHITECTURE.md) and [MIGRATION-MAP.md](MIGRATION-MAP.md).

Implemented on November 30, 2026 for the owner-supplied canonical origin **https://darshan.adeshgupta.site**. The Next.js/React Three Fiber stack, all eight shrines, murti assets, temple geometry and physical pooja controls are retained. Deployment and external accounts are not claimed complete.

## Audit and implementation

The original homepage initialized the large interactive experience immediately, used query-parameter shrine navigation and provided little independently crawlable shrine content. Initial JavaScript was approximately 270 kB. Optional analytics, consent, per-page metadata, multilingual public content and production operational guidance were absent. Six dependency advisories were found in the initial dependency tree. No existing `.env` secrets were overwritten.

Public content is now statically generated: eight distinct shrine pages in English and Hindi, useful deity/practice descriptions, available activities, pooja instructions, breadcrumbs, reference links, three original bilingual editorial guides and informational/policy pages. Every shrine has its own canonical metadata and rendered-scene preview. Social images show the actual existing project artwork. No new realistic sculpture, unlicensed recording, fake rating or promised spiritual outcome was invented.

The homepage and shrine previews use small responsive WebP files with explicit dimensions/priority. A prebuilt image loader avoids first-request image-encoder latency. WebGL, Three.js and GLBs load only after explicit entry (legacy `?deity=` links redirect to a clean shrine route with entry intent). Existing adaptive DPR, reduced motion, Meshopt GLBs, reusable water buffers, instancing and shared materials remain. The scene is memoized and its tap callback stays stable so opening audio/display settings does not reconcile the entire 3D tree. Low graphics mode also stops continuous idle redraws; held rituals, camera changes and a bounded bell animation still request frames. Audio/reduced-motion/illustration/graphics preferences are local; per-shrine ritual state survives document navigation in session storage. Guided pooja and keyboard/touch controls remain available.

Visitors can save a shrine locally, share its canonical URL, choose Hindi/English, read daily/festival guidance and explicitly download a generic calendar reminder. No push permission or background notification subscription is requested. Authentic recordings remain an optional licensed installation; festival dates are not guessed. Feedback can be downloaded locally; sending remains disabled without a recipient.

## SEO evidence

`npm run audit:seo` checks **44/44 public language URLs**: zero missing canonicals, zero duplicate titles, unique descriptions, reciprocal en/hi/x-default alternates, one primary heading, parseable JSON-LD, Open Graph/Twitter fields, image alt text, valid 44-URL sitemap, valid manifest and genuine HTTP 404. Two privacy-preference routes are intentionally excluded from the sitemap. All eight shrine pages also passed a browser test with JavaScript disabled.

The official Schema.org Validator accepted representative homepage WebSite/WebApplication, shrine BreadcrumbList, and English/Hindi Article + BreadcrumbList snippets with **zero errors and zero warnings**. Saved results are `reports/schema-home.txt`, `schema-temple-shiva.txt`, `schema-guides-virtual-pooja.txt` and `schema-hi-guides-virtual-pooja.txt`. Google's Rich Results Test code-mode attempt returned “Something went wrong / Log in and try again”; its result is saved in `reports/google-rich-results.txt`. Live Google validation remains pending. The conditional real-operator schema is not emitted while its configuration is blank.

Indexing is deliberately disabled locally. Lighthouse's SEO score is affected by that setting; it is not evidence of a missing canonical or broken public content. The [production guide](PRODUCTION.md) explains the final indexing switch, verification, sitemap submission and URL inspection.

## Performance evidence

Measurements and their limits are recorded in [PERFORMANCE.md](PERFORMANCE.md). Baseline and final Lighthouse files are kept locally under `reports/`. The initial public JavaScript fell from approximately **270 kB to 120 kB** in Next's build report. Before entry, browser tests confirm zero WebGL canvases, GLB/WASM downloads or optional provider requests.

Lighthouse uses local Chrome, simulated mobile throttling or a desktop profile. Interaction samples use trusted browser taps and the actual `web-vitals` library. Final homepage scores are 84 mobile and 100 desktop; mobile LCP is 2.79 s. Public-page INP sampled 160 ms and 3D settings sampled 408 ms. Mobile LCP and 3D INP still miss the requested targets. These are lab measurements, not real-device FPS, production network performance or field p75 compliance. Exact INP distributions require real consented traffic; no field compliance is claimed. Invalid Lighthouse traces (`NO_NAVSTART`) were excluded and the audit script now fails explicitly on that condition.

## Privacy, security and service status

All optional external integrations are **implemented but disabled** in the actual environment. GA4 and GTM are mutually exclusive. An isolated analytics transport accepts only a fixed set of clean general-information paths and reconstructed fields after analytics consent; shrine/ritual/content/private query routes never enable it. Tests use fake fixture IDs with intercepted SDK requests, not live properties. One manual pageview, zero pre-consent requests, opaque parent access, private-field rejection, route exclusions and separate recording withdrawal pass in both modes. Account-side Enhanced Measurement/container review remains necessary.

Clarity requires its own consent, configuration and review flag; only masked About/Help pages can load it. Sentry uses a server-only DSN and minimal enumerated diagnostic codes without browser identifiers, URLs, messages, stacks, religious state or replay. Optional first-party metrics store daily coarse histogram counts. Neither live provider delivery nor real account dashboards have been verified. Ordinary HTTP infrastructure still receives network metadata; hosting logs need an owner review.

Security work includes validated environment values without secret echoing, same-origin bounded API inputs, per-worker request limits, generic errors, secure optional progress cookies, optional server persistence, CSP, HTTPS redirects/HSTS for the configured production hostname, frame protections, `nosniff`, no referrer leakage and restrictive browser permissions. Production browser source maps and `X-Powered-By` are disabled. Dependency fixes leave **zero known npm audit advisories** at the time of this check. This is not a security or legal-compliance certification.

The static-rendering CSP allows inline Next hydration scripts/styles and WebAssembly decoder compilation. It has no production JavaScript `unsafe-eval`. Request limits are not shared across server workers. Contact email, operator name, actual database, webhook, provider credentials and live hosting are unconfigured. Production SQL migration and scheduled retention require the actual database operator; none was applied to a live database.

## Validation

The final results and commands are recorded in [TESTING.md](../TESTING.md). Coverage includes type/lint/build, unit privacy/state/security checks, model pipeline validation, all thirteen samagri GLBs, public SSR/SEO/accessibility, consent fixtures, mobile layouts, mouse/keyboard/touch pooja, shrine isolation, camera/settings and development-only multi-view model review. Early browser checks exposed test assumptions about corner hit points and synchronous SPA switching; the tests now target object centers and wait for the actual asynchronously loaded physical controls.

## Files and launch requirements

See [CHANGED-FILES.md](CHANGED-FILES.md) for the implementation inventory, [.env.example](../.env.example) for shareable settings and [PRODUCTION.md](PRODUCTION.md) for every missing value, official account setup link, deployment and Google indexing instructions. The actual private `.env` exists locally and is ignored.

Before public launch: configure a real public contact/operator as applicable; review cultural/editorial content and policies; deploy DNS/TLS/Node hosting; enable indexing in the reviewed deployment; complete Search Console/Google validation; configure only desired providers and review their account settings; verify real mobile/Safari/Firefox rendering, actual HTTPS headers and provider withdrawal on the deployed host. Existing six project-made murti sculptures remain simplified assets, and the Ganesh asset retains its documented CC0 scan provenance. Public pages and primary controls are bilingual; some legacy in-scene feedback and recording guidance still use English.
