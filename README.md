# Divine Darshan

A Next.js / TypeScript devotional web application with eight bilingual public shrines and an optional immersive React Three Fiber experience. Procedural 3D artwork is an original approximation, not a scanned temple or an authoritative depiction. The guides are short educational selections of devotional practices, not complete prescribed rituals.

## Start locally

Requirements: Node.js 24+ and npm. From this directory:

```bash
npm install
npm run dev
```
Open http://localhost:3000. The first run uses local browser storage; no database or account is required. A lockfile is included for repeatable installs (`npm ci`).

### Optional PostgreSQL persistence

The app works locally without a database or account. Server guide progress is available only with `DATABASE_URL` and explicit device opt-in in settings. It uses an HTTP-only SameSite Strict cookie; withdrawal deletes that device record. See [production setup](docs/PRODUCTION.md) for schema migration, retention and server configuration.

## SEO, privacy and production

The canonical origin is `https://darshan.adeshgupta.site`. The actual `.env` and `.env.example` are present; all optional providers remain disabled and indexing remains off until the public deployment is reviewed. Optional service credentials remain blank. The local contact address has been configured separately and is retained.

- [Architecture and decisions](docs/ARCHITECTURE.md)
- [Complete project structure](docs/PROJECT-STRUCTURE.txt)
- [File migration map and inventory](docs/MIGRATION-MAP.md)
- [Refactor verification](docs/REFACTOR-VALIDATION.md)
- [Earlier implementation and audit handover](docs/IMPLEMENTATION.md)
- [Production, credentials, consent and Google indexing setup](docs/PRODUCTION.md)
- [Performance measurements](docs/PERFORMANCE.md)
- [Changed-file inventory](docs/CHANGED-FILES.md)
- [Validation commands and results](TESTING.md)

The homepage loads a responsive static preview first. Choose **Enter 3D temple** to load the interactive scene, or use **Begin guided pooja** on a shrine page. Public guidance and shrine descriptions work without JavaScript or WebGL.

## Experience

- All eight shrines retain their existing optimized murti GLBs, navigation and introductory guides. Jal Abhishek and bilva are configured only for Shiva. Each shrine retains its own offerings during the browser session.
- Pooja controls are physical 3D objects. There is no samagri panel, action card grid, circular pad or automatic ritual button. The canvas fills the available mobile viewport.
- Hold the brass kalash and move it above the Shivling. It tilts smoothly and pours from its actual mouth while held in the offering zone. Release or leave the zone to stop immediately; the kalash returns upright. A stationary long hold also lifts it to the zone for touch access. There is no offering-duration timer.
- During Jal Abhishek, visible water rivulets run down the Shivling into basin ripples and the drain. The surface animation stops with pouring; reduced-motion mode shows a still water surface. Low graphics uses fewer mesh segments without a fluid simulation or additional texture downloads.
- Drag an individual flower, bilva leaf or prasad item to the subtle target. Tap an item and then the target as a single-pointer alternative. Offered items settle and remain visible; source counts and geometry are bounded.
- Pick up a small scoop from the stationary chandan bowl and apply it to the configured forehead zone. Persistent marks use deity-specific patterns and surface orientation.
- Tap the unlit diya to ignite one persistent flame and warm light. Tap the hanging bell for a damped swing, independent clapper and bounded synthesized bell sound. Hold the physical thali and move it clockwise to perform aarti; release to return it.
- Tab focuses the actual objects. Enter offers a consumable or activates the diya/bell. Hold Space for the kalash/thali; arrows move the object; release returns it. Escape, pointer cancellation, loss of capture, hidden tabs, shrine switches and window blur safely end continuous interaction.
- Display/audio settings include reduced motion, graphics quality, volume, illustration mode and clearing a shrine's offerings. The illustration fallback is an honest static darshan, with no simulated 3D controls.
- Existing educational guides, mantra recording integration, local guide progress and optional Shiva database persistence are retained. No authentic recordings are bundled. Festival dates are not calculated.

Rendering uses Meshopt/WebP GLBs, cached geometry/textures, material cleanup, instanced source and offered items, soft contact shadows, cached temple shadows, a limited number of dynamic lights and reused water particle buffers. Low graphics mode renders on demand while idle and retains timed bell animation. Frame pacing targets 60 Hz desktop and 30 Hz mobile while interacting; real-device FPS remains a deployment check; automated accessibility results are documented in TESTING.md.

The implementation is split between `src/features/pooja/domain/physical-rituals.ts` (tradition/positions/zones), `src/features/interaction/lib/physical-interaction.ts` (state machine), `src/features/pooja/components/samagri-world.tsx` (3D objects) and `src/features/interaction/components/physical-controller.tsx` (raycasting), and `src/features/pooja/components/abhishek-effect.tsx` (ballistic water). `npm run samagri:build` regenerates the project-owned props. The thirteen GLBs total roughly 400 KB; see `src/features/pooja/assets/samagri-manifest.json` for exact sizes and geometry counts.

## References & content policy

The Shiva practice references below support that guide. The new shrine guides are simple editorial reflections, not a claim of a deity-specific prescribed liturgy.

- https://www.kamakoti.org/kamakoti/details/shivapuranam5.html — Sri Kanchi Kamakoti Peetham, Shiva Purana worship method of Shiva Lingas.
- https://www.drikpanchang.com/hindu-gods/trimurti/lord-shiva/info/puja-vidhi/lord-shiva-puja-vidhi.html — Shodashopachara Shiva Puja Vidhi.

The sources document offerings and worship practices; the app's simplified ordering and common invocation are editorial adaptations, not quotations or a claim of ritual authority. Regional and sampradaya variations require review by a qualified practitioner. Do not suggest that digital actions replace physical worship.

Iconography references for Vishnu and Krishna: [TTD on the Sudarshana Chakra](https://news.tirumala.org/sudarshana-chakram-the-divine-discus-for-protection/), [ISKCON Educational Services on Krishna](https://iskconeducationalservices.org/HoH/further-information-and-teaching-resources-secondary/photocard-texts/krishna/).

## Structure

- `src/app/`: App Router pages, layouts, metadata and thin REST routes.
- `src/features/`: temple, deities, pooja, interaction, audio, darshan, privacy and feedback.
- `src/components/`: reusable UI, layout and navigation.
- `src/server/`: guarded HTTP implementations, security, validation, persistence and delivery.
- `src/integrations/`: optional consent-gated analytics and minimal monitoring.
- `src/config/`, `src/seo/`, `src/content/`, `src/lib/`, `src/styles/`: configuration, public metadata, editorial copy, shared infrastructure and styles.
- `prisma/`: unchanged optional persistence schema and retention reference.
- `public/`: approved runtime models, textures, previews, icons and audio instructions.
- `assets/`: original/candidate artwork, reviews and provenance.
- `scripts/{models,assets,audits,lib}/`: tools grouped by purpose.

See [every maintained file](docs/PROJECT-STRUCTURE.txt) and the [old-to-new map](docs/MIGRATION-MAP.md). Regenerate the tree with `npm run project:structure`.

## Validation

`npm run typecheck`, `npm test` (Node 24+), `npm run test:e2e`, and `npm run build` validate types, camera bounds/state, browser interactions, and production output. The Playwright suite uses installed Google Chrome and covers desktop and emulated mobile touch. See `TESTING.md` for coverage and remaining device checks.

Production builds use `.next-production` so they do not overwrite the development server's `.next` cache. Run `npm run build` followed by `npm start` for production.

## Realistic murti asset workflow

The seven new shrines load the desktop/mobile GLBs registered in `src/features/deities/assets/murti-manifest.json`. Ganesh uses a CC0 museum scan with reference-inspired paint; the other six use project-owned simplified sculptures with multi-view textures. These are optimized interactive assets, not commissioned high-detail master sculptures. See `assets/murtis/README.md` for provenance and validation.

`assets/murtis/briefs.json` contains the art direction, iconography and required separate accessories for Ganesh, Vishnu, Lakshmi, Durga, Hanuman, Krishna and Ram. `npm run models:briefs` emits seven generation inputs for the Tripo P2 endpoint on fal. This command only prints inputs; it does not submit a paid generation request.

After receiving a real, licensed or generated source GLB:

```bash
npm run models:prepare -- ganesh path/to/actual-ganesh-source.glb
npm run models:check -- desktop assets/murtis/candidates/ganesh/desktop.candidate.glb
npm run models:check -- mobile assets/murtis/candidates/ganesh/mobile.candidate.glb
```

Preparation normalizes the ground-centered pivot to a 1 m model height, removes cameras/lights, preserves separate meshes and UVs, creates desktop/mobile LODs, compresses geometry with Meshopt and embeds WebP PBR textures. Normals and packed data maps use lossless texture compression. Target budgets are 20-40k desktop triangles, 5-15k mobile triangles, maximum 2048px textures and less than 3,000,000 bytes per GLB. Maps must include base color, normal, metallic/roughness and AO; an ORM map can pack AO/Roughness/Metallic into RGB. Missing maps are rejected rather than replaced with invented detail. A low-detail source is never subdivided to fake a qualifying polygon count.

Each candidate has a technical report and a separate `review.json`. Review the front/back/left/right views of both LODs, peaceful expression and traditional attributes, UV seams, material response, thin accessories and internal/background geometry. Record source/license, separate accessory names and a forehead position in normalized model coordinates. Automated metrics do not establish iconographic accuracy or sculptural quality.

After those checks, `npm run models:publish -- ganesh` revalidates the actual candidate bytes, checks the review and accessory records, and copies the accepted GLBs into `public/models/murtis/ganesh/`. It registers the asset in `src/features/deities/assets/murti-manifest.json`. The R3F loader then selects the desktop/mobile file, retains its PBR materials, fits it to the existing sanctum and uses the recorded forehead for chandan and raycast interactions. No decoder download is needed from an external CDN.

`npm run test:models` tests this pipeline using synthetic spheres in the ignored `.tmp/` directory. Those fixtures are not deity assets and are never published to the application.
