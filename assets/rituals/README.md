# Physical pooja assets

The supplied references guide the polished black Shivling and brass kalash. The Shivling retains its rounded yoni, drainage channel, tripundra, red tilak and flowers. The former passive hanging vessel has been replaced in worship by the held GLB kalash: water starts only after it reaches its pouring pose in the valid zone, follows the transformed mouth and stops immediately on exit or release.

`scripts/assets/build-samagri.mjs` creates thirteen project-owned GLBs in `public/models/samagri`, with geometry counts and byte sizes in `src/features/pooja/assets/samagri-manifest.json`. The props have UVs, PBR materials, embedded WebP maps and Meshopt compression. The small accessories share geometry through instancing. Containers remain stationary when individual offerings are picked up. The bell has a separate pivoted clapper.

The brass ornament image was generated from the user's vessel reference using image_gen. Its prompt is `jaladhari-painting-prompt.txt` and source is `jaladhari-brass-source.png`. The kalash embeds a reduced 1024 x 512 version. The vessel, mouth, cord, bead and tassel are geometry; the reference background and watermark are excluded.

The dynamic water renderer uses one reused stream buffer, 40/80 particles, crown collision, splash, a wet stone transition and yoni runoff. No full fluid solver or fixed-duration offering is used. Generated reflection textures and soft contact shadows support mobile lighting. Environmental audio is synthesized; no authentic temple recordings are bundled.

`tests/physical.test.mjs` covers sustained holding, mouth alignment, immediate stop, source identity, cancellation, clockwise tracking and all eight configurations. `tests/browser/physical.spec.ts` covers actual mouse, touch and keyboard input. Responsive, camera, shrine and asset browser checks are separate.
