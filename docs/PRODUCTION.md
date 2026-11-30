# Production setup

The configured canonical origin is **https://darshan.adeshgupta.site**. The local application is implemented; hosting, DNS, account verification and live provider validation still require the owner. No provider credentials were invented. `.env` was created only after confirming it did not exist.

## Environment

The actual `.env` and the shareable `.env.example` exist at the project root. Keep `.env` private. Use the hosting provider's secret/environment settings in production. Never copy server secrets into a `NEXT_PUBLIC_` variable. Run `npm run env:check` to print readiness flags without printing credentials. Environment changes require a rebuild and restart because public pages and public settings are prerendered.

| Variable | Current setting / purpose | Obtain or configure |
| --- | --- | --- |
| `SITE_URL` | `https://darshan.adeshgupta.site` | Owner-supplied canonical HTTPS origin |
| `INDEXING_ENABLED` | `false` during local/staging review | Set `true` for the reviewed public deployment, then rebuild |
| `ENFORCE_HTTPS` | `true`; localhost is exempt | Terminate TLS at the host/reverse proxy |
| `ORGANIZATION_NAME` | Blank; no invented operator organization | Actual legal/public operator name, if applicable |
| `CONTACT_EMAIL` | Configured locally; provide the intended public support address at deployment | An owner-controlled public support address |
| `SEARCH_CONSOLE_VERIFICATION` | Blank; no meta tag emitted | Search Console URL-prefix property → HTML tag → copy only its `content` token |
| `DATABASE_URL` | Blank; local progress remains the default | A managed PostgreSQL connection string with TLS and least-privilege access |
| `NEXT_PUBLIC_ANALYTICS_MODE` | `off`; choose **one** of `off`, `ga4`, `gtm` | Never enable both implementations |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Blank | GA4 Admin → Data streams → Web stream → `G-…` |
| `NEXT_PUBLIC_GTM_CONTAINER_ID` | Blank | Google Tag Manager → Web container → `GTM-…` |
| `ANALYTICS_CONFIGURATION_REVIEWED` | `false` | Set true only after the account/container configuration below is reviewed |
| `NEXT_PUBLIC_CLARITY_ENABLED` | `false` | Optional feature switch |
| `NEXT_PUBLIC_CLARITY_PROJECT_ID` | Blank | Clarity project → Settings → Setup |
| `CLARITY_CONFIGURATION_REVIEWED` | `false` | Set true only after masking, audience and route restrictions are reviewed |
| `NEXT_PUBLIC_MONITORING_ENABLED` | `false` | Optional feature switch |
| `SENTRY_DSN` | Blank; **server only** | Hosted Sentry project → Settings → Client Keys (DSN) |
| `AGGREGATE_METRICS_ENABLED` | `false` | Optional consented first-party daily histogram counters |
| `FEEDBACK_WEBHOOK_URL` | Blank; network submission is disabled | Owner-controlled HTTPS receiver accepting `{category,message}` JSON; no redirects |

Official setup references: [Search Console](https://support.google.com/webmasters/answer/9008080), [GA4](https://support.google.com/analytics/answer/9304153), [GTM](https://support.google.com/tagmanager/answer/14842164), [Clarity](https://learn.microsoft.com/en-us/clarity/setup-and-installation/getting-started), [Sentry DSN](https://docs.sentry.io/concepts/key-terms/dsn-explainer/), [PostgreSQL connection strings](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNSTRING).

Optional service credentials and operator name remain missing; the local contact address is now configured. They are optional for local darshan. Operator details and an editorial/privacy review should be completed before a public launch.

## Install and deploy

Application code lives in `src/`; `.env`, `public/`, `prisma/` and build configuration remain at the project root. `@/*` resolves to `src/*`. Next 15 uses `src/middleware.ts`. The architecture refactor introduces no required environment variables or schema changes. Keep approved runtime assets checked in; asset regeneration is optional authoring work, not a deployment prerequisite. `npm run typecheck` first generates route types. See [architecture](ARCHITECTURE.md) and [verification](REFACTOR-VALIDATION.md).

Use Node 24+ for this project's test commands. From this directory:

```sh
npm ci
npm run env:check
npm run typecheck
npm run lint
npm test
npm run audit:architecture
npm run db:check
npm run build
npm start
```

Serve this Next.js application with a Node runtime, not a static-file-only host: APIs and middleware need a server. Production uses `.next-production`; development uses `.next`. Keep port 3000 behind the TLS host/proxy in production. Set the DNS record for `darshan.adeshgupta.site` to the chosen host as instructed by that host; enable its TLS certificate and canonical host redirect. Do not add guessed DNS targets.

Check `/`, all eight `/temple/{id}` pages, `/hi/temple/ganesh`, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, static assets and the custom 404 through the real HTTPS hostname. Confirm HTTPS redirects preserve paths, headers remain intact, and logs do not retain private query strings, request bodies or sensitive referrers. The application cannot control a hosting vendor's access logs, analytics or CDN telemetry.

The app currently emits `noindex` and robots `Disallow: /`. After deployment and content review, set `INDEXING_ENABLED=true`, rebuild and redeploy. Check both HTML robots metadata and response `X-Robots-Tag`; neither should contain `noindex` on public pages. Preference pages, APIs and interaction query URLs remain excluded intentionally. Avoid carrying staging headers into production at a proxy.

If a build reports `Invalid environment: NEXT_PUBLIC_ANALYTICS_MODE`, check the hosting environment as well as your local `.env`. The value must be exactly `off`, `ga4`, or `gtm`. Google Tag Manager uses `gtm`; `htm` is a typo. Enter the value without surrounding quotation marks in a hosting dashboard, save it for the relevant deployment environment, then rebuild/redeploy. Editing the ignored local `.env` does not update hosting settings. This configuration error can appear while Next collects `/_not-found` because the root layout reads the shared configuration.

## Vercel deployment

The checked-in `vercel.json` selects the `nextjs` framework, runs `npm run build`, and sets the output directory to `.next-production`, matching this project's production `distDir` in `next.config.ts`. In Vercel project settings, use the repository root (`.`), the Next.js preset and `.next-production` output. The framework adapter packages prerendered routes, APIs and middleware together. The output path must be explicit because Vercel's packaging phase can otherwise look for `.next` even after the production build writes `.next-production`.

A project set to **Other** can finish `next build` successfully while publishing only `public/`. This produces Vercel's platform `404 NOT_FOUND` on `/` and `/api/health`, even though the build lists application pages. Correct the framework/output settings and create a new production deployment. Changing settings alone does not rebuild an existing deployment. See [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build).

Keep hosted credentials in Vercel Environment Variables and assign `darshan.adeshgupta.site` to this project's production environment. Verify the live homepage, a shrine, `/api/health`, `/sitemap.xml` and an invalid path after deployment. Local `.env` is ignored by Git and is not uploaded as deployment configuration.

## Google discovery

1. Add `https://darshan.adeshgupta.site/` as a Search Console **URL-prefix** property. Use the HTML meta token in `SEARCH_CONSOLE_VERIFICATION`, rebuild, deploy and click Verify in the account. Alternatively choose a Domain property and add Google's exact DNS TXT record using your DNS provider. DNS verification does not require an application token.
2. Submit `https://darshan.adeshgupta.site/sitemap.xml`. It lists 44 public English/Hindi URLs and reciprocal language alternates. Sitemap inclusion does not guarantee indexing.
3. Use URL Inspection on the homepage, one English shrine, its Hindi alternate and one guide. Run Test Live URL, inspect the rendered HTML and Google-selected canonical, then request indexing where appropriate.
4. Review Page indexing for blocked/duplicate/error pages, Performance for clicks/impressions/search queries, and Core Web Vitals after enough real traffic. Use Lighthouse/PageSpeed Insights for lab diagnostics while field data accumulates. Search Console reporting and ranking are not immediate.
5. Paste the generated HTML/JSON-LD into [Schema.org Validator](https://validator.schema.org/) and test supported rich-result types with [Google Rich Results Test](https://search.google.com/test/rich-results). Repeat using live URLs after deployment. WebSite, BreadcrumbList, WebApplication and genuine Article data are present; not every schema type earns a Google rich result. Organization data is emitted only when a real operator name is configured. No ratings or addresses are invented.
6. Inspect social previews on the live host using the platforms' sharing tools. The eight shrine images and home image are 1200 × 630 JPEGs. Platforms cache previews; Instagram's display depends on the product surface and cannot be guaranteed by Open Graph alone.

No Search Console ownership verification, live Google rich-results validation, indexing, ranking or deployment has been completed in this local workspace. See [Google's Search Console guide](https://developers.google.com/search/docs/monitor-debug/search-console-start) and [structured-data requirements](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data).

## Analytics account configuration

Optional analytics run only after explicit consent and only on clean About, Help, Privacy, Terms, Cookies and Contact URLs (including Hindi equivalents). The home page, shrine pages, guides, daily darshan, festival pages, preferences, all query/hash URLs and ritual interactions are excluded. Events are reconstructed from a fixed allowlist; arbitrary dataLayer fields, shrine names, prayers, form contents, saved preferences, error text and private URLs are not forwarded. Sharing and language events are forwarded only if they occur on an eligible informational page.

The provider executes inside an opaque `sandbox="allow-scripts"` iframe with no parent DOM, storage or referrer access. One manual pageview is sent after the frame handshake; the GA4 and GTM modes are mutually exclusive. This limits attribution and cross-page session reporting intentionally. Ads storage, ad user data, ad personalization and Google signals remain disabled. The implementation uses consent gating with no provider request before opt-in, rather than pre-consent cookieless pings. See [Google Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode).

For **direct GA4**, set mode `ga4`, the real measurement ID, then disable **Enhanced Measurement** (including history/page-change pageviews, form, scroll, outbound-click and site-search collection) in the web stream. The code sets `send_page_view:false`; this alone does not disable account-side automatic collection. Review data retention, Google signals, ads links and reporting identity. Only then set the review flag true and test the real property using DebugView/Realtime after consent. See [manual pageviews](https://developers.google.com/analytics/devguides/collection/ga4/views?technology=websites).

For **GTM**, set mode `gtm` and the real container ID. The iframe dataLayer supplies `dd_page_view`, `dd_navigation`, `dd_session_engagement`, `dd_application_load`, `dd_language_change`, `dd_share`, `dd_outbound_link`, and `dd_interface_error`. Configure Custom Event triggers, map only the fixed safe fields, and disable the Google tag's automatic pageview. Do not add All Pages pageview, History Change, arbitrary DOM/custom HTML, user-property, ads or URL-scraping tags. Disable GA4 Enhanced Measurement here too. A published container is executable third-party code: the application cannot make an arbitrary owner-edited container safe. Review and test it before enabling the review flag. Do not install a second Google tag in the root layout or host.

## Clarity and monitoring

Clarity needs separate recording consent. It can run only on clean About/Help pages, with the entire body masked, generic shell links and a clean informational referrer. Full-document navigation unloads the recording runtime before a shrine/contact page. Withdrawal reloads the page to stop an already loaded recorder. Set **Strict masking** in the actual project and verify network recordings contain no sensitive data. Clarity's own URL masking does not by itself cover every clicked/referrer URL. Review [Clarity consent v2](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2), [FAQ](https://learn.microsoft.com/en-us/clarity/faq) and its restriction on websites targeting people under 18 in [Getting started](https://learn.microsoft.com/en-us/clarity/setup-and-installation/getting-started). If that restriction cannot be satisfied, leave Clarity disabled.

Sentry is a minimal **server-side envelope sender**, not a browser session recorder or full tracing SDK. Consented client diagnostics send only predefined codes to the first-party API; it forwards a generic event without browser IP, URL, user, stack, exception message, breadcrumbs, religious state, authentication or replay. Configured server API failures may also emit generic codes. See the [Sentry envelope protocol](https://develop.sentry.dev/sdk/foundations/envelopes/). A real DSN/account test and alert setup remain necessary. This privacy choice limits debugging detail.

With `AGGREGATE_METRICS_ENABLED=true`, separate diagnostics consent enables LCP/INP/CLS/TTFB, GLB load and safe interaction measurements. Stored records are only UTC day, metric, broad information/experience category, quality bucket and count. Without PostgreSQL these are volatile per-process counters; with it, old histogram rows are removed after 30 days during ingestion. No visitor identifiers, shrine names, event-level timings or public metrics endpoint are stored. Counts cannot establish a precise field p75 INP/LCP; use a suitably reviewed field measurement service or extend privacy-preserving aggregation before claiming p75 compliance.

## Optional database and feedback

Default progress is local. Database guide progress requires a configured database **and** the user's explicit device opt-in in settings. It uses an HTTP-only SameSite Strict 90-day device cookie and an anonymous record; disabling it deletes that device's record/cookie. It does not create an account or synchronize devices.

For a new development database use `npm run db:push`. For production, review `prisma/schema.prisma`, prepare and review a migration against the actual existing database, take a backup, then apply it using your deployment migration process. This repository had no existing migration history; no live schema was changed. Both `Progress` and `DailyMetric` tables are required when persistence is enabled. Schedule deletion of `Progress` rows whose `updatedAt` is older than 90 days and `DailyMetric` rows older than 30 UTC days, even if ingestion stops. The SQL reference is in `prisma/retention.sql`.

Feedback supports local download immediately. Network submission stays disabled until a private HTTPS webhook is configured. The receiver gets only the user's chosen category and message; it must implement its own authentication/access control, retention and deletion policy. The UI asks visitors not to submit personal/prayer information. A free-text message can still contain user-entered sensitive information; review your receiver and privacy notice before enabling it.

The CSP retains `unsafe-inline` for Next's static hydration scripts/styles, plus `wasm-unsafe-eval` for local decoders; production JavaScript `unsafe-eval` is absent. A strict per-request nonce deployment would require changing static rendering/caching. API rate limits are bounded **per worker**, not a distributed abuse-control service. Add host-level rate limits and request-size limits appropriate to public traffic. Public policy copy describes current behavior and needs an owner/legal review; no legal-compliance certification is claimed.
