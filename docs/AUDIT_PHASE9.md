# Phase 9 capability audit

Audit date: 2026-11-30 · Vectr 0.9.2 · 39 catalog rows.

This pass compares every row in [PARITY_CATALOG.md](PARITY_CATALOG.md) with the code, unit tests, packaged run, and
published docs. A row is only called **verified** for the behavior the catalog actually claims, with its limits named.
The audit is intentionally stricter than "the feature exists": free transform without shear is partial, and a shipped
subset with a missing panel is partial.

**Verdicts:** **Verified** = shipped and covered by unit + packaged evidence for the claimed subset. **Partial** =
shipped subset with a named gap. **Planned** = not built. **Deferred** = deliberately outside the milestone with a
reason, not an accidental omission.

**Summary:** 23 verified · 4 partial · 6 planned · 6 deferred · **39 audited**. No row is unclassified, and no deferred
row lacks a reason.

| ID | Capability | Verdict | Evidence | Named limit / reason |
| --- | --- | --- | --- | --- |
| DOC-01 | Native document, artboards, metadata, versioning | Verified | `document.test.ts`, `serialize.test.ts`, format-version suite, save/reopen smoke | Format v28; migrations tested 1..28 |
| DOC-02 | Layer tree, nested groups, lock, hide, isolate, stacking | Verified | layer/group tests, Layers panel smoke | Locate column and nested thumbnails remain limited |
| DOC-03 | Validated commands, transactions, undo/redo, recovery | Verified | command/history tests, packaged undo and recovery steps | One command door in the registry |
| DOC-04 | Local files, autosave, crash recovery, portable assets | Verified | file/recovery tests, packaged autosave/recovery | Recovery snapshot newest-wins |
| CAN-01 | Canvas, artboards, zoom, pan, rulers, grids, guides | Verified | viewport/ruler/guide tests, packaged canvas steps | Fixed panel dock |
| CAN-02 | Snapping, Smart Guides, measurement, precision input | Verified | snapping/measure tests, packaged step | Arithmetic number fields |
| SEL-01 | Selection, direct selection, marquee, lasso, hierarchy | Verified | selection/hit-test tests, packaged steps | — |
| SEL-02 | Transform, free transform, scale, rotate, reflect, shear, align | Partial | `transform.test.ts`, Align/Transform panels, packaged steps | Reflect and shear are not implemented; scale/rotate/move are |
| SEL-03 | Distribute, arrange, group, duplicate, copy/paste, global edit | Verified | arrange/duplicate/clipboard tests, packaged steps | Global edit limited to recolour workflows |
| PATH-01 | Rect, ellipse, line, polygon, star, arc, rounded corners | Verified | shape/live-shape tests, SVG fixtures | — |
| PATH-02 | Pen, anchors, convert, direct path editing, curves | Verified | `path.test.ts`, `pen.test.ts`, `pathEdit.test.ts`, smoke | — |
| PATH-03 | Pencil, smooth, eraser, shaper, blob brush, join/average | Planned | — | Not built; no dead controls displayed |
| PATH-04 | Compound paths, offset/simplify, outline/expand, cleanup | Verified | `compound.test.ts`, `offset.test.ts`, outline tests | Simplify/cleanup are narrower than Illustrator |
| BOOL-01 | Pathfinder, Shape Builder, Divide, Live Paint | Verified | `boolean.test.ts`, `shapeBuilder.test.ts`, `livePaint.test.ts` | — |
| PAINT-01 | Fills, strokes, alignment, caps, joins, dashes, width profiles | Verified | `paint.test.ts`, `widthProfile.test.ts`, packaged steps | Inside/outside alignment uses clipping |
| PAINT-02 | RGB, CMYK, spot, swatches, global colours, colour books | Partial | paint/swatch tests, Color panel | CMYK/spot/named swatches ship; colour books and full global editing do not |
| PAINT-05 | Drop shadow, blur, glow, gallery | Verified | appearance/effects tests, Effect Gallery smoke | Stack depth limits |
| PAINT-03 | Linear/radial/freeform/mesh gradients, patterns, recolour | Verified | `gradient`, `patternFill`, `freeform`, `meshGradient`, `recolour` tests | Mesh is a regular grid |
| APP-01 | Appearance stacks, opacity, blend, transparency | Verified | appearance/blend/transparency tests, smoke | Common blend-mode subset in PDF |
| APP-02 | Graphic styles, masks, clipping, opacity masks | Verified | mask/transparency tests, packaged steps | Graphic styles are object-local, not reusable assets |
| TYPE-01 | Point, area, path, threaded text | Verified | `text`, `areaText`, `textOnPath`, `textThread` tests, smoke | — |
| TYPE-02 | Character/paragraph/OpenType styles, tabs, variable fonts | Planned | — | The Phase 6 named exception |
| TYPE-03 | Touch Type, vertical, bidirectional, multilingual | Partial | `textVertical.test.ts`, vertical smoke | Vertical ships; bidirectional/multilingual layout is not proven |
| IMAGE-01 | Place, embed, link, relink, crop, image masks | Verified | `images.test.ts`, packaged image steps | Raster crop is rectangular |
| IMAGE-02 | Raster-to-vector tracing, image colour management | Deferred | — | No tracing engine or colour-management dependency; not claimed |
| EFFECT-01 | Live vector effects, distortions, blends, repeats, envelopes | Planned | — | Not built |
| EFFECT-02 | Brushes, symbols, components, scatter/art/pattern brushes | Verified | `artBrush`, `symbols`, pattern tests, smoke | Art brushes stamp; instances are snapshots |
| EFFECT-03 | 3D, materials, raster effects, Effect Gallery | Planned | — | Gallery ships presets only; 3D/materials are not built |
| FILE-01 | SVG/SVGZ import/export, fidelity diagnostics | Verified | SVG/SVGZ/fidelity tests, packaged round-trips, `FIDELITY.md` | Strict import; images/effects/masks refuse or omit |
| FILE-02 | PDF, print marks, bleed, PDF-compatible `.ai` | Verified | PDF/SVGZ/AI/print-mark tests, packaged 11,240-byte PDF, TrimBox import, fidelity report | External compressed PDFs/Type0 fonts refuse; native AI is deferred |
| FILE-03 | Raster export, EPS, DXF, EMF/WMF, PSD, templates, package | Planned | — | Not built |
| FILE-06 | Illustrator-native `.ai` and EPS editing | Deferred | `FIDELITY.md`, catalog reason | Adobe private format; PDF page + manifest is the supported handoff |
| FILE-07 | Font embedding/subsetting in PDF and SVG | Deferred | `FIDELITY.md`, catalog reason | Type0/CID subsetting and a paired importer are required |
| UI-01 | Illustrator-familiar workspace, menus, tools, panels | Partial | shell/menu/panel tests, `uiStandards.test.ts`, packaged UI steps | Fixed-width dock; no floating panels; several Illustrator panels live in Properties |
| UI-02 | Shortcuts, command palette, workspaces, preferences, localization | Planned | Shortcut map | Command palette, workspaces, and localization are not built |
| PERF-01 | Large-document rendering, memory budgets, idle, recovery | Verified | benchmark suite, `[vectr-memory]` budgets, platform runs, `PERFORMANCE.md` | Closed for the accepted gate; 10,000 loose primitives remains the published limit |
| AUTO-01 | Account-scoped MCP and audit trail | Deferred | — | Phase 11; no service/account exists |
| COMP-01 | One readable React component per layer | Deferred | — | Phase 10 |
| COMP-02 | Tailwind mapping, inline SVG, assets, fidelity | Deferred | — | Phase 10 |

## What this audit changes

- **Corrected stale claims:** `docs/AUDIT.md` still quoted 246 tests / 126 packaged steps / 7 reports from an earlier
  phase; it now matches 506 tests / 206 steps / 6 reports. FILE-01/02 are verified for their shipped subset, and
  FILE-06/07 are explicitly deferred.
- **No row became "verified" merely because code exists.** SEL-02, TYPE-03, PAINT-02, UI-01, and PERF-01 remain partial
  with their gaps named.
- **No owner-approved exceptions are claimed.** The six deferred rows all carry a reason in the catalog.

## Phase 9 gate after 9.2

The capability claim is now auditable line by line. Remaining Phase 9 work: 9.3 stability at scale, 9.4 macOS/Linux
launch proof, 9.5 performance and `PERF-01`, 9.6 accessibility, 9.7 localization scaffolding.
