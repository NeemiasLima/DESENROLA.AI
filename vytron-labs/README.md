# VYTRON LABS

Portfolio site for a fictional sports nutrition brand. React, TypeScript, Vite, React Three Fiber, GSAP.

```bash
npm install
npm run dev
npm run build
```

## The opening

`src/scene/reveal.ts` holds the timeline: tub on black, slim arm touches it, the arm grows, the product environment fades in and the tub lands on the stone. `Stage3D.tsx` renders the state. `src/ui/Cave.tsx` drives the scroll sequence: arch, bull, tunnel (28 pre-rendered frames), final shot.

Freeze any moment for art direction: `/?still=4.3`, `/?still=9&product=2`, `/?quality=lite|high|none`.

## Shop

The bag lives in `localStorage`. Prices in `src/products.ts` are placeholders and there is no checkout.

## Swapping the arm

Replace `public/models/arm.glb` (and `arm-lite.glb`). The scene expects a skinned mesh in its final pointing pose, bones named as in `src/scene/armPose.ts` with local -X as flexion, and a first morph target that turns the muscular arm into the slim one.

## Asset sources

| Asset | Origin | Licence |
| --- | --- | --- |
| Arm: base mesh, body shapes, skeleton, weights | MakeHuman / MPFB2, via the `anny` Python package | CC0 1.0 |
| Arm: skin photograph | MakeHuman system skins, via the `ara3d-data` npm package | CC0 1.0 |
| Arm: pose, muscle, tendon, vein and crease sculpt, baked maps | made for this project, `tools/blender` | project |
| Tub, labels, rocks, crystals, ice, environments | made for this project, `tools/blender`, `tools/art` | project |
| Barlow Condensed, Barlow Semi Condensed, Archivo (wordmark, label) | Fontsource | OFL 1.1 |
| GSAP | Standard "no charge" licence | gsap.com/standard-license |

## Rebuilding assets

Run in a scratch folder with `pip install bpy numpy scipy pillow` and `VYTRON_SRC` pointing at the unpacked packages under `dl/`:
`a1_body`, `a2_pose`, `a1t_thin`, `a4_sculpt`, `a6_prep`, `a7_bake <col|nrm|rou|ao> <size>`, `a9_export`, `b2_pot`, `w1_world <product> final`, `w1_world whey hero`, `w2_cave`, `w2_cave wall`, `w3_tunnel 0 28 28`, `w4_range`. Then `node tools/art/render.mjs <folder>` and `node tools/pack.mjs <folder>`.
