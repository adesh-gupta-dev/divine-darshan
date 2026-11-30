# Painted murti assets

The app now has actual embedded-texture GLBs for Ganesh, Vishnu, Lakshmi, Durga, Hanuman, Krishna and Ram in `public/models/murtis/`. Shiva remains a Shivling, with polished black-stone PBR maps in `public/textures/murtis/shiva/`.

Ganesh's geometry is the CC0 Minneapolis Institute of Art scan identified in `ganesh-painted-asset.json`. Its paint uses the user's photo as a palette reference. Its historical pose and integral accessories differ from that photo. The other six geometries are project-owned parametric sculptures built by `scripts/models/sculpt-deities.mjs`; they have anatomically simplified forms and are not museum scans or hand-sculpted masters. Surface projection can stretch locally. The visual treatment does not certify the earlier request for artist-quality photorealistic sculpture.

The six custom meshes use boolean unions to remove intersections within named meshes, geometry-baked AO, shared UV atlases and individually named sacred accessories. Front, back and side paint views were created with the built-in image_gen tool. The complete per-deity prompts are saved as `*-painting-prompt.txt`. `scripts/models/paint-murti.mjs` projects those view sheets into the UV atlas. No image billboard replaces the mesh.

`painted-report.json` records the published LOD budgets, texture dimensions and glTF validation. Both LODs have normalized height and a centered ground origin. The runtime fetches only the selected deity and LOD, using a bundled Meshopt decoder. Content hashes in manifest URLs invalidate old model caches. The forehead point is checked against each LOD's geometry so chandan and offering targets follow the mesh.

The local development page `/model-review` previews all seven models from four directions, switches LOD and downloads GLBs. It is unavailable in production.

To reproduce geometry: `node scripts/models/sculpt-deities.mjs`. To prepare or bake a particular paint sheet in PowerShell, set `$env:MURTI_ID='vishnu'`, then run `node scripts/models/paint-murti.mjs` or `node scripts/models/paint-murti.mjs bake assets/murtis/sources/vishnu-painted/painted-views.png`. The Ganesh scan uses `scripts/models/prepare-ganesh-scan.mjs` before painting. Source files and intermediate candidate artifacts are kept locally under ignored `sources/` and `candidates/` directories; final GLBs, prompts and review reports are part of the project.

Inspect all rendered views before using `node scripts/models/register-painted-murtis.mjs --reviewed`. This revalidates the GLBs and their named accessories, raycasts the forehead points and updates `src/features/deities/assets/murti-manifest.json`. Generating briefs alone does not change what the app renders.
