# Optional GLB 3D Assets

The interactive isometric Andhra Pradesh goldsmith workshop in
`src/components/hero/GoldsmithWorkshop3D.tsx` renders immediately out of the box using
procedural Three.js geometry and canvas PBR textures—requiring zero external downloads.

If you later commission or export custom high-detail Blender / photogrammetry `.glb`
models (Draco-compressed, < 3–5 MB each recommended), place them in this folder using
these conventional paths defined in `src/components/hero/workshop/workshopData.ts`:

- `public/models/workshop.glb` — Room shell, walls, arched window, shelves & props
- `public/models/artisan.glb` — South Indian master goldsmith seated pose
- `public/models/workbench.glb` — Carved teakwood workbench & brass lamp
- `public/models/tools.glb` — Traditional hammers, chisels, loupe, anvil & scale
- `public/models/necklace.glb` — Handmade 22K temple haram & ruby centerpiece pendant

Recommended export checklist:
1. Apply scale & rotation in Blender (`Ctrl + A`) with Y-up export.
2. Keep floor level at `y = 0` and workbench tabletop at `y = 0.72` so hotspot anchors align.
3. Enable Draco compression + WebP/KTX2 embedded textures for fast mobile loading.
