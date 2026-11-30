# Performance measurements

These Lighthouse/interaction measurements predate the architecture refactor. The refactor build reduced homepage First Load JS from approximately 120 kB to 113 kB; Lighthouse and field vitals were not rerun. See [current verification](REFACTOR-VALIDATION.md).

Measured locally on November 30, 2026 using the production build, Lighthouse 13.6.0 and Chrome 158 on Windows. The browser uses SwiftShader software rendering. These are individual lab runs, not production field p75 or physical-device FPS measurements.

## Public homepage

| Measurement | Original mobile | Final mobile | Final desktop |
| --- | ---: | ---: | ---: |
| Lighthouse performance | 39 | 84 | 100 |
| Accessibility | 96 | 100 | 100 |
| Best practices | 100 | 100 | 100 |
| SEO | 100 | 69* | 69* |
| LCP | 11,501.8 ms | 2,787.6 ms | 667.6 ms |
| CLS | 0 | 0 | 0 |
| Total Blocking Time | 12,189 ms | 468.5 ms | 21 ms |
| First Contentful Paint | 953.3 ms | 958.5 ms | 261.8 ms |
| Transferred bytes | 498,657 | 331,017 | 283,089 |

`*` The final local environment deliberately sets `INDEXING_ENABLED=false`. The crawlability audit fails for this reason. The separate 44-page metadata/sitemap audit passes. Enable indexing only in the reviewed public deployment; do not remove the staging guard to improve a local score.

The homepage profiles were taken after the public-bundle trim; subsequent changes affect the deferred 3D experience. The initial public JavaScript reported by Next's build fell from approximately **270 kB to 120 kB**. This is the build's First Load JS estimate, not the total bytes in the browser table. The new homepage starts with HTML and responsive static previews; it does not initialize WebGL or download any deity GLB before explicit entry. The old baseline initialized the interactive scene immediately. This behavioral change is intentional and means the two pages do different startup work.

Mobile uses Lighthouse's default simulated mobile profile (412 × 823, DPR 1.75, CPU slowdown 4, approximately 1.6 Mbps). Desktop uses 1350 × 940 with CPU slowdown 1 and a desktop network profile. Reports retain the exact settings. Two initial final-build attempts failed with Chrome `NO_NAVSTART` trace errors; those are excluded, not reported as zero performance. Final runs initialized the origin first and used `skipAboutBlank` while retaining Lighthouse's cache/storage reset. This workaround is marked `traceWarmup:true` in the summary. Browser state and timing vary, so these are diagnostic comparisons, not controlled statistical benchmarks. The upstream [Lighthouse trace issue](https://github.com/GoogleChrome/lighthouse/issues/15382) describes similar failures.

Saved local artifacts:

- `reports/lighthouse-before-mobile.{json,html}` and its `-summary.json`.
- `reports/lighthouse-final-mobile.{json,html}` and its `-summary.json`.
- `reports/lighthouse-final-desktop.{json,html}` and its `-summary.json`.
- `reports/seo-audit.json`.

## Interaction latency

`node scripts/audits/audit-interaction.mjs` measures trusted touch input with `web-vitals` attribution on the Ganesh page, then opens 3D and uses settings. The viewport is 390 × 844 with touch emulation; network and CPU are unthrottled. The result is cumulative INP for that document, not one independent INP per stage and not field p75. No performance or devotional data is sent to an external service by the audit.

The final sampled values are saved in `reports/interaction-lab.json`. Earlier measurements before idle demand rendering are preserved in `reports/interaction-before-memo.json`; they showed 136 ms for the public favourite interaction and 616 ms after opening 3D settings. A second diagnostic sample identified presentation delay as the largest component. This led to stable scene callbacks, memoization and stopping idle redraws in low graphics mode. Held rituals, camera changes, source movement and a bounded bell animation continue requesting frames.

Final interaction sample (`2026-11-30T10:14:20Z`):

| Stage | Cumulative INP | LCP | CLS |
| --- | ---: | ---: | ---: |
| Public shrine / local favourite | 160 ms | 2,256 ms | 0 |
| Entering the 3D temple | 160 ms | 2,256 ms | 0 |
| After using 3D settings | 408 ms | 2,256 ms | 0 |

The final slowest interaction comprised about 14.7 ms input delay, 4.4 ms processing and 388.9 ms presentation delay. Demand rendering reduced the sampled settings result from 616 ms to 408 ms, but **the 3D result still exceeds the 200 ms INP target**. The dominant remaining cost is presentation in this software-rendered browser, not long event-handler execution. This does not prove how a real mobile GPU behaves; hardware testing and further profiling are required.

## Targets and limits

The desktop LCP, measured CLS and sampled public-page INP meet the requested lab thresholds. **The final simulated mobile LCP of 2.79 seconds still exceeds the 2.5-second target; the sampled 3D settings INP of 408 ms exceeds 200 ms.** Total Blocking Time is not INP. Real field INP, p75 Core Web Vitals, Android/iOS GPU behavior, Safari/Firefox and sustained scene FPS remain unverified.

Deploy to the real HTTPS host, repeat cold-load and interaction profiles on real devices, then evaluate consented field data before making a Core Web Vitals compliance claim. The optional first-party endpoint stores coarse histograms, not exact per-visitor performance traces. Its `model_load` metric is network resource duration for GLBs, not complete GPU/model-readiness timing.

To reproduce the Lighthouse trace workaround in PowerShell:

```powershell
$env:LH_ORIGIN_WARMUP='true'
npm run audit:lighthouse -- final-mobile
npm run audit:lighthouse -- final-desktop
Remove-Item Env:LH_ORIGIN_WARMUP
node scripts/audits/audit-interaction.mjs
```

Run each profile serially on an idle machine with `npm start` serving the production build. See [web.dev's Core Web Vitals definitions](https://web.dev/articles/vitals) for the distinction between lab diagnostics and field assessment.
