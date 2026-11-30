# Architecture refactor verification

Executed locally on November 30, 2026, using Node 24 and installed Chrome with SwiftShader on Windows. Results below concern the architecture migration. The earlier SEO/performance implementation results in [TESTING.md](../TESTING.md) and [PERFORMANCE.md](PERFORMANCE.md) are historical measurements.

## Baseline and migration phases

Before relocation: production build, TypeScript, lint, 25 unit tests, the 44-URL SEO crawl and two representative physical/accessibility browser tests passed. The baseline production build generated 57 outputs with approximately 120 kB homepage First Load JS. Original imports, function responsibilities, public HTML/API behavior and asset hashes were recorded locally.

The relocation phase passed the build, types, lint and 25 units after regenerating stale route types. The moved pipeline passed all four tests and all thirteen samagri GLBs validated. Domain/server extraction and the final UI composition passed subsequent builds and 31 unit tests. An initial synthetic graph fixture and a moved pipeline fixture path were corrected before their successful reruns.

## Final checks

| Check | Executed result |
| --- | --- |
| Production build | Passed; 57 outputs, homepage First Load JS approximately 113 kB |
| TypeScript and ESLint | Passed; no lint warnings |
| Unit/domain/privacy/architecture suite | 31 passed |
| Production browser suite | 21 passed in 6 minutes |
| Public output comparison | 44/44 baseline URLs unchanged under the baseline configuration: title, description, canonical, main text, links, headings and JSON-LD |
| Final SEO crawl | 44/44 valid URLs after incorporating local contact configuration; valid sitemap, manifest and custom 404 |
| Post-configuration production smoke | 2 passed: public accessibility and API contracts/production exclusions; both contact pages additionally checked for their configured mail link |
| Import and boundary audit | 132 modules; zero unresolved imports, cycles or client/server violations |
| Murti preparation/publishing pipeline | 4 passed |
| Samagri validation | 13 valid GLBs; 20,384 triangles and 393,820 bytes total |
| GA4 privacy fixture | 4 passed; provider SDK requests intercepted |
| GTM privacy fixture | 4 passed; provider SDK requests intercepted |
| Development model browser suite | 3 passed; desktop/mobile LODs and front/back/left/right views |
| npm advisory audit | Zero known vulnerabilities, including development dependencies |
| Database connectivity | Skipped: `DATABASE_URL` is not configured |

The production browser sweep covers all eight shrines, desktop/mobile layouts at 320/375/390 widths, native touch pickup and pouring, flowers/bilva/chandan/diya/bell/aarti/prasad, keyboard interaction, guided-progress restoration and per-deity isolation, public accessibility, modal background inertness in Chrome's native accessibility tree, blocked local storage, asset loading, API contracts and production exclusion of model review. The new renderer lifecycle test enters and exits three times and verifies all created WebGL contexts are lost after exit, with one active context while open.

Preservation checks cover 185 original files. All 182 non-documentation/non-environment files remain byte-identical, including runtime/source/candidate models, textures, reviews, provenance and Prisma schema. The two asset READMEs contain only verified path substitutions. The local `.env` changed outside the migration after the baseline and now has a configured contact address; its current values were retained. Both relocated asset manifests, dependency declarations, lockfile and stylesheet text were also checked for preservation.

The final build includes that retained contact configuration; it intentionally changes English/Hindi contact page content compared with the earlier blank-contact baseline. The 44/44 comparison above was executed before that local configuration edit was incorporated into a build. The final SEO crawl and contact/accessibility smoke checks passed against the rebuilt app without treating the changed configuration as identical to the old configuration. The production server is available locally at `http://localhost:3000`; no remote deployment was performed.

## Reproduce

```sh
npm run typecheck
npm run lint
npm test
npm run test:models
npm run samagri:check
npm run audit:architecture
npm run env:check
npm run db:check
npm run build
npm start
```

With the production server running, use `npm run test:production` and `npm run audit:seo`. Run `npm run test:privacy` for the isolated GA4 fixture; run it again with `TEST_ANALYTICS_MODE=gtm` for GTM. `npm run test:models:browser` starts the isolated development-only review fixture. Run browser/performance jobs serially on a quiet machine. Privacy tests use fake IDs only in child-process environment settings, never in `.env`.

`npm run audit:public-contracts -- <baseline-html-directory> <origin>` compares against previously captured prerendered HTML. Its default directory is the ignored local migration backup and is not supplied in a fresh clone. `npm run audit:architecture` still checks the source graph without that historical backup; hash preservation runs only when the migration baseline exists. Generated reports are local and ignored by Git.

## Practical limits

The context lifecycle check establishes bounded renderer/context cleanup over three cycles; it does not prove absence of every heap, texture or driver leak. Hardware FPS and Safari/Firefox need real-device profiling. No fresh Lighthouse/INP measurements were taken for the architecture-only change: earlier mobile LCP 2.79 seconds and sampled 3D INP 408 ms exceeded the requested targets. The smaller build entry is not a replacement for those measurements.

Database CRUD against a configured PostgreSQL instance, live GA4/GTM/Clarity/Sentry accounts, deployed HTTPS, indexing and field p75 remain unverified. Development fixture shutdown can print `aborted`/`ECONNRESET` for terminated requests; browser assertions passed and production page-error checks are separate. No schema or stored user data was reset.
