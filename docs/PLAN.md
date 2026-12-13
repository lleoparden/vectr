# Vectr roadmap

The detailed delivery roadmap is [MASTER_PLAN.md](MASTER_PLAN.md), replanned on 2026-10-18 around
[PARITY_ROADMAP.md](PARITY_ROADMAP.md). This file is the operational checklist for the **phase in progress**.

## Phase 4 - interaction fidelity (complete 2026-10-18)

Five slices, all merged and evidenced: the scale gesture became a tool (#125), rotation renders, hit-tests,
frames, and scales in its own frame (#126), the canvas gained hover outlines, per-tool cursors, and a live
rotation readout (#127), Align and Transform got their panels (#128), and the layer panel gained its locate
column and nested previews (#129).

Two owner-requested slices followed: **4.6** scrub-able number fields with arithmetic, Alt-drag duplicate, and
Shift+wheel pan (PR #130, which also fixed a transaction-ownership bug in `runPlan`), and **4.7** the Zoom tool
(PR #132). Then the **UI component kit** (issue #133) standardised every control into
`src/app/ui/components/` across three passes (#134, #135, #136), with a standards test that fails on any raw
`<button>` or `type=number` outside it.

## Phase 5 - the path model and boolean operations (next)

Epic [#6](https://github.com/lleoparden/vectr/issues/6). This is the largest remaining capability gap: there is
no Bézier path node yet, so the pen, anchors, Pathfinder, width profiles, and compound paths all wait on it.

| Slice | Issue | What it delivers |
| --- | --- | --- |
| 5.1 Path node and format v5 | #137 | `PathNode` with anchors and in/out handles, open and closed paths, validation, serialization as format v5 with v4 files still opening, rendering, and hit testing |
| 5.2 Pen tool | #138 | **Done**: click for a corner, drag for a smooth anchor, close on the first anchor, rubber-band preview, Escape to cancel, one undo entry per path |
| 5.3 Anchor and segment editing | #139 | **Done**: anchors and handles select and drag under rotation/scale, shift-click picks a set, arrows nudge it, add/delete/convert/join/average all have exact inverses and Object ▸ Path entries |
| 5.4 Pathfinder and Shape Builder | #140 | **Unite/Intersect/Subtract/Exclude ship** via Skia path ops over flattened polygons, with Object ▸ Pathfinder and one-undo batches. Remaining: Live Paint (region-based Shape Builder shipped) |
| 5.5 Width profiles (#103) | #141 | **Complete in scope**: profile model (format v7), outline rendering, hit band, presets, and the Shift+W Width tool; limits (per-anchor editing, flattened profile curves, no profiled alignment/dashes) are in the catalog |
| 5.6 Compound paths, offset, and live shapes | #142 | **Simplify, Outline Stroke (open paths), and compound paths (format v6, even-odd holes) ship**; live shape reshaping remains; Simplify, both Outline Stroke forms, compound paths, and Offset Path with its dialog ship |

Every slice owes the usual evidence (typecheck, full suite, build, packaged steps) plus a fixture for the
geometry it introduces. Booleans owe property tests on area and winding, not eyeballing.

## Phase 6 - Type (complete in scope, 0.6.0)

Epic scope in [MASTER_PLAN.md](MASTER_PLAN.md): point and area text, text on a path, threading, character and
paragraph styles, tabs, vertical type, missing-font substitution, and text-to-outline. Evidence rules and the
Illustrator oracle are in [PHASE6_REA_CHECKLIST.md](PHASE6_REA_CHECKLIST.md).

| Slice | State |
| --- | --- |
| 6.1 Point text model | Alignment anchor and ink-height bounds ship; baseline-as-anchor remains |
| 6.2 Area text | **Ships**: authored frame, word wrapping, clipped overflow, drag-created (format v8) |
| 6.3 Text on a path | **Ships**: Type-click a path, centred glyph layout with tangents, fixed bounds (format v9); copied geometry, no start offset |
| 6.4 Threading | **Live chain**: Thread Text links every frame, head edits reflow the chain, Reflow Thread on demand (format v12); unlink UI remains |
| 6.5 Styles | **Deferred exception**: per-range character/paragraph styles need a rich-text run model |
| 6.6 Tabs | Documented-only: Illustrator's scripting API cannot set tab stops (recorded fixture) |
| 6.7 Vertical type | **Ships as an upright stack** (format v11); rotated glyphs and vertical punctuation remain |
| 6.9 Outlining | **Ships**: Create Outlines via a TrueType reader (default master, no kerning); horizontal text only |
| 6.8 Missing fonts | **Ships**: detection plus a Resolve Missing Fonts dialog that substitutes with Inter in one undo |
| 6.8 Missing fonts | **Ships**: detection plus a Resolve Missing Fonts dialog that substitutes with Inter in one undo |
| 6.9 Outlining | **Ships**: Create Outlines via a TrueType reader (default master, no kerning); horizontal text only |

## Phase 7 - Appearance, effects, and advanced paint (complete in scope)

**Version naming:** 0.7.2 closes slice 7.2; 7.3, 7.4, and 7.5 release as 0.7.3, 0.7.4, and 0.7.5. Earlier 0.6.x tags stay immutable.

Scope in [MASTER_PLAN.md](MASTER_PLAN.md): appearance stacks, transparency/knockout/opacity masks, raster effects,
brushes/patterns/symbols, mesh and freeform gradients.

| Slice | State |
| --- | --- |
| 7.1 Appearance effects and stacks | **Complete in scope** (formats v13-v20): drop shadow, blur, glow, stacked fills/strokes, per-layer line style/opacity/blend/gradients, fill/stroke reorder, and a reorderable effect stack; the effect gallery remains 7.3 |
| 7.2 Transparency | **Complete in scope** (formats v19-v22): group-owned luminance masks, group opacity, blend mode, and isolate blending, plus knockout groups for vector-shape children |
| 7.3 Raster effects | **Complete in scope**: drop shadow, blur, glow, and a seven-preset Effect Gallery built from them; no Photoshop-style filter catalogue |
| 7.4 Brushes, patterns, symbols | **Complete in scope**: pattern swatches/fills (v23), symbols and grid sets (v24), and art brushes (v25); scatter/pattern brush variants remain out of scope |
| 7.5 Mesh/freeform gradients, recolour | **Complete in scope**: Recolour Artwork, freeform gradients, and rectangular grid mesh gradients (v26/v27); arbitrary mesh warping remains out of scope |

## Phase 8 - File interchange (complete in scope, 0.9.0)

Scope in [MASTER_PLAN.md](MASTER_PLAN.md): SVG/SVGZ import/export, PDF and Illustrator-compatible interchange, with a
published fidelity matrix. Phase 7 closed at 0.8.0; Phase 8 closes at 0.9.0.

| Slice | State |
| --- | --- |
| 8.1 SVG export | **Complete in scope** (0.8.1): active-artboard SVG with groups/opacity/blend, rect/ellipse/line/polygon/star/arc/path, solid and gradient fills, strokes, and one-line text; images, effects, masks, patterns, brushes, freeform/mesh fields, and group clip are documented limits |
| 8.2 SVG import | **Complete in scope** (0.8.2): strict import of groups, primitives/paths (M/L/H/V/C/S/Q/T/Z), solid/gradient fills, strokes, fill opacity, and text; unsupported features refuse the import with named warnings |
| 8.3 PDF / Illustrator interchange | **Complete in scope** (0.8.3-0.8.6): one-page vector PDF export/import, bleed/crop/registration/colour bars, and a Vectr-native PDF-compatible `.ai` round-trip; external AI/PDF uses the strict PDF importer and refuses unsupported features with a named report |
| 8.4 Fidelity diagnostics | **Complete in scope** (0.8.7): File > File Fidelity and `docs/FIDELITY.md` publish exact/approximated/omitted per format, computed from the current document |
| 8.5 Closure | **Complete in scope** (0.9.0): SVGZ export/import, TrimBox-aware PDF import (bleed pages reopen at trim), registration marks and a process/spot colour bar, phase-close docs and site |

**Exceptions, recorded rather than hidden:**

- **Illustrator-native `.ai` and EPS editing** is not implemented. Adobe's private editing format is not a public
  contract; Vectr ships a PDF-compatible `.ai` page plus its own manifest, and external `.ai`/EPS follows the strict
  PDF importer and refuses what it cannot represent.
- **Font embedding/subsetting** is not implemented. SVG carries the document family name; PDF text is Helvetica.
  Embedding Inter requires Type0/CID subsetting and a paired PDF text importer, so it remains a named fidelity limit.
- **Raster export, clipboard interchange, and linked-asset management** are outside the shipped Phase 8 scope.
- **External compressed PDFs, images/shading, and Type0 fonts** are refused with a precise report rather than flattened.

Closure evidence: [FIDELITY.md](FIDELITY.md), 502 unit tests, 206 packaged steps, and `pdf-marks-0.9.0.pdf` /
`pdf-marks-0.9.0.png`.
## Phase 9 - Core parity gate (complete in scope, 0.10.0)

Scope in [MASTER_PLAN.md](MASTER_PLAN.md): capability audit, stability and hardening, macOS/Linux, performance, accessibility, and localization scaffolding. Phase 8 closed at 0.9.0.

| Slice | State |
| --- | --- |
| 9.1 Import hardening | **Complete in scope** (0.9.1): SVG/PDF/AI entry points refuse malformed input without throwing; deterministic fuzzing (150 SVG + 150 PDF seeds), deep-nesting cap, and malformed-manifest cases |
| 9.2 Capability audit | **Complete in scope** (0.9.2): all 39 catalog rows audited in `AUDIT_PHASE9.md` — 22 verified, 5 partial with named gaps, 6 planned, 6 deferred with reasons; a test keeps the catalog and audit in step |
| 9.3 Stability at scale | **Complete in scope** (0.9.3): malformed SVG/PDF/AI/native manifests refuse without throwing; document nesting capped at 256; 10,000-primitive validation/round-trip; packaged memory/recovery evidence. See `STABILITY.md` |
| 9.4 Platforms | **Complete in scope** (0.9.4): Platforms workflow builds and runs the packaged 206-step smoke on Windows, macOS, and Linux; all three pass. See `PLATFORMS.md` |
| 9.5 Performance | **Complete in scope** (0.10.0): accepted gate documented in `PERFORMANCE.md`; `PERF-01` closed for 1,000-shape p95 and memory budgets; 10,000 loose primitives remains a published limit, culling/retained regions not built |
| 9.6 Accessibility | **Complete in scope** (0.10.0): keyboard/dialog/focus/contrast/live-status audit in `ACCESSIBILITY.md`; tests for contrast, dialog semantics, and focus ring |
| 9.7 Localization | **Complete in scope** (0.10.0): `src/app/i18n.ts` catalogue, interpolation, fallback, and a localized window title; only English ships |
## Phase 10 - React and Tailwind compiler (in progress)

Contract in [COMPILER.md](COMPILER.md). Phase 10 turns the active artboard into maintainable application code.

| Slice | State |
| --- | --- |
| 10.1 Component compiler | **Complete in scope** (0.11.0): one exported component per layer, groups compose, deterministic TSX with Tailwind geometry/paint and inline CSS adjuncts; images referenced with warnings; File > Export React… |
| 10.2 Asset output + gradients/clips in SVG | **Complete in scope** (0.11.1): content-addressed image files beside the TSX, inline-SVG gradient defs for vector paint, and group clipping masks as `clipPath`; crop, raster masks, and opacity masks stay named warnings |
| 10.3 Preview and round-trip comparison | **Complete** (0.11.2): a Preview React Export dialog shows the compiled result, per-layer exact/approximate/omitted outcomes, and a TSX read-back comparison against the document |
| 10.4 Compiler support matrix | **Complete** (0.11.3): `reactMatrix.ts` registry drives compiler warnings, the generated `COMPILER.md` table, and the preview dialog |

## Phase 10.2 - asset output, SVG gradients, and clipping masks (complete in scope, 0.11.1)

**Tracking:** epic [#14](https://github.com/lleoparden/vectr/issues/14), sub-issue
[#251](https://github.com/lleoparden/vectr/issues/251). Branch `feat/react-assets`, stacked on
`feat/react-compiler` (PR #250) because 10.1 is not on `main` yet; the pull request re-targets `main` once #250
merges. 10.2 closes as **0.11.1** (patch bump, per the release gate).

**Problem.** 0.11.0 emits one component per layer, but two kinds of artwork are still only named in a warning:
image components point at `./assets/<assetId>` with no extension and no bytes on disk, and gradients or clipping
masks on line, polygon, star, arc, and path nodes fall back to solid paint or disappear. The output is honest about
the loss, but a developer cannot use it without repairing broken images and wrong artwork by hand. 10.2 closes that
gap for images and for vector clips, and makes every remaining image limit (crop, raster mask) explicit.

**Scope.**

1. **Asset output.**
   - `compileDocument` takes an options object (`{ artboardId, assets }`) where `assets` is the document's
     `AssetRef[]`. It returns `assets: [{ assetId, fileName, mimeType }]` for the images it actually emits, deduped
     and in deterministic document order.
   - A generated `src` becomes `./assets/<hash>.<png|jpg>`: the content id without `sha256-`, with the extension
     from the asset MIME type. The compiler stays a pure document transform; it never reads bytes.
   - `exportReactFile` resolves those ids from `assetRegistry`. A missing descriptor, missing bytes, or an
     unsupported MIME type refuses the whole export with a named error before anything is written. Crop and raster
     masks are not exported yet and now produce explicit warnings instead of silence.
   - A new main-process `file:export-react` handler writes the assets first (temporary file, then rename) and the
     TSX last, so a failure leaves the previous TSX intact. `assets/` is derived beside the chosen TSX; safe names
     come only from a validated content hash plus MIME type. Repeated exports are deterministic, and stale asset
     files are never deleted. The handler returns the written file list for packaged evidence.
2. **Gradients inside inline SVG.**
   - Path, line, polygon, star, and arc components emit `<defs>` with a linear or radial gradient and reference it
     with `fill="url(#...)"` or `stroke="url(#...)"`, using the same object-bounding-box mapping as the SVG
     exporter and the first fill/stroke layer the other paint paths already use.
   - Ids are deterministic per component (`paint-<Component>`), fill and stroke opacity are preserved, open arcs
     and lines keep `fill="none"` as the renderer draws them, and text gradients remain a named warning.
3. **Vector clipping masks in SVG.**
   - A group's `clipChildId` compiles to a `<clipPath>` built from the clip child's real geometry and transform,
     referenced by the group wrapper's `clipPath` style. The clip child is not painted as a visible component,
     which matches the renderer; nested group clips intersect naturally.
   - Ids are deterministic (`clip-<Component>`). Opacity masks, knockout groups, group rotation, and a clip child
     that is itself a group remain warned, as they are today.
   - The compiler follows the SVG exporter's leaf transform (translation, scale, rotation). The canvas clip outline
     currently ignores clip-child rotation; that pre-existing renderer gap is recorded, not changed here.

**Likely files.** `src/file/react.ts`, `src/file/svg.ts` (shared transform helper), `src/app/files/reactExport.ts`,
`electron/main.cjs`, `electron/preload.cjs`, `src/state/assetRegistry.ts` (read-only use), the bridge type
declaration, `tests/reactCompiler.test.ts` (or a new `tests/reactAssets.test.ts`), `src/dev/smoke.ts`, and
`docs/{COMPILER,PROGRESS,PLAN,DECISIONS,PARITY_CATALOG,RELEASES}.md`. `package.json` gets 0.11.1.

**Outcome and evidence (0.11.1).** Unit coverage in `tests/reactCompiler.test.ts` (13 tests), with 531 tests in the
full suite; `npm run typecheck`, `npm run build`, and `npm run smoke` pass. The packaged run is **209 steps** (was
207) and the three React steps cover the TSX, a content-addressed PNG beside it, and gradient/clip markup. The
generated TSX and the asset receipt are recorded as
[`docs/evidence/react-assets-0.11.1.tsx`](evidence/react-assets-0.11.1.tsx) and
[`docs/evidence/react-assets-0.11.1.json`](evidence/react-assets-0.11.1.json). The packaged assertion uses the
React spelling `clipPath` (the JSX style prop); `clip-path` is the same CSS feature under its CSS name.

**Boundaries.** The document model, commands, history, renderer, and persisted format do not change. The compiler
still imports nothing into its output and remains layer L3; the action stays L6 and the disk write stays in main.
No new dependency. Asset bytes cross IPC the same way image import already does.

**Acceptance and evidence.**
   - Unit tests: gradient defs and URL references for path and polygon fills and for line/stroke paint; clip
     markup, clip-child omission, transform and nesting; asset file naming, extensions, dedupe, and deterministic
     ids; refusal on missing descriptor/bytes; crop and mask warnings; identical output for repeated compiles;
     syntactic validity of the generated TSX.
   - Packaged smoke: export a document containing an image, a gradient path, and a clipped group through the real
     File > Export React path; assert the TSX contains `clipPath` and `url(#`, and that the emitted asset file
     exists with the expected content length.
   - Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run smoke`; record the generated TSX and asset
     receipt under `docs/evidence/react-assets-0.11.1.*`.
   - Update the support matrix and catalog compiler values for images, SVG gradients, and clipping masks; update
     progress, decisions (asset layout, clip transform policy), and the 0.11.1 release notes.

**Explicit non-goals.** Export preview and round-trip comparison (10.3), a generated support matrix (10.4), asset
pruning, image crop/raster-mask export, opacity-mask or knockout export, group rotation, text gradients, Tailwind
theme extraction, multi-artboard component trees, and any renderer or document-format change.

**Risks and rollback.** The risk surface is file I/O: a wrong asset name could overwrite a neighbouring file, and
a partial write could leave a mixed export. Content-addressed names, hash/MIME validation, assets-first ordering,
and a TSX-last write contain it; the unit tests pin the naming and the smoke run proves the packaged path. The
slice is additive to the compiler and rolls back by reverting the branch. The clip-path CSS mapping is proven by
markup and packaged file evidence in this slice; the pixel-level comparison belongs to 10.3 and is named as
residual doubt, not claimed.

## Phase 10.3 - export preview and round-trip comparison (complete, 0.11.2)

**Tracking:** epic [#14](https://github.com/lleoparden/vectr/issues/14), sub-issue
[#254](https://github.com/lleoparden/vectr/issues/254). Branch `feat/react-preview`, based on `main` at 0.11.1.
10.3 closes as **0.11.2** (patch bump).

**Problem.** The compiler is only inspectable after the fact: a developer exports a file, opens it elsewhere, and
learns from the generated header what changed. There is no way to see the mapping loss per layer before writing,
and nothing proves that the emitted TSX still represents the document after the emission code changes. "Preview and
round-trip comparison against the source document" is the Phase 10 exit requirement and the remaining raw edge of
the compiler experience.

**Proposed scope (option A: analysis, preview, and read-back).**

1. **A compiler analysis model, without changing the output.**
   - While compiling, record a `ReactScene`: one entry per exported component with its node id, layer name and type,
     box (`x`, `y`, `width`, `height`), emitted tag (`div`, `p`, `img`, `svg`), class tokens, inline style entries,
     text content, SVG fragment, asset file name, child component names, and an outcome of `exact`,
     `approximate`, or `omitted` with the reasons that produced it.
   - Outcomes come from the existing warning decisions, attributed to the node that caused them (crop, raster
     mask, first fill/stroke layer, pattern/brush/mesh fallback, text on a path/threaded/vertical/text gradient,
     opacity mask, knockout, group rotation, clip limitations, missing asset).
   - `CompileResult.code` stays **byte-identical**; a golden test compiles the 0.11.1 evidence document and compares
     against `docs/evidence/react-assets-0.11.1.tsx` so preview work cannot silently change what users receive.
2. **A round-trip reader.**
   - New `src/file/reactRoundTrip.ts` (L3, pure, no DOM, no eval, no `typescript` import) reads the emitted TSX with
     a parser constrained to the grammar this compiler writes: exported functions, one JSX expression, quoted
     `className` strings, inline style objects, text children, and SVG fragments.
   - It reconstructs a normalized scene and compares it with the analysis model: component count, names, tags, box
     values, style entries, text, asset `src`, child order, and SVG element geometry attributes. Differences are
     returned as `{ component, field, expected, actual }`; an unparseable shape is a named difference, never a
     crash.
   - This proves emitter and analysis agree, and it catches a wrong class or dropped attribute without executing
     generated code.
3. **The preview dialog.**
   - A new command `file.previewReact` ("Preview React Export…") in the File menu after Export React…, opening
     `ReactPreviewDialog` through the workspace store, with the same focus trap/Escape behaviour as File Fidelity.
   - Left: a snapshot of the active artboard from the existing CanvasKit renderer, so it shows what the canvas
     actually draws. Right: the compiled scene rendered as React elements with inline CSS built from the same values
     the classes encode. No `dangerouslySetInnerHTML`, no eval, no execution of generated TSX; the panel says the
     preview shows emitted values while the developer's Tailwind build resolves the classes.
   - Below: per-component outcome rows with reasons, warning list, and a round-trip summary ("parsed back: N
     components, 0 differences") that lists any difference. Actions: Copy TSX, Export…, Close.
   - The renderer gains one read-only method to draw the active artboard into an offscreen surface (clipped to the
     artboard bounds, capped size) for the snapshot; it uses the same recorded pictures as the canvas, mutates no
     document state, and imports no React.
4. **Tests and evidence.**
   - Analysis outcomes for pattern, crop, raster-mask, text-path, threaded/vertical text, group rotation, opacity
     mask, knockout, and clip-history fixtures.
   - Round-trip: zero differences for the evidence document; tampering one `left-[...]`, one fill, one text run, and
     one asset `src` is caught with the exact component/field; malformed markup yields a named difference.
   - Golden TSX equality with 0.11.1.
   - Packaged smoke: open the dialog through the real command, assert component and outcome counts, round-trip zero,
     copy, and close; record the dialog screenshot and a JSON summary under `docs/evidence/react-preview-0.11.2.*`.
   - `npm run typecheck`, `npm test`, `npm run build`, `npm run smoke`, all three Platforms jobs.
5. **Docs and release.**
   - `docs/COMPILER.md` gains the preview/round-trip contract and the outcome vocabulary; `docs/PROGRESS.md`,
     `docs/PLAN.md`, `docs/DECISIONS.md` (preview is value preview, not code execution; artboard snapshot policy),
     `docs/PARITY_CATALOG.md` (compiler preview/round-trip), `docs/RELEASES.md`, README/site current state, and
     `package.json` 0.11.2.

**Alternatives considered.** Option B keeps the dialog and per-layer outcomes but drops the TSX reader, comparing
the analysis model with the source document directly; it is smaller and still useful, but it cannot catch an
emission bug because it never looks at the emitted file. Option C shows the generated code and warnings only; it is
the smallest and does not satisfy "round-trip comparison" in any real sense.

**Likely files.** `src/file/react.ts` (analysis recording; optional `src/file/reactAnalysis.ts`), new
`src/file/reactRoundTrip.ts`, `src/render/EditorRenderer.ts` (artboard snapshot), new
`src/app/shell/ReactPreviewDialog.tsx`, `src/app/files/reactExport.ts` (shared compile options), `src/app/actions.ts`,
`src/app/commands/registry.ts`, `src/app/menus/menuModel.ts`, `src/state/workspaceStore.ts`, `src/app/App.tsx`,
`tests/reactCompiler.test.ts` and a new `tests/reactRoundTrip.test.ts`, `src/dev/smoke.ts`, and the docs above.

**Boundaries.** The document model, commands that mutate documents, history, persisted format, and geometry are
unchanged. The compiler remains L3 and stays a pure document transform; the dialog is L6; no new dependency; no TSX
is executed. The renderer remains React-free and never mutates the document.

**Acceptance.** The dialog opens from File ▸ Preview React Export…, matches the real export for the evidence
document, reports every mapping loss per layer, and reports zero round-trip differences on that document; a
deliberately broken emission is reported as a difference. Existing exports are byte-identical to 0.11.1. All checks
and the packaged run pass on all three platforms.

**Explicit non-goals.** Executing the TSX, bundling Tailwind or generating its theme, pixel-diff overlays, the
generated support matrix (10.4), multi-artboard component trees, asset pruning, image crop/raster-mask export,
opacity-mask/knockout/group-rotation/text-gradient export, and any document-format change.

**Risks and rollback.** The reader is the risk: it could drift from the emitter or become a second grammar. It is
constrained to our own output, tamper-tested, and reports differences instead of guessing; the golden TSX test
keeps emission frozen. The preview is a value preview and is labelled as one, so it cannot be mistaken for a
browser render. The snapshot is capped and created only while the dialog is open, so memory stays bounded. The
slice is additive and rolls back by reverting the branch; no document or asset file is touched.

**Outcome and evidence (0.11.2).** `CompileResult` now returns `outcomes`; `src/file/reactRoundTrip.ts` reads the
emitted TSX and compares it with the document; File ▸ Preview React Export renders the artboard and compiled scene
with the outcome table and round-trip status. `tests/reactRoundTrip.test.ts` adds 7 tests (clean round trip, the
0.11.1 golden file, outcome attribution for pattern/rotation/missing assets and for crop, raster mask, text path,
vertical text, opacity mask, and knockout, three tamper cases, and malformed markup); the suite is **538 tests**.
`npm run typecheck`, `npm run build`, and `npm run smoke` pass with **212 packaged steps** (was 209); the packaged run
opens the real dialog, reports four exact components and zero differences, then names a pattern layer's
approximation and reason. The 0.11.1 evidence TSX is byte-identical and remains the frozen emission record. The dialog
screenshot and packaged summary are `docs/evidence/react-preview-0.11.2.png` and
`docs/evidence/react-preview-0.11.2.json`.

## Phase 2 history (complete, for reference)

The Phase 2 slices shipped across #75-#102 and are audited in `docs/PROGRESS.md`. Their records stay in this
file below; nothing in them is active work.


The detailed delivery roadmap is [MASTER_PLAN.md](MASTER_PLAN.md). [PARITY_ROADMAP.md](PARITY_ROADMAP.md) is the **proposed** parity re-sequencing (interaction fidelity first, then the path model, type, files, compiler) and is awaiting owner approval. This file
remains the short operational checklist for the active phase.

Every phase in the master plan owns an epic GitHub issue; all phase epics are
created up front. When a phase starts, each approved slice below becomes a
sub-issue of that epic, and each slice ships as its own branch and pull request.
The issue and pull-request flow is defined in
[`.agents/workflows/issue-ready.md`](../.agents/workflows/issue-ready.md).

## Phase 1 issue tracking

- Epic: [#3 Phase 1 — Core application foundation](https://github.com/lleoparden/vectr/issues/3)
- Sub-issues in approved slice order:
  - [#15 CanvasKit/Skia renderer spike with recorded memory and lifecycle evidence](https://github.com/lleoparden/vectr/issues/15) (`PERF-01`)
  - [#18 Versioned document, validated commands, bounded undo/redo, editable shapes and selection](https://github.com/lleoparden/vectr/issues/18) (`DOC-01`, `DOC-03`, `PATH-01`, `SEL-01`)
  - [#20 Layer panel, multi-selection, ordering, groups, and nesting](https://github.com/lleoparden/vectr/issues/20) (`DOC-02`, `SEL-03`)
  - [#16 Plain text nodes with accessible editing and defined missing-font behavior](https://github.com/lleoparden/vectr/issues/16) (`TYPE-01`)
  - [#17 Image import with content-addressed local assets](https://github.com/lleoparden/vectr/issues/17) (`IMAGE-01`)
  - [#19 Durable local documents: versioned manifest, assets, validation, recovery](https://github.com/lleoparden/vectr/issues/19) (`DOC-04`)
- Pull-request strategy for this phase: one stacked branch and pull request per
  slice, each based on the previous slice, reviewed and merged by the owner in
  order. Every slice pull request carries its own catalog and `docs/PROGRESS.md`
  update.

## Phase 2 issue tracking

**Status: delivered with recorded gaps (2026-10-17).** All eight slices shipped a branch, pull request,
catalog/progress update, self-review, and a packaged run: #64→#75 (+#76), #65→#77, #66→#78, #67→#80
(+contract #79), #68→#83 (+contract #81), #69→#82/#84/#85/#88/#91, #70→#90/#92, #71→#86/#89 (+contract
#87). Issues #67, #69, and #70 stay open because acceptance items remain (artboard tool/rulers/grids,
stroke alignment/width profiles, radial and multi-stop gradients); `docs/PROGRESS.md` carries the
criterion-by-criterion audit and the five named gaps.

- Epic: [#5 Phase 2 — Core vector illustration](https://github.com/lleoparden/vectr/issues/5)
- Planning method: ECC architecture decomposition on 2026-10-16. It keeps every
  change on the existing validated document/command/history path instead of
  creating a parallel editing model.
- Pull-request strategy: one fresh, unstacked branch and one merge-commit pull
  request per slice, in the dependency order below. Big decision-surface changes
  require owner review and merge under the normal policy; the temporary Phase 1
  exception has expired.
- Child issues: [#64 selection](https://github.com/lleoparden/vectr/issues/64),
  [#65 transforms](https://github.com/lleoparden/vectr/issues/65),
  [#66 align/clipboard](https://github.com/lleoparden/vectr/issues/66),
  [#67 artboards](https://github.com/lleoparden/vectr/issues/67),
  [#68 snapping](https://github.com/lleoparden/vectr/issues/68),
  [#69 appearance](https://github.com/lleoparden/vectr/issues/69),
  [#70 gradients](https://github.com/lleoparden/vectr/issues/70), and
  [#71 isolation/clipping](https://github.com/lleoparden/vectr/issues/71).

### Proposed execution plan — pending the recorded decisions

1. **Selection modes (`SEL-01`, `PATH-01`).** Add direct selection, lasso,
   hierarchy selection, and editing of the existing rounded-rectangle radius.
   Reuse hit testing and the one command path; Bézier anchors/handles remain out
   of scope for this slice.
2. **Transforms (`SEL-02`).** Add selection bounds/handles and numeric move,
   scale, rotate, reflect, and shear. Pointer gestures remain one history entry
   and use the existing `Transform` data rather than a second geometry model.
3. **Align, distribute, and clipboard (`SEL-03`).** Extend the existing arrange
   and duplicate planners with deterministic alignment/distribution and copy,
   cut, and paste. The clipboard boundary must be decided before implementation.
4. **Artboards and precision canvas (`CAN-01`, `UI-01`).** Add multi-artboard
   management, rulers, a grid, and guides. This is the only planned slice that
   changes persisted artboard/guide data; the coordinate and active-artboard
   contract must be decided first.
5. **Snapping and Smart Guides (`CAN-02`).** Snap drawing and transforms against
   the finalized artboard, guide, and selection primitives with keyboard-accessible
   controls and explicit acceptance fixtures.
6. **Basic vector appearance (`PAINT-01`, `PAINT-02`).** Add editable fills,
   strokes, caps, joins, dashes, widths, and named RGB swatches through
   `setStyle`; CMYK, spot colors, and color books remain deferred.
7. **Gradients, opacity, and blend modes (`PAINT-03`, `APP-01`).** Add
   deterministic serializable gradients and a deliberately limited blend-mode
   set, with renderer cache/memory evidence.
8. **Isolation and vector clipping masks (`DOC-02`, `APP-02`).** Add isolation
   as workspace state and a persisted group-owned vector clipping relationship,
   preserving existing stack, lock/hide, and raster-mask behavior.

### Decisions required before implementation

- Persisted multi-artboard position and active-artboard model.
- Vectr-only structured clipboard first (recommended) versus operating-system
  clipboard interoperability.
- RGB-only swatches for Phase 2 (recommended), plus the initial blend-mode list.
- A group-owned vector clipping relationship using one existing shape as the
  clip (recommended), rather than raster masking or compound-path editing.

Every slice must trace UI, document, persistence, compiler, and renderer
boundaries; preserve exact undo/redo and locked/hidden protections; prove
save/reopen and recovery for persisted data; run typecheck, tests, build, and
packaged smoke; and update the catalog, progress record, decision log, and
compiler matrix in the same pull request. UI slices also record Illustrator
mapping, deliberate Vectr differences, and unbuilt controls.

## Approved — Phase 2.1 selection modes (issue #64, started 2026-10-17)

**Tracking:** [#64](https://github.com/lleoparden/vectr/issues/64), a sub-issue of
[#5 Phase 2 — Core vector illustration](https://github.com/lleoparden/vectr/issues/5). The owner
started Phase 2 with the instruction that every issue ships as its own pull request and that
agents may merge after reviewing. Slice order is the one recorded above: #64 is first because it
needs none of the four open Phase 2 decisions.

**Problem.** Vectr selects whole objects and can marquee, but a designer cannot select a nested
object predictably, lasso an irregular set, or change the corner radius of a rectangle that already
exists (`cornerRadius` is modelled and drawn, but only set at creation).

**Scope.** Two more pointer tools — Direct Selection (`A`) and Lasso (`Q`) — a double-click
hierarchy drill on the canvas, deep marquee selection for Direct Selection, a `setCornerRadius`
command with an exact inverse, and a corner-radius control in the Control panel and Properties.
No Bézier anchors or handles (PATH-02), no transform handles (SEL-02), no second selection store,
and no persisted-schema change: every new edit goes through the existing command path.

**Semantics.**
- The Selection tool keeps object-level selection: a click returns the top-level ancestor.
- Direct Selection selects the deepest leaf under the pointer; Shift toggles it; its marquee
  selects leaves rather than top-level objects.
- A lasso drag selects every visible unlocked leaf whose world bounds its path touches, collapsed
  to the top-level object unless Direct Selection is the active tool.
- Double-click with the Selection tool drills exactly one level into the group chain under the
  pointer (Illustrator's double-click), and still opens the text editor when the target is a text
  object.
- Radius: `setCornerRadius { nodeId, cornerRadius }` applies to rectangles only, rejects a
  non-finite or negative radius (`non-finite`) and one larger than half the shorter side
  (`invalid-index`), and refuses a locked node (`locked`). The UI clamps the typed value the way
  Illustrator does; the command still refuses bad input from any other caller.

**Illustrator mapping.** Selection and Direct Selection share one palette slot with a flyout,
which is Illustrator's black/white arrow button; Lasso keeps its own slot and its `Q` chord; the
corner radius is edited where Illustrator's Control panel and Properties panel put it. Deliberate
divergences, recorded in `docs/DECISIONS.md`: direct selection is object-level rather than
anchor-level until PATH-02, and the lasso uses a touched-bounds test rather than Illustrator's
exact within-the-path rule.

**Evidence.** Unit tests for the polygon and lasso maths, hierarchy drilling, the radius command
(inverse, refusals, clamping), the palette grouping, and the shortcut table; packaged smoke steps
for direct selection of a nested leaf, double-click drilling, a lasso selection, a radius edit with
undo, and save/reopen of the edited radius; typecheck, tests, build, and the packaged run.

## Approved — Phase 2.2 transform controls (issue #65, started 2026-10-17)

**Tracking:** [#65](https://github.com/lleoparden/vectr/issues/65). Second slice of Phase 2, still before
any of the four open decisions.

**Scope.** A selection bounding box with eight scale handles, Properties X/Y/W/H editing, and arrow-key
nudging. Every value goes through the existing `setTransform` command inside one transaction per gesture,
so history, save/reopen, hit testing, and the renderer agree by construction.

**Semantics.** Scale anchors at the opposite corner (Alt: the centre); Shift takes the dominant factor for
both axes; an edge handle scales only its own axis; a drag can never collapse a node below a hundredth of
its size. Position is a move; a size edit scales about the box's top-left corner.

**Explicitly out, with the reason recorded.** Rotate, reflect, and shear: the scene builder carries no
rotation and the hit test is axis-aligned, so they need a rotation slice (scene, inverse-rotation hit test,
rotated bounds and outline) before a control for them can be honest.

**Evidence.** Unit tests for the box, the handle maths, constraints, the collapse guard, and the store-level
one-entry behavior; packaged smoke steps for the box, a handle scale, and a nudge; typecheck, tests, build,
smoke.

## Phase 0 — Reference catalog and platform decision

- [x] Approve Electron + React + TypeScript as the proposed desktop direction:
  Windows is the first fully tested release; macOS and Linux must build and
  launch early, with full support claimed only after platform testing.
- [x] Run the packaged Electron + SVG renderer/memory benchmark. Five Windows
  runs are recorded in `.ecc/benchmarks/phase-zero/`; SVG fails the stress
  interaction target and is not a production renderer candidate.
- [x] Select Electron + React + TypeScript + Tailwind + Vite as the desktop
  development baseline. The evidence rejects full-document SVG, not Electron;
  Electron's 3.90 MiB empty-memory overrun is not enough to justify changing
  shells without an equivalent runtime comparison.
- [ ] Run the prepared Tauri comparison when its Windows toolchain is available.
  It is retained as non-blocking evidence: switch only for a repeatable,
  equivalent-workload memory advantage of about 20% or more.
- [x] Run a bounded CanvasKit/Skia renderer spike before editor features. It
  must use the frozen fixtures and retain the 33 ms stress interaction target.
  Done and recorded in issues #15, #23 and #25: the spike missed the target, the owner approved a
  bounded optimization, and the frozen 1,000-shape stress document now renders at p95 1.0–1.3 ms in
  the packaged smoke run. **The gate is not fully closed**: the #25 comparison records 10,000 loose
  primitives at 89.8 ms, so `PERF-01` stays open with revisit triggers for Phase 2 (see
  `PROGRESS.md` and the catalog's renderer evidence section).
- [x] Build parity catalog v1 and define its feature-completion standard in
  `docs/PARITY_CATALOG.md`.
- [x] Approve a versioned, renderer-independent document model: stable layer
  IDs, order, geometry, transforms, styles, text, and assets.
- [x] Approve one validated, serializable, undoable command/change model for
  UI, shortcuts, future MCP, and the future built-in agent.
- [x] Approve lawful behavior-led reconstruction: use REA for narrow,
  evidence-backed investigations; never copy source or branding.
- [x] Approve a React/Tailwind export contract: readable TSX + Tailwind by
  default, one component per layer, inline SVG where fidelity requires it;
  JSX and semantic/responsive output are future user choices when supported.
- [x] Approve quality gates: save/reopen, undo/redo, import validation, visual
  comparisons, desktop interaction, performance/memory budgets, and future
  account-permission coverage.

### Completed Phase 0 platform decision

1. **Benchmark specification.** Define three frozen, versioned fixtures
   (empty, representative, stress), the test machine/OS, measured metrics,
   repeat count, and Electron-versus-Tauri decision rule. The plan will set
   proposed budgets for owner approval before measurements begin.
2. **Minimal benchmark harness.** On a fresh `chore/` branch, add only the
   approved Electron/React/TypeScript dependencies and the smallest desktop
   harness needed to load those fixtures, perform pan/zoom, selection, edit,
   undo/redo, save/reopen, and close/reopen cycles. No production editor tools,
   cloud services, compiler, MCP, or branding work is in scope.
3. **Evidence run.** Execute the packaged Windows release build with developer
   tools closed. Capture total memory for every application process, GPU memory
   where available, p95 interaction time, correctness outcomes, and raw traces
   across five independent runs; record macOS/Linux build-and-launch evidence
   when those hosts are available.
4. **Decision review.** The independent review selected Electron as the
   baseline and rejected full-document SVG. The future Tauri comparison is
   non-blocking and changes the shell only with a repeatable, material runtime
   memory advantage under the same workload.
5. **Parity catalog v1.** Create the catalog with stable IDs, reference
   evidence, status, acceptance behavior, exclusions, compiler support, and
   platform coverage. Inventory Illustrator and VectorCraft by workflow area,
   not by a misleading parity percentage; publish the catalog's completion
   rules and first prioritized MVP slice.

**Outcome:** Electron + React + TypeScript + Tailwind + Vite is selected for
development. The document model remains renderer-independent. Full-document
SVG is rejected; CanvasKit/Skia is the production-renderer candidate pending
the bounded spike above. Tauri remains a deferred comparison, not a stack gate.

## Phase 1 — Core application foundation

**Status: complete.** All six approved slices are merged (issues #18, #20, #16, #17, #19, plus the
renderer spike #15 and its optimization #23), and the phase's product statement holds on the
packaged Windows build: *a user can create, edit, save, reopen, and recover a layered document.*
See `PROGRESS.md` for the exit evidence and the recorded gaps.

### Approved execution plan

1. **Renderer spike (`PERF-01`).** Add CanvasKit/Skia only if its smallest
   official package set can render frozen primitive, text, image, and nested
   group fixtures. Measure total-process, JavaScript, WASM, and GPU memory;
   redraw timing; resize; zoom; replacement; and repeated load/unload. The
   stress interaction target is 33 ms. A failed spike pauses editor work for a
   documented renderer decision.
2. **Editable shapes (`DOC-01`, `DOC-03`, `PATH-01`, `SEL-01`).** Establish
   one versioned document with stable IDs, ordered children, local transforms,
   rectangle/ellipse nodes, and serializable create/select/move commands with
   bounded transactional undo/redo.
3. **Layers and groups (`DOC-02`, `SEL-03`).** Add the layer list,
   multi-selection, sibling reorder, group/ungroup, and nested groups. Reject
   cycles, absent IDs, and invalid parents. Canvas paint order and tree order
   must agree.
4. **Plain text (`TYPE-01`).** Add accessible plain-text editing with content,
   position, size, color, multiline support, and defined missing-font behavior.
   Advanced typography is deferred.
5. **Images (`IMAGE-01`).** Import PNG/JPEG into content-addressed local asset
   storage. Image nodes reference shared bytes and participate in selection,
   movement, grouping, ordering, and history; invalid or excessive images fail
   without altering the document.
6. **Durable local documents (`DOC-04`).** Add new/open/save/save-as, a
   versioned manifest plus asset directory, validation, dirty-state handling,
   and failure-safe open/save. Do not use JSON-embedded base64 assets or
   full-document undo snapshots.

### Cross-slice constraints

- One editor window. React renders controls and the visible layer list; the
  renderer owns drawing objects.
- Commands store inverse data or changed fields, not whole documents. A drag or
  text edit is one bounded history transaction; a fresh command clears redo.
- Renderer and decoded-asset caches are derived, bounded, and explicitly
  disposed. No idle animation or document-wide IPC on pointer movement.
- Cloud, authentication, Supabase, MCP, built-in agents, compiler output,
  collaboration, advanced paths, and the IDE are out of scope.
- Each slice uses its own fresh branch, reviewer assessment, focused checks,
  and catalog/progress update before the next slice.

## Later phases

- [ ] Reach VectorCraft/Illustrator-level feature parity without copying source.
- [ ] Build the React/Tailwind compiler on the completed document model.
- [ ] Add an account-scoped MCP server for authorized AI agents.
- [ ] Add Supabase, shared library, AI assistant, mockup import, and analytics
  after the core application and compiler.
- [ ] Add future owner-selected features after the currently known extras.
- [ ] Consider a full design-tool-plus-IDE workspace only as a distant
  possibility after all earlier work.
- [ ] Add import/export formats and reusable component options.
- [ ] Improve compiler output, accessibility, and project collaboration.

## Delivery model

- [ ] Agents deliver the planned product through parity; project records track
  all milestones, decisions, scope changes, and blockers.
- [ ] The owner begins direct feature work after that parity milestone.

## Planning rule

Before any feature larger than a small documentation update, replace the
relevant checklist item with an implementation plan and wait for approval.

## Approved — UI-01 modern Illustrator shell refinement

**Tracking:** [#62 UI-01: modern Illustrator shell and visible image placement](https://github.com/lleoparden/vectr/issues/62), a sub-issue of [#3 Phase 1 — Core application foundation](https://github.com/lleoparden/vectr/issues/3).

**Problem.** The Phase 1 workspace has the required Illustrator layout and behavior,
but its chrome still reads as a collection of equal-weight dark surfaces. The owner
asked for a closer, more modern Illustrator feel without turning this into a new
tool or panel feature.

**In scope.** On a fresh `enhance/modern-illustrator-shell` branch, refine the
existing shell only: `src/styles.css`, `src/app/shell/MenuBar.tsx`,
`src/app/shell/ToolPalette.tsx`, `src/app/shell/ToolOptionsBar.tsx`,
`src/app/panels/PanelDock.tsx`, `src/app/ui/icons.tsx`, and the focused packaged
UI smoke assertion in `src/dev/smoke.ts`.
The work will make the menu/control strip, left tool rail, right-panel tab strips,
and canvas boundary more deliberately layered; improve the visible active, hover,
and keyboard-focus states; and preserve the established compact desktop metrics.

**Illustrator mapping.** This keeps Illustrator's menu bar, Control panel beneath
it, left tool palette, central pasteboard, right-docked panel groups, Layers-first
ordering, terminology, and shortcut behavior. The deliberately Vectr-specific
dark-violet color system, Inter type, and original icons stay unchanged. No Adobe
or VectorCraft assets, branding, screenshots, or copied styling are permitted.

**Out of scope.** No new commands, tools, menus, panels, document fields,
persistence, renderer changes, keyboard bindings, dependencies, resizeable or
floating panels, rulers, guides, grids, or unimplemented Appearance/Transform/
Align controls. Read-only fields remain honest rather than becoming inert inputs.

**User-flow and data impact.** The only affected flow is visual navigation of the
existing editor shell. The document command path, layer tree, file/recovery path,
renderer, IPC, and compiler contract are untouched; the change must not create,
retain, expose, or discard user work.

**Smallest implementation.** Reuse the current CSS theme tokens and component
classes rather than add a design system or dependency. Adjust only shell surface,
border, and state classes; keep `DOCK_WIDTH`, `PALETTE_WIDTH`, menu ordering,
tool grouping, panel behavior, and action wiring unchanged. Remove the duplicated
global `pre`/verdict CSS declarations while touching the stylesheet.

**Acceptance and evidence.** Existing menus, palette buttons, panel tabs/flyouts,
shortcuts, focus indicators, Layers actions, and canvas pointer behavior remain
unchanged. Add focused assertions only if a token or model-level shell invariant
changes; styling itself is verified in the packaged desktop smoke run plus a
manual Windows visual pass at normal and high DPI. Run `npm run typecheck`,
`npm test`, `npm run build`, and `npm run smoke`; record the Illustrator mapping,
the visual evidence, any divergence, and the results in `docs/DECISIONS.md`,
`docs/PROGRESS.md`, and `docs/PARITY_CATALOG.md` in the same pull request.

**Risks and rollback.** Denser contrast could weaken legibility or obscure focus;
the fixed geometry is therefore preserved and keyboard focus is tested. CSS-only
regression is isolated to this branch and rolls back by reverting the slice.

## Approved — IMAGE-01 completion: linked images, relink, crop, and masks

**Tracking:** [#58 IMAGE-01 follow-up: linked images, relink, crop, and raster masks](https://github.com/lleoparden/vectr/issues/58), a sub-issue of [#3 Phase 1 — Core application foundation](https://github.com/lleoparden/vectr/issues/3).

**Problem.** Vectr currently places and embeds PNG/JPEG assets safely, but `IMAGE-01`
still lacks the linked-image, relink, crop, and image-mask workflows named in the
catalog. The owner approved completing this capability before the UI refinement.

**Scope and document contract.** On `enhance/image-workflows`, extend the versioned
document and serializable command model with: (1) an asset storage mode (`embedded`
or `linked`) and a recorded external path for linked assets; (2) a non-destructive,
normalised crop rectangle on an image node; and (3) an optional raster mask asset on
an image node. A linked file is never copied into the ordinary project asset folder;
it is explicitly reported as missing, changed, or unreadable rather than being
silently substituted. Cropping and mask changes are commands with exact inverses.
Existing v1/v2 embedded documents continue to open unchanged; the writer moves to
the next format version only after the reader and validation accept the old forms.

**User flows.** File ▸ Place offers Embed or Link. The selected image may be relinked
from Properties when its source is unavailable or intentionally replaced. Properties
also exposes crop bounds and Set/Clear Mask for the selected image; mask selection
uses the same guarded PNG/JPEG import boundary. The renderer draws the crop and
applies the raster mask; missing main or mask content remains a labelled placeholder.

**Boundaries and safety.** The renderer receives only decoded runtime bytes from the
asset registry; Electron alone opens or rereads a linked path. Project save writes
only embedded bytes. Recovery snapshots carry the runtime bytes required to restore
unsaved linked work, but restoration retains the link metadata and reports if the
source has changed. All imported/relinked/mask bytes use the existing MIME, byte,
pixel, count, decode, hash, and validation limits. A failed read, decode, relink,
or command leaves the current document and registry untouched.

**Likely files.** `src/doc/{types,document,commands,validate,assets}.ts`,
`src/file/{format,serialize,validate}.ts`, `src/render/{scene,EditorRenderer}.ts`,
`src/state/assetRegistry.ts`, `src/app/{actions.ts,canvas/CanvasView.tsx,files/*,
panels/PropertiesPanel.tsx,menus/*}.ts[x]`, `electron/{main,preload}.cjs`, type
declarations, the image/file/editor/UI tests, packaged smoke steps, and the catalog,
progress, and decisions records. The compiler is not changed: it continues to state
its raster-image limitation explicitly.

**Illustrator mapping and deliberate limits.** Place supports Embed and Link; relink
is explicit; crop and a raster opacity mask are non-destructive. Vectr will not add
image tracing, vector clipping masks, live effects, CMYK/color management, linked
network assets, or a generic mask editor in this slice. Those are separate capability
areas and must not be implied by a raster mask control.

**Acceptance.** Tests prove exact undo/redo, save/reopen, old-format readability,
asset pruning, recovery, missing/changed-link reporting, invalid-input refusal,
crop source-rectangle correctness, and mask lifecycle/disposal. The packaged smoke
run places embedded and linked images, crops and masks an image, saves/reopens,
relinks a missing source, and checks recovery. Run typecheck, tests, build, smoke,
and representative/stress memory evidence; update `IMAGE-01`, `DOC-04`, and the
recorded limitations in the same branch.

**Risk and rollback.** This touches persistence and image memory, so it is an
important change: no merge without full evidence and self-review. The format reader
remains backward-compatible and reverting the branch preserves previously saved
documents.

## Repository structure cleanup (owner request, 2026-10-14)

The owner reported that the folder and file structure had become a mess and asked for it to be
cleaned up. The audit found five problems, and the work is split into two pull requests so either
half can be reverted on its own.

**Found:**

1. Root clutter: a 60 KB proposal page (`vectr.html`) and the wordmark PNG sat next to
   `index.html`, and the repository had no `README.md` at all.
2. `src/app/` was flat: 22 files mixing React components, the action table, pure editing logic,
   file glue, icons, and theme, with `panels/` the only subfolder — an inconsistent rule.
3. Scratch that kept appearing in `git status`: `.ecc/tmp/` smoke logs, `.ecc/issues/` body drafts,
   `tools/vello-raster/build.err.txt` and its build logs, and a full Rust `target/` tree on disk.
4. `docs/` had six documents with overlapping names (PLAN, MASTER_PLAN, PROGRESS) and no index, and
   `PROGRESS.md` carried two `## Next` sections, one of them stale.
5. The benchmark window (`src/app/BenchmarkApp.tsx`) lived away from the harness it belongs to
   (`src/bench/`).

**Approved direction (this is the plan the cleanup follows):**

- 1 — `chore/repo-hygiene`: move the proposal to `docs/proposal/` and the wordmark to
  `docs/assets/`, delete generated logs, ignore `.ecc/tmp/`, `.ecc/issues/`, and `tools` build
  output, add the missing root `README.md` and a `docs/README.md` index, add an `npm run smoke`
  script so the evidence command is discoverable, and retitle the stale `PROGRESS.md` section.
- 2 — `chore/src-app-structure`: group `src/app/` by role — `shell/` (menu bar, status bar, tool
  palette, about dialog, panel flyout), `canvas/` (canvas view, text editor, context menu,
  viewport math), `menus/` (menu model, shortcuts, context-menu contents), `panels/` (unchanged
  plus the dock and the layer row model), `editing/` (arrange and drag planning), `files/` (file
  and image actions), `ui/` (theme tokens and icons) — keeping `App.tsx` and `actions.ts` at the
  root of `src/app/` because they are the shell entry point and the action hub. The benchmark
  window moves to `src/bench/`.

**Why this shape:** the groups follow what a reader asks for ("where is the menu built", "where do
groups get computed"), each folder has one kind of thing in it, and no module is renamed — only
moved, so the diff stays mechanical and verifiable by typecheck, the test suite, the build, and the
packaged smoke run. Imports outside `src/app` change in `src/main.tsx`, `src/dev/smoke.ts`, and six
test files; `src/app/actions.ts` keeps its path so the hub import stays stable.

**Outcome:** both pull requests are merged — hygiene as #43 (`48915fd`) and the code layout as the
follow-up branch `chore/src-app-structure`. The move rewrote 99 import specifiers across 27 files
with `git mv` preserving history, and it changed nothing but paths: typecheck clean, 119/119 tests,
an identical production bundle hash, and 37/37 packaged smoke steps. The layout is recorded in
`docs/DECISIONS.md`.

## Phase 10.4 - generated compiler support matrix (complete, 0.11.3)

Closes Phase 10 (epic #14, deliverable 4: "every editor capability is supported, partial, raster fallback, or not
exportable"). Ships as **0.11.3** (patch bump). Branch `feat/react-matrix`; a sub-issue is created before code.

**Problem.** The matrix in `COMPILER.md` is hand-written, and the compiler's warning strings live separately in
`src/file/react.ts` (about 25 `warn(...)` calls). They can drift, and nothing tells a user which matrix rows *their*
document hits before they export.

**Plan.**
1. New `src/file/reactMatrix.ts` (L3, pure data): one entry per capability with `id`, `label`, `mapping`, `status`
   (`supported` | `partial` | `fallback` | `not-exported`), and the warning text the compiler emits. Entries cover
   every row in the current table plus each warned feature (crop, raster mask, text path, vertical/threaded text,
   text gradient, opacity mask, knockout, group rotation, unsupported clip shapes, brushes, patterns, freeform/mesh,
   fill/stroke stacks, stroke gradients on boxes).
2. `src/file/react.ts` `warn()` calls take a matrix id instead of a literal string and read the message from the
   registry. **Emitted text and output stay byte-identical**; the 0.11.1 golden test must pass unchanged.
3. `scripts/gen-compiler-matrix.mjs` renders the registry into the table between marker comments in `COMPILER.md`;
   `tests/reactMatrix.test.ts` fails if the checked-in table differs from the generated one, if any `warn()` id is
   missing from the registry, or if a registry entry is unused by the compiler.
4. File ▸ Preview React Export gains a "Matrix rows this document uses" list (from the compile result's warned ids,
   plus supported rows for the layer types present), so the limits are visible before exporting.
5. Docs: catalog `COMP-01`/`COMP-02` updated, `PROGRESS.md`, `RELEASES.md`, `COMPILER.md`; epic #14 gets the 10.4
   sub-issue ticked. Phase 10 then closes as complete in scope.

**Likely files.** `src/file/reactMatrix.ts` (new), `src/file/react.ts`, `src/app/shell/ReactPreviewDialog.tsx`,
`scripts/gen-compiler-matrix.mjs` (new), `tests/reactMatrix.test.ts` (new), `src/dev/smoke.ts`, `package.json`
(version and one script line only), and the docs above.

**Boundaries.** Document model, commands, history, and format unchanged. Compiler stays a pure L3 transform; the
dialog is L6; no new dependency, no new service. Export output is frozen.

**Acceptance.** The `COMPILER.md` matrix is generated, and a drift test fails if it is edited by hand. Every compiler
warning is traceable to a matrix id. The preview dialog lists the matrix rows the evidence document hits, and a
pattern layer added in the packaged run shows the matching partial row. Export bytes are identical to 0.11.2.
Typecheck, full suite, build, and packaged smoke pass on all three platforms.

**Explicit non-goals.** Mapping any currently warned feature (crop, masks, knockout, group rotation, text gradients),
raster fallback export, multi-artboard output, pixel-diff comparison, and localizing the matrix text.

**Risks and rollback.** Risk: moving warning strings changes emitted header text and breaks the golden file; the
golden test guards it and the strings are copied verbatim. A second risk is the registry becoming a rival source of
truth; the drift test ties it to both the compiler and the doc. Additive; rolls back by reverting the branch.

**Outcome and evidence (0.11.3).** Built as planned. `CompileResult.matrixIds` carries the rows hit; the registry has 32 rows
(12 supported, 1 partial, and 19 warned rows). `tests/reactMatrix.test.ts` adds 3 tests (**541** total);
typecheck, layer check, build, and `npm run smoke` pass with **213 packaged steps**. Deviation: the plan's
"Not applicable" depth row was dropped, since validated documents never reach it.

## Hardening round - verify, secure, clean, and redo the site (complete, 0.11.4)

Owner request (2026-12-12): no new features; check everything works and is up to code, redo the website, clean the
repo, and fix the forgotten basics. Ships as **0.11.4** (patch). One epic-less sub-issue per slice below; every
slice behaviour-frozen unless it names a fix.

**Audit findings (read-only, 2026-12-12).**
1. **`npm run dev` does not exist**, yet `docs/RELEASES.md` and the site tell people to run it. `npm start` is the real command.
2. **CI never runs typecheck or the unit suite.** `platforms.yml` builds and runs the packaged smoke only; a type error or failing test can merge.
3. **Electron hardening is partial.** `contextIsolation` is on and `nodeIntegration` is off, but there is no explicit `sandbox: true`, no CSP, no `setWindowOpenHandler`/`will-navigate` guard, and no permission-request handler.
4. **Dependencies.** `npm audit` reports one moderate Vite advisory (fix is inside the semver range, 6.4.6); patch updates are pending for react, tailwindcss, @tailwindcss/vite, electron-builder. Electron 35 is several majors behind (latest 45).
5. **Site is stale and fetches Google Fonts.** It still says "preview next", "Phase 10.2", and "Phase 10 in progress"; it loads fonts from a third party, which is a privacy leak for a static page.
6. **README/docs drift.** The Status paragraph still says the generated matrix remains; the TypeScript badge says 5.7 (installed 5.9); `CONTRIBUTING.md` quotes an old step count as its example.
7. **Repo hygiene.** Agent scratch (`.ecc/*.md`, `.ecc/p11-*`) is untracked but not ignored; local-only bulk is `release/` (3.3 GB) and `.ecc/tmp` (473 MB), both ignored. GitHub has 109 remote and 112 local branches, and epics #6, #9, #11, #13 are still open although their phases are complete.
8. **Brand rule.** `AppearancePanel.tsx` writes hex colours in a component (default gradient/swatch content values); needs a ruling: content defaults, or move to tokens.

**Slices.**
- **H1 Verify.** Clean `npm ci`; typecheck, layer check, full suite, build, packaged smoke, `package:win`, then launch the installer build and walk the main flows by hand (draw, save/reopen, export React, preview, PDF/SVG export); also `tsc --noUnusedLocals --noUnusedParameters` to list dead code. Findings are fixed here only if they are bugs; anything bigger becomes an issue.
- **H2 CI gate.** New `.github/workflows/checks.yml` on pull requests: `npm ci`, `npm run typecheck`, `npm test`, `npm run build` on Ubuntu. No new dependency.
- **H3 Electron hardening.** Explicit `sandbox: true`; a CSP meta tag that fits Vite's build (script `'self'` plus wasm); deny `window.open`, block navigation away from the app, deny all permission requests. Guarded by the 213-step smoke on all three platforms; one new smoke step asserts the policy.
- **H4 Dependency patches.** `npm update` inside current semver ranges for the five packages above, lockfile only; build, tests, and platforms must pass. No major upgrade here.
- **H5 Docs truth pass.** Replace `npm run dev` with `npm start`; update README status/badges and docs index; refresh `PROGRESS.md`; fix stale catalog/phase text; record the decisions in `DECISIONS.md`.
- **H6 Repo clean.** `.gitignore` for agent scratch; keep tracked benchmark evidence; list stale branches and open epics for your decision.
- **H7 Website redo.** Rewrite `site/` as a fresh single-page static site (HTML and CSS, no framework, no new dependency): accurate Phase 10 story, direct download links per platform from the release, self-hosted fonts (Inter is already in the repo) instead of Google Fonts, fresh screenshots taken with the packaged app, working skip link, 4.5:1 contrast on the brand tokens, reduced-motion support, responsive down to 360 px, Open Graph image. Checked in the built-in browser at desktop and mobile widths. Palette stays the six brand values.

**Needs your decision (not done without it).** (a) Upgrade Electron from 35 to a current major: it is a stack-adjacent change with packaging risk, so I propose it as its own slice after this round. (b) Deleting merged remote and local branches: policy says never without your explicit approval; I will only list them. (c) Deleting the local `release/` and `.ecc/tmp` (about 3.8 GB, ignored files); I will only ask.

**Acceptance.** Typecheck, layer check, suite, build, and the packaged smoke pass locally and on all three platforms; the new CI workflow passes on its own PR; no emitted-output or document-format change; the site passes a manual a11y/contrast/mobile check; every doc command is runnable as written.

**Non-goals.** New capabilities, Phase 11+, the Electron major upgrade, branch deletion, renaming or moving source folders, and any change to the compiler's output.

**Risks and rollback.** The CSP could block something the smoke does not exercise (CanvasKit wasm, workers, fonts, images from `blob:`/`data:`); it is added in its own PR, tested on the packaged app, and reverts alone. Dependency patches could shift rendering; the platforms gate and golden tests are the check. Every slice is its own branch and PR and reverts independently.

**Outcome (0.11.4).** All seven slices landed as their own pull requests (#267 dead code, #268 CI gate, #269 dependency patches, #270 Electron lockdown, this docs/repo pass, #271 site). Deviations: H4 could not clear the Electron 35 advisories (needs a major upgrade, left as an owner decision); the site's screenshots come from a new `scripts/site/shots.mjs` rather than the bare `--screenshot` flag; the packaged smoke is **214 steps**.

## Electron upgrade, 35 to 45 (proposed, awaiting approval)

Owner-approved direction (2026-12-13): plan the Electron major upgrade that the hardening round left open. Ships as
**0.11.5** (patch; no capability changes). Sub-issue and branch `chore/electron-45` are created on approval.

**Why.** `npm audit` reports about twenty advisories against Electron 35, several high severity (use-after-free in
permission, fullscreen, and download callbacks; service-worker IPC spoofing; `window.open` scoping; `shell.openPath`
validation). The advisory range ends at 42.x, so any stable 43 or newer clears them. The 0.11.4 lockdown (sandbox, CSP,
denied permissions and navigation) shrinks what Vectr exposes but does not patch the engine.

**Target.** The current stable line, Electron **45.7.0** (what `npm outdated` reports as latest), rather than the
oldest fixed major, so the project is not one release from unsupported again. Its npm package needs Node 22.12 or
newer, which the three workflows (Node 22) satisfy. Fallback if 45 breaks something that cannot be fixed in the
slice: the newest 43/44 patch, recorded in DECISIONS.

**What it touches (`package.json`, lockfile, `electron/main.cjs`, workflows only if needed).** `electron` moves to
45.x; `electron-builder` is already 26.18, which supports it. Vectr uses a small Electron surface (BrowserWindow,
`loadFile`, one preload bridge, `ipcMain`, `dialog`, `Menu`, `session` handlers, `app.getAppMetrics`, `capturePage`,
`executeJavaScript`), all long-stable APIs. Known risk: the `console-message` listener in `createWindow` uses the
legacy `(event, level, message)` signature that Electron deprecated in 35 for an event-object form; the spike confirms
whether 45 still accepts it and migrates it if not. Chromium moves from 134 to a much newer build, so rendering
(CanvasKit/WebGL, fonts, hit-testing), memory budgets, and the CSP are all re-checked rather than assumed.

**Steps.**
1. **Spike on a branch.** Install 45.7.0, `npm run build`, `npm run smoke`, and read the renderer log for deprecation or CSP warnings.
2. **Fix what breaks**, smallest change first (listener signature, any removed option). No refactors.
3. **Re-measure memory** with the stress report; the idle budget is 600 MiB and the stress budget 1,200 MiB. A regression is reported, and any budget change goes through DECISIONS rather than being edited quietly.
4. **Package and test the installer path**: `electron-builder --dir` on all three platforms via the Platforms workflow, plus a local NSIS installer build and launch on Windows (`npm run package:win`), since the workflows only build unpacked apps.
5. **Docs**: README Electron badge and stack table, `docs/PLATFORMS.md` platform notes (and a fresh three-platform capture if the numbers move), DECISIONS (version choice and the fallback rule), PROGRESS, RELEASES notes, and the audit line in the 0.11.5 notes; the site's version line.

**Acceptance.** `npm audit` shows no Electron advisory; typecheck, layer check, 541 tests, build, and the 214-step packaged
smoke pass locally and on all three platforms; the memory budgets hold or the change is recorded; the NSIS installer
installs, launches, and opens a saved project; no document-format, compiler-output, or UI change.

**Non-goals.** New features, a UI change, signing or notarization, switching to ESM or a new bundler, the Vite 8 /
TypeScript 7 / plugin-react majors, and removing the CSP's `unsafe-inline` for styles.

**Risks and rollback.** The largest unknown is a Chromium behaviour change that the smoke run does not exercise
(WebGL context loss, file picker, font loading, CSP edge cases); the manual installer launch and the stress memory
report are the extra checks, and I will say plainly in the PR what was not exercised. Linux CI runs under Xvfb with
`--no-sandbox`, so sandbox behaviour on a real Linux desktop remains unverified. Rollback is a revert of the single
version-bump PR; the lockfile pins the previous Electron exactly.

## Raster export: PNG and JPEG (FILE-03, first slice; proposed, awaiting approval)

Owner direction (2026-12-13): continue the project. A survey of `PARITY_CATALOG.md` shows the most conspicuous missing
everyday capability is **raster export**: File has SVG, PDF, AI, and React export, but no PNG or JPEG. Ships as
**0.11.6** (patch). Sub-issue and branch `feat/raster-export` are created on approval.

**Illustrator mapping.** *Matches:* File ▸ Export As… offers PNG and JPEG with a scale and a background choice, and
exports the active artboard. *Differs deliberately:* one dialog for both formats, no resolution-in-ppi field (scale
multiples of the artboard's pixel size instead: 1x, 2x, 3x, 4x), no anti-aliasing or colour-profile options, no
"use artboards" multi-export. *Not built yet:* multi-artboard and Export for Screens batches, WebP, EPS/DXF/EMF/PSD
(rest of FILE-03).

**Plan.**
1. `src/render/EditorRenderer.ts`: factor the artboard drawing in `renderArtboard` into one private method and add
   `exportArtboardBytes(artboardId, { scale, format, quality, background })` returning PNG or JPEG bytes (or a named
   refusal). The preview keeps its current output byte for byte. The method reads recorded buckets only; it never
   mutates the document.
2. **Pixel cap:** the output is limited to 16 megapixels (for example 4096 x 4096) and to 8192 px per side, so a 4x
   export of a large artboard is refused with a named message instead of allocating hundreds of MiB; memory is a
   product requirement. The surface is created per export and disposed in a `finally`.
3. Bytes reach the main process through the existing `file:export` channel, extended with an optional `bytes` field
   (validated: typed array, at most 64 MiB, extension limited to `png`/`jpg`); text exports are unchanged.
4. `src/app/files/rasterExport.ts` (L6 action) and `src/app/shell/RasterExportDialog.tsx`: format, scale, background
   (transparent for PNG, white or transparent-as-white for JPEG), JPEG quality, and a live "W x H px" readout that
   disables Export when over the cap.
5. Registry: `file.exportPng` and `file.exportJpeg` (one command each, so menus, palette, and keyboard all reach
   them), `File ▸ Export PNG…` and `Export JPEG…`, and `src/app/menus/menuModel.ts` entries.
6. Tests: a pure sizing/cap helper with unit tests (scale math, caps, refusal messages), a byte-level check that
   exported PNG bytes start with the PNG signature and decode to the requested size in the packaged smoke, a JPEG
   SOI check, and that an over-cap request is refused. Packaged smoke gains about 3 steps.
7. Docs: catalog `FILE-03` (raster export moves to building; the rest stays planned), `docs/FIDELITY.md` raster row,
   `docs/COMPILER.md` unaffected, PROGRESS, RELEASES, DECISIONS (cap, scale model), site feature line.

**Likely files.** `src/render/EditorRenderer.ts`, new `src/file/rasterSize.ts` (L3, pure), new
`src/app/files/rasterExport.ts`, new `src/app/shell/RasterExportDialog.tsx`, `src/app/actions.ts`,
`src/app/commands/registry.ts`, `src/app/menus/menuModel.ts`, `src/state/workspaceStore.ts`, `src/app/App.tsx`,
`electron/main.cjs`, `electron/preload.cjs`, `src/types.d.ts`, `src/dev/smoke.ts`, new `tests/rasterSize.test.ts`,
the test list in `package.json`, and the docs above.

**Boundaries.** Document model, commands, history, and persisted format are unchanged. The renderer stays React-free
and non-mutating; the dialog is L6; the IPC change is additive and validated at the trust boundary. No new dependency
(CanvasKit already encodes PNG and JPEG).

**Acceptance.** File ▸ Export PNG… and Export JPEG… write a file of exactly the dialog's stated size that opens in
any viewer; transparent PNG keeps its alpha; an over-cap request is refused with a named message and writes nothing;
cancel writes nothing; React preview output and all other exports are byte-identical to 0.11.5; typecheck, layer
check, full suite, build, and the packaged smoke pass on all three platforms; memory budgets hold.

**Explicit non-goals.** Multi-artboard or batch export, WebP/AVIF, ppi and colour-profile options, EPS/DXF/EMF/PSD,
exporting a selection only, and any change to how the canvas renders.

**Risks and rollback.** Large exports are the risk: the cap and per-export disposal bound memory, and the stress
budget is re-measured. Software-rendering platforms (Linux CI) encode slowly; the smoke export uses a small artboard.
Additive; reverts as one PR with no document or file-format change.

## Pencil tool (PATH-03, first slice; proposed, awaiting approval)

Owner direction (2026-12-13): continue the project. PATH-03 is the next planned drawing capability, and its first slice is
the **Pencil tool**: drag to draw a freehand line that becomes one smooth, editable path. Ships as **0.11.7** (patch).
Sub-issue and branch `feat/pencil-tool` are created on approval.

**Illustrator mapping.** *Matches:* Pencil on the toolbar with shortcut **N**; dragging draws a path; releasing near the
start point closes it; the result is an ordinary path (editable with Direct Selection) filled and stroked with the current
defaults. *Differs deliberately:* one fixed fidelity (no Pencil Tool Options dialog), no "edit selected paths" redraw, no
Alt-to-close. *Not built yet:* Smooth, Path Eraser, Shaper, Blob Brush, Join/Average (the rest of PATH-03).

**Plan.**
1. `src/geom/curveFit.ts` (L0, pure): fit a cubic Bezier spline to a polyline with an error tolerance (the
   Schneider algorithm), returning `PathAnchor[]`. Tolerance is in scene units, scaled by zoom at the call site so the
   stroke feels the same at any zoom. No dependency.
2. `src/tools/pencil.ts` (L4): a state machine that collects pointer samples (dropping points closer than a minimum
   distance), draws a live polyline draft, and on release fits the curve and calls the existing `host.commitPenPath`.
   A tap with no drag draws nothing. Escape cancels. The tool emits one command, so a stroke is one undo entry.
3. Close rule: if the release is within `PEN_CLOSE_DISTANCE` of the start, the path is closed.
4. Registry `tool.pencil` (shortcut N), tool palette entry, tool-options hint, and a draft preview reusing the pen's
   preview overlay. Tool-palette grouping follows Illustrator (Pencil sits beside Pen in the palette).
5. Tests: curve fitting (a straight line yields two anchors, a circle's samples fit within tolerance with few anchors,
   fewer anchors at a looser tolerance, degenerate input), the tool state machine (tap draws nothing, drag commits one
   path, Escape cancels, close-on-release), and a packaged smoke step that draws a stroke through the tool and checks
   one undo removes it. Smoke gains about 2 steps.
6. Docs: catalog `PATH-03` (Pencil shipped; rest planned), PROGRESS, RELEASES, DECISIONS (fixed fidelity, the fitting
   algorithm), the site feature line, and UI-02 shortcut map (N).

**Boundaries.** Document model, commands, history, and file formats are unchanged; the tool only emits the existing
create-path command. Document, renderer, and compiler need no change (a Pencil path is a normal path, so the React
compiler output follows from the existing path mapping). No new dependency.

**Acceptance.** Dragging with the Pencil leaves one smooth path with far fewer anchors than samples, selected and editable
with Direct Selection; one undo removes it; a tap or Escape leaves no trace; N activates the tool; typecheck, layer check,
full suite, build, and the packaged smoke pass on all three platforms; memory budgets hold.

**Explicit non-goals.** Pencil options dialog, redrawing or merging selected paths, pressure/tilt, and the other PATH-03
tools.

**Risks and rollback.** Fitting quality: too tight gives lumpy paths, too loose loses shape, so the tolerance is tested on
a circle and a zig-zag. Long strokes: samples are thinned and capped (for example 20,000 points) so a held mouse cannot
grow memory without bound. Additive; reverts as one PR with no document-format change.

## Object > Path submenu and Smooth (0.11.8; autonomous round, owner away)

Owner direction (2026-12-13): keep going without asking. Finding: Join, Average, Simplify, Offset Path, and Outline Stroke
are registry commands but sit in no menu, so an Illustrator user looking in Object > Path finds nothing (UI-01).

1. Menu: add **Object > Path** (Join, Average, Simplify, Smooth, Offset Path, Outline Stroke) in `menuModel.ts`.
2. Command `path.smooth`: `smoothSelectedPath` refits the selected path with `fitCurve` (3 units, closed paths merged
   back into their first anchor) and dispatches the existing `setPathAnchors`, so it is one undo and the document layer
   is unchanged. Differs from Illustrator's drag-based Smooth tool; recorded in DECISIONS.
3. Smoke: Smooth reduces a 60-point jittery path to a few anchors, and one undo restores it (222 steps).
Non-goals: the Smooth drag tool, Path Eraser, Shaper, Blob Brush. Additive; one PR; no format change.

## Menu parity: Effect menu and missing Object submenus (0.11.9; autonomous round)

An audit of `registry.ts` against `menuModel.ts` found 41 commands in no menu. Slice: add **Effect** (Drop Shadow, Blur, Glow,
Effect Gallery; Alt+C like Illustrator), Object submenus **Compound Path**, **Pathfinder**, **Appearance** (Add Fill/Stroke),
anchor and convert commands under **Object > Path**, and Window > Pathfinder. The Effect menu was "omitted" by a stale
decision from before effects existed; `OMITTED_MENUS` is now empty. Menu model only: no behaviour, document, or format change.
Tool commands stay palette-only (Illustrator has no tool menu). Tests updated for nine menus and the Alt+C mnemonic.

## WebP export (0.11.10; autonomous round)

Adds File > Export WebP... to the raster export dialog: same scale cap, transparency toggle, and quality field. Encoded by the
browser encoder (like JPEG); the IPC guard allows `webp`. One registry command `file.exportWebp`. Smoke: WebP header (223).
Non-goals: AVIF, batch export. No document or format change.

## Site redesign: animated, tool-driven (2026-12-13, issue #291)

Owner asked for a site that looks like a designer's tool, with animated components that look like the tools. `site/` becomes
static HTML, CSS, and one vanilla `site.js`: a hero where the Pen draws, a pinned scroll-scrubbed editor scene (Pen, Ellipse,
Type, Layers, then the compiled React), a draggable Bezier playground, a Pathfinder demo, working shortcut keycaps, and a
layers-to-components highlighter. Reduced motion shows finished states. Non-goals: any dependency, build step, product code,
version bump, or release. Palette stays the six brand values.