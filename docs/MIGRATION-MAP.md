# File migration map and change inventory

All 82 original source/script paths below map to existing final files. Multiple destinations identify extracted responsibilities. This is the final layout, not a list of temporary migration locations. For a machine-readable mapping see [MIGRATION-MAP.json](MIGRATION-MAP.json).

## Relocated and split files

| Previous path | Final path(s) |
| --- | --- |
| `app/error.tsx` | `src/app/error.tsx` |
| `app/globals.css` | `src/styles/globals.css` |
| `app/icon.svg` | `src/app/icon.svg` |
| `app/layout.tsx` | `src/app/layout.tsx` |
| `app/manifest.ts` | `src/app/manifest.ts` |
| `app/not-found.tsx` | `src/app/not-found.tsx` |
| `app/page.tsx` | `src/app/(public)/page.tsx` |
| `app/robots.ts` | `src/app/robots.ts` |
| `app/sitemap.ts` | `src/app/sitemap.ts` |
| `app/favicon.ico/route.ts` | `src/app/favicon.ico/route.ts` |
| `app/model-review/page.tsx` | `src/app/model-review/page.tsx` |
| `app/[...slug]/page.tsx` | `src/app/(public)/guides/page.tsx`<br>`src/app/(public)/hi/page.tsx`<br>`src/app/(public)/temple/page.tsx`<br>`src/app/(public)/[information]/page.tsx`<br>`src/app/(public)/temple/[deity]/page.tsx`<br>`src/app/(public)/hi/guides/page.tsx`<br>`src/app/(public)/hi/temple/page.tsx`<br>`src/app/(public)/hi/[information]/page.tsx`<br>`src/app/(public)/hi/temple/[deity]/page.tsx`<br>`src/app/(public)/hi/guides/[article]/page.tsx`<br>`src/app/(public)/guides/[article]/page.tsx`<br>`src/seo/public-page-metadata.ts` |
| `app/api/analytics-frame/route.ts` | `src/app/api/analytics-frame/route.ts`<br>`src/server/http/analytics-frame.ts`<br>`src/integrations/analytics/server/frame-document.ts` |
| `app/api/audio/route.ts` | `src/app/api/audio/route.ts`<br>`src/server/http/audio.ts` |
| `app/api/diagnostics/route.ts` | `src/app/api/diagnostics/route.ts`<br>`src/server/http/diagnostics.ts` |
| `app/api/feedback/route.ts` | `src/app/api/feedback/route.ts`<br>`src/server/http/feedback.ts`<br>`src/features/feedback/lib/validation.ts`<br>`src/server/services/feedback-delivery.ts` |
| `app/api/health/route.ts` | `src/app/api/health/route.ts` |
| `app/api/metrics/route.ts` | `src/app/api/metrics/route.ts`<br>`src/server/http/metrics.ts`<br>`src/server/repositories/metrics.ts` |
| `app/api/murti-preview/route.ts` | `src/app/api/murti-preview/route.ts`<br>`src/server/http/murti-preview.ts` |
| `app/api/progress/route.ts` | `src/app/api/progress/route.ts`<br>`src/server/http/progress.ts`<br>`src/server/validation/progress.ts`<br>`src/server/repositories/progress.ts` |
| `components/abhishek-effect.tsx` | `src/features/pooja/components/abhishek-effect.tsx` |
| `components/button.tsx` | `src/components/ui/button.tsx` |
| `components/darshan.tsx` | `src/features/darshan/components/darshan-experience.tsx`<br>`src/features/darshan/components/darshan-settings.tsx`<br>`src/features/darshan/components/guided-pooja.tsx`<br>`src/features/darshan/components/legacy-landing.tsx`<br>`src/features/darshan/components/scene-fallback.tsx`<br>`src/features/darshan/hooks/use-experience-preferences.ts`<br>`src/features/darshan/hooks/use-guide-progress.ts`<br>`src/features/audio/hooks/use-devotional-audio.ts`<br>`src/features/pooja/hooks/use-shrine-ritual-state.ts` |
| `components/deity-illustration.tsx` | `src/features/deities/components/deity-illustration.tsx` |
| `components/deity-model.tsx` | `src/features/deities/components/deity-model.tsx` |
| `components/experience-host.tsx` | `src/features/darshan/components/experience-host.tsx` |
| `components/feedback-form.tsx` | `src/features/feedback/components/feedback-form.tsx`<br>`src/features/feedback/lib/validation.ts` |
| `components/jaladhari.tsx` | `src/features/pooja/components/jaladhari.tsx` |
| `components/language-link.tsx` | `src/components/navigation/language-link.tsx` |
| `components/murti-model.tsx` | `src/features/deities/components/murti-model.tsx` |
| `components/murti-review.tsx` | `src/features/deities/components/murti-review.tsx` |
| `components/physical-access.tsx` | `src/features/interaction/components/physical-access.tsx` |
| `components/physical-samagri.tsx` | `src/features/pooja/components/samagri-world.tsx`<br>`src/features/interaction/components/physical-controller.tsx` |
| `components/privacy-preferences.tsx` | `src/features/privacy/components/privacy-preferences.tsx` |
| `components/privacy-provider.tsx` | `src/features/privacy/components/privacy-provider.tsx`<br>`src/integrations/analytics/components/analytics-transport.tsx`<br>`src/integrations/analytics/use-clarity-recording.ts` |
| `components/public-pages.tsx` | `src/features/darshan/pages/home-page.tsx`<br>`src/features/darshan/pages/shrine-page.tsx`<br>`src/features/deities/components/temple-cards.tsx`<br>`src/content/components/article-page.tsx`<br>`src/app/(public)/_pages/information-page.tsx`<br>`src/features/deities/pages/shrine-directory.tsx`<br>`src/content/components/guide-directory.tsx`<br>`src/content/components/about.tsx`<br>`src/content/components/help.tsx`<br>`src/features/privacy/pages/privacy-policy.tsx`<br>`src/content/components/terms.tsx`<br>`src/features/privacy/pages/cookie-policy.tsx`<br>`src/features/feedback/pages/contact.tsx`<br>`src/features/darshan/pages/daily-darshan.tsx`<br>`src/content/components/festivals.tsx` |
| `components/ritual-reflections.ts` | `src/lib/three/reflections.ts` |
| `components/shivling.tsx` | `src/features/deities/components/shivling.tsx` |
| `components/site-diagnostics.tsx` | `src/integrations/monitoring/components/site-diagnostics.tsx` |
| `components/site-shell.tsx` | `src/components/layout/site-shell.tsx` |
| `components/temple-interaction.tsx` | `src/features/temple/components/camera-controller.tsx` |
| `components/temple-pillars.tsx` | `src/features/temple/components/temple-pillars.tsx` |
| `components/temple-scene.tsx` | `src/features/temple/components/temple-scene.tsx`<br>`src/features/temple/components/temple-environment.tsx`<br>`src/features/temple/components/temple-lighting.tsx` |
| `components/visitor-tools.tsx` | `src/features/darshan/components/visitor-tools.tsx` |
| `lib/audio.ts` | `src/features/audio/lib/temple-audio.ts` |
| `lib/db.ts` | `src/server/db/client.ts` |
| `lib/deities.ts` | `src/features/deities/domain/deities.ts`<br>`src/features/audio/lib/deity-audio-paths.ts`<br>`src/content/pooja-guides.ts` |
| `lib/editorial.ts` | `src/content/editorial.ts` |
| `lib/env.ts` | `src/config/environment.ts`<br>`src/config/validation.ts`<br>`src/config/public.ts`<br>`src/config/server.ts` |
| `lib/experience-copy.json` | `src/content/translations/experience-copy.json` |
| `lib/metrics.ts` | `src/integrations/monitoring/metrics.ts` |
| `lib/monitoring.ts` | `src/integrations/monitoring/server/sentry.ts` |
| `lib/murti-assets.ts` | `src/features/deities/lib/murti-assets.ts` |
| `lib/murti-manifest.json` | `src/features/deities/assets/murti-manifest.json` |
| `lib/physical-interaction.ts` | `src/features/interaction/lib/physical-interaction.ts` |
| `lib/physical-rituals.ts` | `src/features/pooja/domain/physical-rituals.ts`<br>`src/features/pooja/domain/placements.ts` |
| `lib/privacy.ts` | `src/features/privacy/lib/consent.ts`<br>`src/integrations/analytics/events.ts`<br>`src/integrations/monitoring/diagnostics.ts` |
| `lib/public-routes.ts` | `src/content/public-routes.ts` |
| `lib/ritual-manager.ts` | `src/features/pooja/domain/ritual-state.ts` |
| `lib/rituals.ts` | `src/content/pooja-guides.ts`<br>`src/features/pooja/types.ts` |
| `lib/samagri-manifest.json` | `src/features/pooja/assets/samagri-manifest.json` |
| `lib/security.ts` | `src/server/security/request-security.ts`<br>`src/server/security/headers.ts`<br>`src/server/security/consent.ts` |
| `lib/seo.ts` | `src/seo/metadata.ts`<br>`src/seo/json-ld.ts` |
| `lib/shiva-layout.ts` | `src/features/deities/domain/shiva-layout.ts` |
| `lib/site-content.ts` | `src/content/site-content.ts` |
| `lib/static-image-loader.ts` | `src/lib/images/static-image-loader.ts` |
| `lib/temple-layout.ts` | `src/lib/three/types.ts`<br>`src/features/temple/domain/camera-layout.ts`<br>`src/features/pooja/domain/offering-layout.ts` |
| `scripts/audit-interaction.mjs` | `scripts/audits/audit-interaction.mjs` |
| `scripts/audit-lighthouse.mjs` | `scripts/audits/audit-lighthouse.mjs` |
| `scripts/audit-seo.mjs` | `scripts/audits/audit-seo.mjs` |
| `scripts/build-samagri.mjs` | `scripts/assets/build-samagri.mjs` |
| `scripts/check-env.mjs` | `scripts/audits/check-env.mjs` |
| `scripts/check-samagri.mjs` | `scripts/assets/check-samagri.mjs` |
| `scripts/murti-pipeline.mjs` | `scripts/models/murti-pipeline.mjs` |
| `scripts/paint-ganesh-scan.mjs` | `scripts/models/paint-ganesh-scan.mjs` |
| `scripts/paint-murti.mjs` | `scripts/models/paint-murti.mjs` |
| `scripts/prepare-ganesh-scan.mjs` | `scripts/models/prepare-ganesh-scan.mjs` |
| `scripts/prepare-shiva-stone.mjs` | `scripts/assets/prepare-shiva-stone.mjs` |
| `scripts/prepare-site-assets.mjs` | `scripts/assets/prepare-site-assets.mjs` |
| `scripts/register-painted-murtis.mjs` | `scripts/models/register-painted-murtis.mjs` |
| `scripts/sculpt-deities.mjs` | `scripts/models/sculpt-deities.mjs` |
| `middleware.ts` | `src/middleware.ts` |

## Removed paths

The old root `app/`, `components/`, `lib/`, `middleware.ts` and flat script paths were removed after migration. Their implementations are accounted for above. The broad `[...slug]` resolver was replaced with explicit route wrappers and validated shallow information pages. Intermediate modules `src/features/darshan/pages/public-pages.tsx`, `src/features/privacy/lib/privacy.ts` and `src/features/temple/domain/temple-layout.ts` were removed after their responsibilities were split. No source model, runtime asset, provenance record, database schema or user data was removed.

## Created files

New paths relative to the initial staged snapshot (there is no first commit yet). This includes relocated files; consult the mapping above for their origins. No commit or push was made.

- `docs/ARCHITECTURE.md`
- `docs/MIGRATION-MAP.json`
- `docs/MIGRATION-MAP.md`
- `docs/REFACTOR-VALIDATION.md`
- `playwright.production.config.ts`
- `scripts/assets/build-samagri.mjs`
- `scripts/assets/check-samagri.mjs`
- `scripts/assets/prepare-shiva-stone.mjs`
- `scripts/assets/prepare-site-assets.mjs`
- `scripts/audits/architecture.mjs`
- `scripts/audits/audit-interaction.mjs`
- `scripts/audits/audit-lighthouse.mjs`
- `scripts/audits/audit-seo.mjs`
- `scripts/audits/check-env.mjs`
- `scripts/audits/database.mjs`
- `scripts/audits/project-structure.mjs`
- `scripts/audits/public-contracts.mjs`
- `scripts/lib/register-source.mjs`
- `scripts/lib/source-graph.mjs`
- `scripts/models/murti-pipeline.mjs`
- `scripts/models/paint-ganesh-scan.mjs`
- `scripts/models/paint-murti.mjs`
- `scripts/models/prepare-ganesh-scan.mjs`
- `scripts/models/register-painted-murtis.mjs`
- `scripts/models/sculpt-deities.mjs`
- `src/app/(public)/[information]/page.tsx`
- `src/app/(public)/_pages/information-page.tsx`
- `src/app/(public)/guides/[article]/page.tsx`
- `src/app/(public)/guides/page.tsx`
- `src/app/(public)/hi/[information]/page.tsx`
- `src/app/(public)/hi/guides/[article]/page.tsx`
- `src/app/(public)/hi/guides/page.tsx`
- `src/app/(public)/hi/page.tsx`
- `src/app/(public)/hi/temple/[deity]/page.tsx`
- `src/app/(public)/hi/temple/page.tsx`
- `src/app/(public)/page.tsx`
- `src/app/(public)/temple/[deity]/page.tsx`
- `src/app/(public)/temple/page.tsx`
- `src/app/api/analytics-frame/route.ts`
- `src/app/api/audio/route.ts`
- `src/app/api/diagnostics/route.ts`
- `src/app/api/feedback/route.ts`
- `src/app/api/health/route.ts`
- `src/app/api/metrics/route.ts`
- `src/app/api/murti-preview/route.ts`
- `src/app/api/progress/route.ts`
- `src/app/error.tsx`
- `src/app/favicon.ico/route.ts`
- `src/app/icon.svg`
- `src/app/layout.tsx`
- `src/app/manifest.ts`
- `src/app/model-review/page.tsx`
- `src/app/not-found.tsx`
- `src/app/robots.ts`
- `src/app/sitemap.ts`
- `src/components/layout/site-shell.tsx`
- `src/components/navigation/language-link.tsx`
- `src/components/ui/button.tsx`
- `src/config/environment.ts`
- `src/config/public.ts`
- `src/config/server.ts`
- `src/config/validation.ts`
- `src/content/components/about.tsx`
- `src/content/components/article-page.tsx`
- `src/content/components/festivals.tsx`
- `src/content/components/guide-directory.tsx`
- `src/content/components/help.tsx`
- `src/content/components/terms.tsx`
- `src/content/editorial.ts`
- `src/content/page-titles.ts`
- `src/content/pooja-guides.ts`
- `src/content/public-routes.ts`
- `src/content/site-content.ts`
- `src/content/translations/experience-copy.json`
- `src/features/audio/hooks/use-devotional-audio.ts`
- `src/features/audio/lib/deity-audio-paths.ts`
- `src/features/audio/lib/temple-audio.ts`
- `src/features/darshan/components/darshan-experience.tsx`
- `src/features/darshan/components/darshan-settings.tsx`
- `src/features/darshan/components/experience-host.tsx`
- `src/features/darshan/components/guided-pooja.tsx`
- `src/features/darshan/components/legacy-landing.tsx`
- `src/features/darshan/components/scene-fallback.tsx`
- `src/features/darshan/components/visitor-tools.tsx`
- `src/features/darshan/hooks/use-experience-preferences.ts`
- `src/features/darshan/hooks/use-guide-progress.ts`
- `src/features/darshan/pages/daily-darshan.tsx`
- `src/features/darshan/pages/home-page.tsx`
- `src/features/darshan/pages/shrine-page.tsx`
- `src/features/deities/assets/murti-manifest.json`
- `src/features/deities/components/deity-illustration.tsx`
- `src/features/deities/components/deity-model.tsx`
- `src/features/deities/components/murti-model.tsx`
- `src/features/deities/components/murti-review.tsx`
- `src/features/deities/components/shivling.tsx`
- `src/features/deities/components/temple-cards.tsx`
- `src/features/deities/domain/deities.ts`
- `src/features/deities/domain/shiva-layout.ts`
- `src/features/deities/lib/murti-assets.ts`
- `src/features/deities/pages/shrine-directory.tsx`
- `src/features/feedback/components/feedback-form.tsx`
- `src/features/feedback/lib/validation.ts`
- `src/features/feedback/pages/contact.tsx`
- `src/features/interaction/components/physical-access.tsx`
- `src/features/interaction/components/physical-controller.tsx`
- `src/features/interaction/lib/physical-interaction.ts`
- `src/features/pooja/assets/samagri-manifest.json`
- `src/features/pooja/components/abhishek-effect.tsx`
- `src/features/pooja/components/jaladhari.tsx`
- `src/features/pooja/components/samagri-world.tsx`
- `src/features/pooja/domain/offering-layout.ts`
- `src/features/pooja/domain/physical-rituals.ts`
- `src/features/pooja/domain/placements.ts`
- `src/features/pooja/domain/ritual-state.ts`
- `src/features/pooja/hooks/use-shrine-ritual-state.ts`
- `src/features/pooja/types.ts`
- `src/features/privacy/components/privacy-preferences.tsx`
- `src/features/privacy/components/privacy-provider.tsx`
- `src/features/privacy/lib/consent.ts`
- `src/features/privacy/pages/cookie-policy.tsx`
- `src/features/privacy/pages/privacy-policy.tsx`
- `src/features/temple/components/camera-controller.tsx`
- `src/features/temple/components/temple-environment.tsx`
- `src/features/temple/components/temple-lighting.tsx`
- `src/features/temple/components/temple-pillars.tsx`
- `src/features/temple/components/temple-scene.tsx`
- `src/features/temple/domain/camera-layout.ts`
- `src/integrations/analytics/components/analytics-transport.tsx`
- `src/integrations/analytics/events.ts`
- `src/integrations/analytics/server/frame-document.ts`
- `src/integrations/analytics/use-clarity-recording.ts`
- `src/integrations/monitoring/components/site-diagnostics.tsx`
- `src/integrations/monitoring/diagnostics.ts`
- `src/integrations/monitoring/metrics.ts`
- `src/integrations/monitoring/server/sentry.ts`
- `src/lib/images/static-image-loader.ts`
- `src/lib/three/reflections.ts`
- `src/lib/three/types.ts`
- `src/middleware.ts`
- `src/seo/json-ld.ts`
- `src/seo/metadata.ts`
- `src/seo/public-page-metadata.ts`
- `src/server/db/client.ts`
- `src/server/http/analytics-frame.ts`
- `src/server/http/audio.ts`
- `src/server/http/diagnostics.ts`
- `src/server/http/feedback.ts`
- `src/server/http/metrics.ts`
- `src/server/http/murti-preview.ts`
- `src/server/http/progress.ts`
- `src/server/repositories/metrics.ts`
- `src/server/repositories/progress.ts`
- `src/server/security/consent.ts`
- `src/server/security/headers.ts`
- `src/server/security/request-security.ts`
- `src/server/services/feedback-delivery.ts`
- `src/server/validation/progress.ts`
- `src/styles/globals.css`
- `tests/architecture.test.mjs`
- `tests/browser/api-compatibility.spec.ts`
- `tests/browser/guide-progress.spec.ts`
- `tests/browser/webgl-lifecycle.spec.ts`

## Modified existing files

Existing tracked paths still present with working-tree modifications:

- `.env.example`
- `.gitignore`
- `README.md`
- `TESTING.md`
- `assets/murtis/README.md`
- `assets/rituals/README.md`
- `docs/CHANGED-FILES.md`
- `docs/FULL-FILE-STRUCTURE.txt`
- `docs/IMPLEMENTATION.md`
- `docs/PERFORMANCE.md`
- `docs/PRODUCTION.md`
- `docs/PROJECT-STRUCTURE.txt`
- `next.config.ts`
- `package.json`
- `tailwind.config.ts`
- `tests/browser/physical-helpers.ts`
- `tests/browser/physical.spec.ts`
- `tests/browser/shrines.spec.ts`
- `tests/core.test.mjs`
- `tests/murti-pipeline.test.mjs`
- `tests/physical.test.mjs`
- `tests/privacy.test.mjs`
- `tsconfig.json`

The ignored local `.env` has a separate contact configuration edit detected after the baseline; current values are retained outside Git. Asset README changes are verified path substitutions. Models, textures, source assets, candidates, reviews, licenses and provenance remain unchanged.

## Configuration changes

- `tsconfig.json`: source alias, isolated cache type includes and generated-output exclusions.
- `tailwind.config.ts`: scan application source under `src/`.
- `next.config.ts`: relocated static image loader; existing cache and deployment behavior retained.
- `package.json`: grouped script locations, shared test loader, route type generation and new verification commands; dependencies unchanged.
- `playwright.production.config.ts`: production regression selection, API and WebGL lifecycle coverage.
- `.gitignore`: isolated production browser output.
- `.env.example`: documentation of the private/public boundary; no new required variables or credentials.
- `next-env.d.ts`: generated by Next for the current route types; no manual framework convention change.

The complete maintained tree is in [PROJECT-STRUCTURE.txt](PROJECT-STRUCTURE.txt). Both tree reports omit dependencies, build caches, temporary fixtures and generated audit/test reports.
