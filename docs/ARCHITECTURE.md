# Application architecture

Divine Darshan remains a Next.js 15.5.29 App Router application using React 19, React Three Fiber, Drei, Three.js and optional Prisma/PostgreSQL persistence. The refactor changes ownership and dependencies, while retaining the eight shrines, physical pooja, appearance and public URLs. Dependencies and the lockfile were not upgraded.

See the [complete source and asset tree](PROJECT-STRUCTURE.txt), [file migration map and inventory](MIGRATION-MAP.md), [verification evidence](REFACTOR-VALIDATION.md) and [deployment instructions](PRODUCTION.md).

## Previous issues

- Root-level `components/` mixed public server-rendered pages, consent providers, WebGL geometry, pointer controllers and visitor state. The darshan component also owned audio, settings, guide persistence and ritual state.
- `lib/` mixed private environment access, database operations, editorial content, analytics policy, camera configuration and offering placement. Shared deity and guide definitions introduced avoidable dependency coupling.
- The catch-all page resolved unrelated shrine, article and informational routes in one place. API files mixed HTTP checks, validation, persistence and provider delivery.
- Model generation, asset preparation and audit scripts shared one directory. Their root-relative paths and duplicated test loaders made relocation fragile.
- Client/server separation depended too heavily on import discipline. The previous file structure report expanded dependency and build directories rather than explaining the maintained project.

The initial inspection recorded imports, exports and function responsibilities before relocation. Baseline checks covered types, lint, unit tests, the production build, the SEO crawl and representative physical/accessibility browser tests. Subsequent phases separately validated relocation, domain/server extraction and UI composition.

## Responsibilities and dependencies

| Directory | Responsibility |
| --- | --- |
| `src/app` | App Router entry points, layouts, route metadata and thin HTTP exports |
| `src/features/temple` | Temple environment, lighting, camera control and framing |
| `src/features/deities` | Deity catalog, approved manifest, murti rendering, Shivling and review UI |
| `src/features/pooja` | Ritual types/state, tradition configuration, offering placement, samagri and water effects |
| `src/features/interaction` | Pointer/raycast controller, physical interaction state machine and keyboard access |
| `src/features/audio` | Browser audio lifecycle, synthesized environment and recording paths |
| `src/features/darshan` | Visitor composition, entry/exit, settings, guides and local progress |
| `src/features/privacy` | Consent parsing, provider ownership, preferences and policy content |
| `src/features/feedback` | Form UI, shared payload validation and contact page |
| `src/components` | Reusable button, site layout and language navigation |
| `src/server` | Guarded HTTP implementations, request security, validation, database, repositories and delivery service |
| `src/integrations` | Analytics eligibility/transport, masked recording and minimal monitoring |
| `src/seo` | Canonicals, metadata, structured data and safe JSON-LD serialization |
| `src/content` | Editorial copy, translations, guide selections, route catalogs and public content fragments |
| `src/config` | Pure configuration validation, public projection and guarded private environment access |
| `src/lib` | Shared Three.js types/reflections and static image loader |
| `src/styles` | Existing global theme, responsive layout and accessibility styles |

Routes compose features, content and server entry points. Features may depend on another feature's specific domain or rendering module where that reflects actual collaboration; they do not import App Router pages. Pure ritual types and shared Three.js types remove the previous type coupling. There are no broad barrel exports or generic base services. The import audit resolves relative and alias imports, detects cycles including type-only dependencies, and checks transitive client imports for guarded/private/Node modules. Next's production compiler independently enforces `server-only` imports.

The Canvas component now composes the existing environment, lights, camera, murtis and physical samagri. Samagri geometry and pointer coordination have separate modules. Darshan composes settings, guides and fallback UI; focused hooks own audio cleanup, browser preferences, per-deity guide persistence and ritual session state. The original global stylesheet stays together to preserve cascade order and visual behavior. No animation or rendering framework was replaced.

## Routing and production access

`src/app/(public)` contains explicit home, temple directory, shrine, guide directory and article routes, with parallel Hindi routes. A shallow validated `[information]` segment handles the finite informational page catalog; it cannot swallow nested URLs. Static params and `dynamicParams=false` preserve 404 behavior. The route group does not alter URLs. Since URLs did not change, no redirects were introduced.

All 44 sitemap URLs retain their canonicals, metadata, text, links, headings and structured data under the baseline configuration. The two preference pages remain available and excluded from indexing. `/model-review` and `/api/murti-preview` explicitly return 404 in production before reading development candidates. Route groups are not used as authorization. Diagnostics exposes bounded, origin/consent-gated ingestion only; there is no public diagnostics read interface.

## Server and configuration boundaries

API route files retain Next's route configuration literals and export guarded HTTP implementations. HTTP modules keep request/origin/consent/rate-limit checks at the boundary. Progress payload validation is separate from persistence. Progress and daily metric repositories contain actual database work; a feedback delivery service owns the existing bounded webhook call. Simpler audio and diagnostic operations do not gain artificial service/repository layers.

`config/environment.ts` is a pure parser: it accepts an object and never reads the host environment. `config/server.ts` reads `process.env` behind `server-only` and exports private configuration. Only the explicit `PublicIntegrations` projection is passed into client providers. Database URLs, the feedback webhook and Sentry DSN are not passed to browser components. Missing optional services continue to disable themselves gracefully. `.env` stays at the project root, outside Git, and was not rewritten by the refactor. A separately detected local contact configuration edit is retained; it is reported separately from asset preservation.

Prisma schema, cookie contracts, API response shapes and persistence defaults remain unchanged. No database reset, schema migration or user-data deletion was performed. `npm run db:check` is a read-only connectivity check when `DATABASE_URL` is configured.

## Assets and scripts

Approved models, textures, previews, icons and audio integration files retain their `public/` URLs. Source/candidate models, technical reviews and provenance remain in `assets/`; development model access is production-disabled. Both manifests were relocated without changing their contents. No GLB, texture or source sculpture was regenerated. The only asset-documentation changes replace script/manifest paths; licensing and provenance text are retained.

`scripts/models` contains sculpture/painting/LOD/review tools; `scripts/assets` contains site/ritual asset preparation and validation; `scripts/audits` contains environment, architecture, SEO and performance checks. `scripts/lib` contains the shared test source resolver and dependency-graph inspection. Existing npm commands retain their purposes. `npm run project:structure` regenerates both clean tree reports without dependencies, caches or generated test reports.

The preservation audit compares this local migration's baseline hashes when available. It distinguishes immutable file changes, the two permitted README path substitutions, and local `.env` drift without printing values. A fresh checkout has no migration baseline, so the audit then checks imports/boundaries rather than claiming a historical byte comparison.

## Compatibility and operational decisions

The alias is `@/* -> ./src/*`; Tailwind scans `src/**/*.{ts,tsx}`; the image loader points to `src/lib/images`. Installed Next 15 retains `src/middleware.ts`, rather than adopting the newer proxy convention. Type checking first runs `next typegen`, allowing route types to be generated on a fresh checkout. Production, default development, model fixtures and privacy fixtures retain separate build caches.

No new mandatory environment variables, deployment services, dependencies, microservices, background queues or authentication system were introduced. The app still needs a Node runtime for middleware and APIs. See [production configuration](PRODUCTION.md) for optional credentials, DNS/TLS, indexing and retention. Real-device rendering, live provider accounts and configured database behavior remain separate deployment checks.
