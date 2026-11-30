# Validation

The current architecture migration results are in [REFACTOR-VALIDATION.md](docs/REFACTOR-VALIDATION.md): 31 unit tests and 21 production browser checks passed. Use `npm run test:production` for the complete production selection, including API contracts, guided progress and renderer cleanup. `npm run typecheck` generates Next route types before compiling. `npm run audit:architecture` checks dependency boundaries; `npm run db:check` checks configured database connectivity without changing data.

Use Node 24+. Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run test:models`, `npm run samagri:check`, `npm audit`, and `npm run build`.

For browser verification against a local production server (`npm start`), run:

```sh
npm run test:e2e -- tests/browser/physical.spec.ts tests/browser/temple.spec.ts tests/browser/shrines.spec.ts tests/browser/mobile-layout.spec.ts tests/browser/seo-engagement.spec.ts tests/browser/shiva-reference.spec.ts
npm run test:privacy
```

The privacy fixture starts its own isolated development server on port 3001 and intercepts external SDK requests. Repeat it with `TEST_ANALYTICS_MODE=gtm` (PowerShell: `$env:TEST_ANALYTICS_MODE='gtm'; npm run test:privacy`). Do not set fixture IDs in the actual `.env`.

`npm run test:models:browser` starts an isolated dev server on port 3002 for the development-only multi-view review tool. The production server deliberately returns 404 for that tool. A bare `npm run test:e2e` should run against the development server if it includes those review tests. Close a running production server first when switching the default port to development.

```sh
npm run audit:seo
npm run audit:lighthouse -- final-mobile
npm run audit:lighthouse -- final-desktop
node scripts/audits/audit-interaction.mjs
```

Run performance profiles serially on an idle machine, not alongside builds or WebGL browser tests. A Lighthouse runtime/trace failure is not a performance score. Reports are saved locally in `reports/`; see [measured results](docs/PERFORMANCE.md), [implementation handover](docs/IMPLEMENTATION.md) and [deployment setup](docs/PRODUCTION.md).

## Automated coverage

- Camera orbit/roof/pillar clearance, responsive projection and existing guide/progress behavior.
- Physical interaction state machine: one pointer, wrong-pointer rejection, a simulated minute-long held pour, transformed mouth alignment, immediate exit/release stop, safe return and cancellation.
- Individual source identity, bounded placements, duplicate prevention and independent shrine storage. Clockwise aarti requires a complete circle; counterclockwise movement does not complete it.
- All eight configurations define supported samagri, resting poses, target zones and tilak patterns. Water and bilva are restricted to Shiva.
- Chrome mouse: actual 3D pickup, water hold/exit/release/return, flowers, bilva, prasad, stationary chandan bowl/application, persistent diya, bell and continuous manual aarti.
- Keyboard: focused physical objects, Space hold/release, Enter offerings, Escape, blur cancellation, and shrine switching. No action menu is rendered.
- Emulated mobile Chrome: CDP touch pickup/pour/cancel, flower drag/drop, tap-to-place with a new touch pointer, persistent diya, full-height canvas and no horizontal overflow.
- 320x650, 375x667 and 390x844 layouts leave the Shivling and water zone uncovered; landscape layouts remain usable.
- Existing shrine navigation, per-deity forehead raycasts, isolated offerings, illustration mode, reduced motion, camera reset and graphics switching.
- `npm run samagri:check`: all thirteen GLBs pass glTF validation, have UVs/PBR maps and no cameras/lights, and stay within compressed size limits.

The suite uses installed Google Chrome with SwiftShader and chooses low graphics automatically. Physical interaction tests disable screencast traces to avoid software-renderer readback overhead. Screenshots go to ignored `test-results/`. Tests do not establish real-device FPS, iconographic authority or the absence of every possible memory leak.

## Additional device and integration checks

The Jal Abhishek browser checks also observe the water shader's real WebGL uniform uploads: time progresses during pouring, stays at zero for reduced motion, and stops uploading after release. Screenshots capture the visible surface rivulets and basin runoff. The existing pointer, keyboard and mobile touch tests verify that the new surface rendering preserves ritual controls.

Water-flow update verification: production build, TypeScript, lint and all 31 unit checks passed. The existing desktop ritual, keyboard/isolation, mobile touch and reference-asset checks passed. After correcting a scalar-uniform synchronization issue caught by the new test, the final mobile touch and both normal/reduced-motion shader checks passed (3/3). Screenshot review confirmed visible rivulets and basin ripples. These checks do not establish real-device FPS.

- Profile actual Android hardware and verify Safari/Firefox WebGL2 rendering. Browser emulation does not replace physical touch-device testing.
- Install a licensed recording as documented in `public/audio/README.md`; check playback and verified cue timing against that recording. No authentic recordings are bundled.
- Configure PostgreSQL and exercise progress GET/PUT, payload validation, cookie separation, and database failures. Local mode remains usable without a database.
- Review the educational worship content with a knowledgeable practitioner before a public release.

Production output uses `.next-production`, independently of the running dev cache in `.next`.

## SEO, consent and engagement coverage

- 25 unit checks cover camera/physical rituals plus strict consent parsing, expiration, default denial, field minimization, excluded devotional routes, unique shrine metadata, safe JSON-LD escaping, aggregate-only metrics, secret-safe environment validation, bounded chunked request bodies and local state restoration.
- Six public browser checks cover no-JavaScript shrine content, no GLB/WebGL/provider load before entry, local favourites, canonical sharing, explicit calendar reminder export, language metadata, response security headers, sitemap/manifest, and axe WCAG 2 A/AA and 2.1 AA checks on home, English Shiva, Hindi Ganesh, preferences and contact pages.
- Four privacy integration checks run in each of GA4 and GTM modes: no pre-consent SDK request, a single manual pageview, opaque iframe access, rejected arbitrary/private fields, separate masked recording opt-in and withdrawal, excluded shrine/query paths and consent-gated aggregate API validation. SDK requests are stubbed; live property/container behavior still needs real credentials and account-side review.
- Official Schema.org code-snippet validation: homepage, shrine breadcrumbs, English and Hindi Article/breadcrumb templates all returned zero errors/warnings. Google Rich Results Test requested sign-in; repeat it from the owner's account and on the deployed URL.
- The new active experience fills the viewport and keeps background page content inert; settings and ritual state survive full-document shrine navigation. A Chromium accessibility-tree check verifies the background heading is excluded while the dialog is open; keyboard focus stays inside, exit restores focus, and blocked local storage does not crash darshan.

Development fixture shutdown can print Next development `aborted`/`ECONNRESET` messages when open requests are terminated. These are not client-side production exceptions. The production browser tests collect page errors separately.

## Earlier SEO/performance results - November 30, 2026

| Check | Result |
| --- | --- |
| Production build | Passed; 57 generated outputs, public First Load JS approximately 120 kB |
| TypeScript | Passed |
| ESLint | Passed with no warnings |
| Unit suite | 25 passed |
| Murti pipeline suite | 4 passed |
| Native samagri validation | 13 valid GLBs; 20,384 triangles, 393,820 bytes total |
| Full production browser sweep | 16 passed |
| Final rendering/storage/focus regression subset | 7 passed after low-quality demand rendering; includes the new native accessibility-tree and blocked-storage check |
| Isolated model browser suite | 3 passed; all seven murtis reviewed from four directions with both LODs |
| GA4 consent/privacy fixture | 4 passed with intercepted provider requests |
| GTM consent/privacy fixture | 4 passed with intercepted provider requests |
| SEO crawl | 44/44 public URLs valid; zero missing canonicals or duplicate titles; valid 44-URL sitemap, manifest and HTTP 404 |
| Official Schema.org snippets | Four representative templates accepted with zero errors/warnings |
| Google Rich Results Test | Sign-in requested; owner/live validation pending |
| npm audit | Zero known vulnerabilities, including development dependencies |
| Lighthouse | Mobile 84 / desktop 100 performance; accessibility and best practices 100 |
| Performance targets | Mobile LCP 2.79 s and sampled 3D INP 408 ms still exceed requested thresholds; measured CLS 0 and public INP 160 ms |

The full sweep and final subset overlap. The subset was rerun after the last rendering change rather than repeating unaffected content, consent and asset pipelines. No live account dashboards, deployed HTTPS host, physical-device FPS or field p75 measurements were verified. See [performance evidence and method](docs/PERFORMANCE.md) for exact conditions and the trace workaround.
