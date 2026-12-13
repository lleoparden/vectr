# Progress

## Site redesign (2026-12-13, no release)

`site/` rebuilt around the tools: auto-drawing Pen hero, a pinned scroll-scrubbed editor scene, a draggable Bezier playground,
Pathfinder demo, working shortcut keycaps, layer-to-component highlighter, and a scroll-drawn page rail. Facts strip corrected
to 551 tests and 223 steps. Also this day: 125 merged remote and 122 local branches deleted, epics #6, #9, #11, #13 closed, and
`checks` made a required status on `main` (owner-approved).
- **Evidence:** checked in the built-in browser at desktop and mobile widths, no console errors; not run on Safari or Firefox.
- **Not verified:** reduced-motion rendering and touch devices by hand.

## WebP export (0.11.10, 2026-12-13)

File > Export WebP... beside PNG and JPEG. Evidence (local): typecheck, 551 tests, build, smoke 223/223 (WebP header step).
Not verified: opening the file in another viewer. CI: macOS idle memory is noisy (595-660 MiB across runs against the 650 MiB
budget); one run of 0.11.9's PR failed at 660.2 and passed on re-run at 610.7.

## Menu parity (0.11.9, 2026-12-13)

New **Effect** menu (Drop Shadow, Blur, Glow, Effect Gallery) and Object submenus: Compound Path, Pathfinder, Appearance, plus
anchor/convert commands under Path, and Window > Pathfinder. Menu model only; no behaviour change.

- **Evidence (local):** typecheck, 551 tests (menu tests updated to nine menus and the Alt+C mnemonic), build, smoke 222/222.
- **Not verified:** the new menus by hand.

## Object > Path menu and Smooth (0.11.8, 2026-12-13)

Object > Path now lists Join, Average, Simplify, Smooth, Offset Path, and Outline Stroke (they were reachable only from the
palette). New **Smooth** refits the selected path to a short spline in one undo.

- **Evidence (local):** typecheck, 551 tests, build, `npm run smoke` 222/222 (2 new: Smooth reduces 60 anchors to 5, undo restores 60).
- **Not verified:** the menu by hand, and Smooth on very large paths.

## Pencil tool (0.11.7, 2026-12-13)

PATH-03 first slice, owner-approved plan in `docs/PLAN.md`. Press N (or pick the Pencil) and drag: the stroke is fitted
to a short spline and committed as one editable path; one undo removes it; a tap or Escape draws nothing.

- **Evidence (local):** typecheck clean; 551 tests (6 new in `tests/curveFit.test.ts`; three palette-count assertions
  moved from 9 to 10 slots); build; `npm run smoke` 220/220 (2 new steps: a 60-sample drag fits to a few anchors and one
  undo removes it, a tap draws nothing). The toolbar was read in a screenshot of the running app.
- **Not verified:** drawing with a real mouse or pen by a person (the smoke drives synthetic pointer events), feel at
  extreme zoom, and CI on the other platforms until the PR checks run.

## Raster export: PNG and JPEG (0.11.6, 2026-12-13)

First FILE-03 slice, owner-approved plan in `docs/PLAN.md`. File > Export PNG... and Export JPEG... write the active artboard
at 1x-4x; PNG can be transparent, JPEG has a quality setting; output over 16 megapixels or 8192 px per side is refused.

- **Evidence (local):** typecheck clean; 545 tests (4 new in `tests/rasterSize.test.ts`); build; `npm run smoke` 218/218
  (4 new steps: dialog, PNG decodes at exactly 2x size, JPEG header, file written plus over-limit refusal writes nothing).
- **Found on the way:** the bundled CanvasKit has no JPEG encoder, so JPEG goes through the browser encoder (DECISIONS).
- **Not verified:** a human opening the exported files in another viewer; cancelling the save dialog by hand (the cancel
  path is the existing `file:export` one); a very large (near-cap) export on the CI machines.


## macOS idle budget (2026-12-13, after 0.11.5)

Owner-approved: macOS idle working-set budget **650 MiB** (was a shared 600 MiB). Electron 45 raised macOS idle from about 560 to 588-600 MiB, which made the 600 MiB gate flaky. Smoke harness change only (`MACOS_IDLE_BUDGET_MIB`); no product code changed and no new release (the shipped 0.11.5 installer is unaffected).

## Electron 45 (0.11.5, 2026-12-13)

No capability change. Electron 35 to **45.7.0** to clear the high-severity engine advisories `npm audit` listed.

- **Evidence:** typecheck, 541 tests, build, local `npm run smoke` 214/214, `npm run package:win` (NSIS installer built)
  and its unpacked app passes the six-report verifier; Platforms workflow on all three OSes. Memory unchanged
  (idle 497 MiB of 600, stress peak 709 MiB of 1,200).
- **One code change:** the `console-message` listener moved to the event-object signature (the old form logged a
  deprecation).
- **Linux:** the first Electron 45 Linux run failed one step (zoom frame 400-540 ms): Chromium made software WebGL opt-in and the renderer fell back to the CPU. CI now passes `--enable-unsafe-swiftshader`; details in `docs/PLATFORMS.md`.
- **Not verified:** the installer was not run on a machine; Linux sandbox on a real desktop (CI uses `--no-sandbox`).
- **Audit now:** no Electron advisory; moderate glob/minimatch/tar items remain in electron-builder's dependency tree.

## Hardening round (0.11.4, 2026-12-13)

No new capability. Owner-requested verify, secure, clean, and site-redo pass; plan in `docs/PLAN.md`.

- **Verified:** fresh `npm ci`, typecheck, 541 tests, build, local `npm run smoke`, and a packaged `electron-builder --dir`
  app that passes the six-report verifier. Platforms workflow green on all three OSes for every slice.
- **Dead code:** 40 unused imports/locals and the write-only `History.transaction` removed; `noUnusedLocals` is on.
  Tests are still outside `tsconfig` (`include: ["src"]`); not changed here.
- **CI gate:** `.github/workflows/checks.yml` runs typecheck, `npm test`, and build on every PR and push to `main`.
- **Electron:** `sandbox: true`, a CSP meta tag, denied pop-ups/navigation/webviews/permissions; smoke step added
  (**214 steps**, was 213). Zero CSP violations in the packaged run.
- **Dependencies:** in-range patches only. `npm audit` still lists Electron 35 advisories; upgrading Electron is an open
  owner decision.
- **Docs and repo:** `npm run dev` corrected to `npm start`; README, CONTRIBUTING, docs index refreshed; `.ecc/` agent
  scratch ignored; `tests/reactMatrix.test.ts` made CRLF-safe.
- **Site:** rebuilt from scratch (see the website section of this entry's PR).

## Phase 10.4: generated compiler support matrix (2026-12-12)

- **One registry.** `src/file/reactMatrix.ts` (L3) holds every capability row: id, mapping, status
  (supported/partial/fallback/not-exported), and the compiler's warning text. `warn()` in `src/file/react.ts` now takes
  a row id; `CompileResult` gains `matrixIds`. Emitted bytes are unchanged (the 0.11.1 golden test passes untouched).
- **Generated docs.** `npm run matrix` renders the table into `docs/COMPILER.md`; `tests/reactMatrix.test.ts` fails if it
  is edited by hand, if a `warn()` id has no row, or if a warning row is never used.
- **Preview dialog** lists the matrix rows the open document hits.
- **`npm run smoke` now exits by itself.** It lacked `--smoke-exit`, so the window stayed open until closed by hand; CI already passed the flag.
- **Evidence:** **541 unit tests** (3 new), `npm run typecheck`, layer check, `npm run build`, and `npm run smoke` pass with
  **213 packaged steps** (was 212). Release **0.11.3**; Phase 10 is complete in scope. No platform re-run for 0.11.3 yet.

## Phase 10.3: export preview and round-trip comparison (2026-12-09)

- **File ▸ Preview React Export…** opens the active artboard beside a value preview of the compiled scene, with one
  `exact`/`approximate`/`omitted` outcome per exported component and the warnings that caused it. The preview renders
  emitted values inline, never executes the generated TSX, and says the developer's Tailwind build resolves the real
  classes.
- **Round trip against the document.** A constrained reader (`src/file/reactRoundTrip.ts`, L3, no DOM/eval/TypeScript
  parser) reads the emitted TSX and compares component names, positions, sizes, text, asset paths, fills, and SVG
  geometry. A clean document reports zero differences; a tampered class, fill, text run, asset path, or malformed
  markup is reported by component and field, never trusted.
- **Output is frozen.** `CompileResult` gains `outcomes`; a golden test compiles the 0.11.1 evidence scene and
  compares byte-for-byte with `docs/evidence/react-assets-0.11.1.tsx`. The renderer gains one read-only
  `renderArtboard` snapshot that draws the existing recorded buckets into a capped offscreen surface.
- **Evidence:** **538 unit tests** (7 new round-trip tests, including attribution for crop, raster mask, text on a
  path, vertical text, opacity mask, and knockout), `npm run typecheck`, `npm run build`, and `npm run smoke`
  pass with **212 packaged steps** (was 209). The packaged run opens the real dialog, finds the source snapshot and
  compiled scene, reports four exact components and zero round-trip differences, then adds a pattern layer and names
  its approximation and reason. Contract and outcome vocabulary: `docs/COMPILER.md`; the release is **0.11.2**.
  Evidence files: `docs/evidence/react-preview-0.11.2.png` (dialog) and `.json` (counts and assertions).

## Phase 10.2: asset output, SVG gradients, and clipping masks (2026-12-05)

- **Images are emitted, not just referenced.** File > Export React writes content-addressed files to `./assets/`
  beside the TSX (`<sha256>.<png|jpg>`), emitted before the TSX through temporary files and renames. A missing
  descriptor, missing bytes, or an unsupported MIME type refuses the whole export with a named error; the compiler
  itself remains a pure document transform and never reads bytes.
- **SVG gradients and clips.** Line, polygon, star, arc, and path components emit `<defs>` and paint with
  `fill="url(#...)"`/`stroke="url(#...)"` using the SVG exporter's object-bounding-box mapping; a group's
  `clipChildId` compiles to a deterministic `clipPath`, with the clip child omitted from the painted tree.
- **Named limits:** image crop and raster masks, opacity masks, knockout groups, group rotation, text gradients,
  group clip children, and `line`/open-arc clip shapes stay warnings. The canvas clip outline ignoring clip-child
  rotation is recorded as a pre-existing renderer gap, not changed here.
- **Evidence:** **531 unit tests** (13 compiler tests include syntactic TSX parsing), `npm run typecheck`,
  `npm run build`, and `npm run smoke` pass with **209 packaged steps** (was 207). The packaged run exports a
  gradient path, a clipped group, and an 89-byte PNG, then reads the asset back. Artifacts:
  `docs/evidence/react-assets-0.11.1.tsx` and `docs/evidence/react-assets-0.11.1.json`.

## Phase 10.1: component compiler (2026-12-02)

- **File > Export React…** compiles the active artboard to one TSX file: one exported component per visible layer,
  stable collision-safe names, groups compose child components, deterministic output.
- **Tailwind mapping:** position/size/background/border/radius classes for boxes; inline SVG for line/polygon/star/arc/
  path; inline CSS only for transforms, gradients, shadows, blur, and text metrics.
- **No hidden loss:** patterns/brushes/freeform/mesh, fill/stroke stacks, masks/clips/knockout, area/path/threaded/
  vertical text, and image assets are named in the generated header and returned as compiler warnings. Assets are
  referenced at `./assets/<assetId>` but not emitted.
- **Evidence:** 522 unit tests, **207 packaged steps**, a 21,679-byte generated TSX that parses with esbuild, and
  `docs/COMPILER.md` with the contract/matrix. Artifact `docs/evidence/react-compiler-0.11.0.tsx`.

## Phase 9.5-9.7: performance, accessibility, localization (2026-12-02)

- **Performance:** `PERF-01` closes for the accepted gate in `docs/PERFORMANCE.md` — frozen 1,000-shape p95, memory
  budgets, and three-platform packaged evidence. The 10,000-loose-primitive case remains a published 82–90 ms limit;
  culling/retained regions are explicitly not built.
- **Accessibility:** `docs/ACCESSIBILITY.md` audits keyboard paths, dialog semantics/focus/Escape, the global focus
  ring, live status, and contrast. `tests/accessibility.test.ts` pins the contrast ratios, dialog roles/labels, focus
  ring, and status live region. Known limits: canvas screen-reader representation, forced colours, text scaling, no
  recorded NVDA/VoiceOver run.
- **Localization:** `src/app/i18n.ts` provides one English catalogue, `t()` interpolation, visible missing keys, and
  locale fallback; the window title already uses it. `docs/LOCALIZATION.md` states only English ships and command
  labels remain English.
- **Evidence:** **518 unit tests**, **206 packaged steps** on Windows/macOS/Linux, and `PERF-01`/accessibility/
  localization docs.

## Phase 9.4: platform proof (2026-12-01)

- **Packaged smoke on all three platforms:** the Platforms workflow built an unpacked app on Windows, macOS, and
  Ubuntu, launched it with `--smoke=stress --smoke-exit`, and verified six reports / **206 steps**.
- **CI run:** [Platforms #46718861854](https://github.com/lleoparden/vectr/actions/runs/46718861854) — Windows, macOS,
  and Linux all successful. Evidence: `docs/evidence/platforms-{windows,macos,linux}-0.9.4.json`.
- **Linux memory baseline:** 786.4 MiB idle under software WebGL/Xvfb; the documented Linux budget is 900 MiB, while
  Windows/macOS stay at 600 MiB and the stress budget stays 1,200 MiB.
- **Automation:** main writes `smoke.json` after the reports, so packaged GUI apps do not depend on console capture;
  `npm run package:linux` and the `verify-smoke-log.mjs` result check ship with it.
- **Limits:** the workflow launches unpacked builds, not installed DMG/NSIS/AppImage; macOS remains unsigned; Linux is
  not a release asset yet.

## Phase 9.3: stability at scale (2026-12-01)

- **Malformed native projects can no longer throw:** `deserializeDocument` catches malformed node trees and validation
  exceptions, returning `invalid-document`. The native-manifest fuzz case that found a `children is not iterable`
  crash is now a refusal.
- **Nesting is bounded:** `validateDocument` refuses more than 256 levels with the new `depth-limit` code, before
  recursive render/serialize consumers see the tree. The SVG reader has its own 512-level cap.
- **Large flat documents round-trip:** a 10,000-primitive document validates, serializes, and reopens with all 10,000
  nodes.
- **Evidence:** 512 unit tests and the same **206 packaged steps**; `docs/STABILITY.md` records the crash boundaries,
  memory budgets, recovery proof, and known limits.

## Phase 9.2: capability audit (2026-11-30)

- **All 39 catalog rows audited** in `docs/AUDIT_PHASE9.md`: 22 verified, 5 partial with named gaps, 6 planned, and 6
  deferred with reasons. The audit is stricter than "the feature exists": free transform without shear, vertical text
  without proven bidi, and a fixed panel dock are recorded as partial.
- **Mechanical guard:** `tests/catalogAudit.test.ts` requires unique IDs, valid statuses, a matching audit row for every
  catalog row, the summary counts, and a reason on every deferred row.
- **Corrected stale evidence:** `docs/AUDIT.md` now quotes 509 tests / 206 packaged steps / 6 reports instead of the
  pre-Phase-5 numbers.
- **Evidence:** 509 unit tests and the unchanged **206 packaged steps**.

## Phase 9.1: import hardening (2026-11-30)

- **Untrusted parsers never throw:** `svgToDocument`, `pdfToDocument`, and `aiToDocument` return a named refusal if the
  reader raises. A malformed file reaches the existing error surface instead of the renderer's crash path.
- **Deep nesting is refused:** the SVG XML reader caps nesting at 512 before the recursive walk, preventing a stack
  overflow from a crafted document.
- **Deterministic fuzzing:** 150 mutated SVG and 150 mutated PDF inputs, malformed AI manifests, and an 800-deep SVG
  case run in `tests/importFuzz.test.ts`.
- **Evidence:** 506 unit tests and the same **206 packaged steps** (no user-visible path changed).

## Phase 8.5: closure (2026-11-30)

- **SVGZ** exports through the same SVG writer and imports through the same strict SVG reader (gzip in the main process).
- **TrimBox-aware PDF import**: a bleed/crop-mark PDF now reopens at its trim size with the content offset removed, instead of
  importing the full MediaBox with marks.
- **Print marks**: registration crosshairs and an eight-swatch process/spot colour bar join bleed and crop marks; printer
  marks live in a second page stream so PDF import never reads them as artwork.
- **Phase 8 is closed in scope at 0.9.0.** Evidence: 502 unit tests and **206 packaged steps**, including SVGZ round-trip,
  a 5 mm bleed PDF with all marks, TrimBox import, PDF-compatible AI, and File Fidelity. Artifacts:
  `docs/evidence/pdf-marks-0.9.0.pdf` and `.png`.
- **Deferred with reasons:** Illustrator-native `.ai`/EPS editing (Adobe private format), font embedding (Type0/CID
  subsetting plus a paired importer), raster export/clipboard/linked assets, and external compressed PDFs. See
  `docs/FIDELITY.md`.

## Phase 8.4: file-fidelity diagnostics (2026-11-30)

- **File ▸ File Fidelity…** opens a matrix computed from the current document: for SVG, PDF, and AI it names what is
  exact, approximated, and omitted, filtered to the features in use. **docs/FIDELITY.md** publishes the same matrix for
  the record.
- **Site:** the landing page was rebuilt around a real editor screenshot, current proof numbers, a compact capability table, the fidelity summary, and a clear download close; `site/screenshot.png` is the 0.8.7 build.
- **Evidence:** 500 unit tests (feature detection, per-format classification, baseline) and **205 packaged steps**,
  including opening the dialog and asserting the SVG/PDF/AI sections and AI-native note. Screenshot
  `docs/evidence/fidelity-report-0.8.7.png`.
- **Declared limits:** the report describes the exporter's documented behavior, not a byte-level verification of every
  viewer; Illustrator-native `.ai`, font embedding, TrimBox-aware import, and SVGZ remain.

## Phase 8.3: PDF-compatible AI interchange (2026-11-30)

- **File ▸ Export AI… / Import AI…**: the `.ai` file is a normal one-page PDF (opens in viewers and Illustrator as a
  PDF page) with Vectr's native manifest embedded as PDF comment blocks. Vectr re-imports the exact layer tree
  natively; files without the marker fall back to the strict PDF importer.
- **Evidence:** 498 unit tests (native round trip, PDF fallback, asset refusal) and **204 packaged steps**, including
  exporting a 153,740-byte `.ai` and reopening 59 native nodes. Artifacts are
  `docs/evidence/ai-interchange-0.8.6.ai` and the imported-canvas screenshot `ai-interchange-0.8.6.png`.
- **Declared limits:** this is **not Illustrator's native editable AI format** — Illustrator sees the PDF page, not
  Vectr layers; images are refused because assets are not embedded; external `.ai`/PDF files use the strict PDF
  importer, so compressed Illustrator files are refused.

## Phase 8.3: PDF print marks and bleed (2026-11-30)

- **File ▸ Export PDF…** now opens an options dialog: Bleed (0..20 mm) and Crop marks. Bleed enlarges MediaBox/BleedBox
  and sets a TrimBox; crop marks draw in the margin at the four trim corners. Export is still one page, one undo-free
  file action.
- **Evidence:** 495 unit tests (bleed geometry, TrimBox, crop-mark operators, plus the existing PDF suite) and **203
  packaged steps**, including a 10,409-byte PDF with 5 mm bleed and marks written through the bridge. The artifacts are
  `docs/evidence/pdf-print-marks-0.8.5.pdf` and `docs/evidence/pdf-print-marks-0.8.5.png` (the options dialog).
- **Declared limits:** bleed is millimetres only, crop marks are simple corner rules (no registration/colour bars), and
  TrimBox-aware PDF import is not implemented — importing such a PDF uses the full MediaBox as the artboard.

## Phase 8.3: PDF import (2026-11-30)

- **File ▸ Import PDF…** reads a one-page, uncompressed vector PDF through the desktop bridge. A strict content-stream
  interpreter maps `q/Q/cm`, fill/stroke colours and widths, `m/l/c/h/re`, fill/stroke paint, and simple text to
  editable paths and text nodes; the page MediaBox becomes the artboard. Dirty work is refused.
- **Evidence:** 494 unit tests (round trip from the exporter, MediaBox, compressed-stream refusal, non-PDF refusal) and
  **203 packaged steps**, including importing the exported PDF back into 51 editable nodes. The rendered proof
  (`docs/evidence/pdf-import-0.8.4.png`) shows the imported artwork.
- **Declared limits:** compressed content streams, images/XObjects, shadings, Type0 fonts, multiple pages, clipping, and
  unsupported operators are refused with warnings; text uses Helvetica; gradients/patterns/brushes are flattened to
  solid paint by the exporter, so they cannot be recovered from the PDF. `.ai` import remains a separate contract.

## Phase 8.3: PDF export (2026-11-30)

- **File ▸ Export PDF…** writes a one-page vector PDF for the active artboard: groups and transforms, rect/ellipse/
  line/polygon/star/arc/path geometry, solid fills and strokes (width/cap/join/dash), fill/stroke/group opacity and
  blend-mode ExtGStates, and Helvetica text. The writer is pure and emits a valid xref/trailer.
- **Evidence:** 491 unit tests (header/page/xref integrity, geometry operators, text escaping, artboard size and
  offset) and **202 packaged steps**, including writing a 9,999-byte PDF through the bridge and reading it back. The
  artifact is `docs/evidence/pdf-export-0.8.3.pdf`.
- **Declared limits:** gradients/patterns/brushes/freeform/mesh fall back to the solid fill; images, effects, masks,
  clips, knockout, and stroke width profiles are omitted; text uses Helvetica and one line, not the document font;
  PDF import and `.ai` interchange remain.

## Phase 8.2: SVG import (2026-11-30)

- **File ▸ Import SVG…** reads an SVG through the desktop bridge, parses it with a small testable XML reader
  (Node has no DOMParser), validates the result, and opens it as a new unsaved document. Dirty work is refused rather
  than discarded.
- **Supported:** groups with translate/scale/rotate, opacity and inherited styles; rect/circle/ellipse/line/polygon/
  polyline/path (M/L/H/V/C/S/Q/T/Z), solid and gradient fills, strokes with width/cap/join/dash, `fill="none"` via a new
  `Style.fillOpacity` (format v28), and text with size/family/anchor/fill.
- **Strict by design:** unsupported elements, arc commands, matrix/skew transforms, user-space gradients, and missing
  gradients return named warnings and the import is refused — no silent artwork loss.
- **Evidence:** 489 unit tests (subset mapping, gradient/stroke/fill-opacity, warnings, malformed XML, export→import
  round trip) and **201 packaged steps**, including importing the exported SVG back into 47 editable top-level nodes.
  The rendered proof (`docs/evidence/svg-import-0.8.2.png`) shows the imported artwork and layer list.
- **Declared limits:** arcs are refused; text is one line (no wrapping/threading); CSS classes/external styles, images,
  filters, masks/clips, patterns, brushes, and freeform/mesh fields are refused; symbol/use is refused.

## Phase 8.1: SVG export (2026-11-30)

- **File ▸ Export SVG…** writes the active artboard as a standalone SVG. The pure `documentToSvg` maps groups with
  opacity/blend, rect/ellipse/line/polygon/star/arc/path geometry, solid fills and strokes with cap/join/dash, linear
  and radial gradients (multi-stop), and one-line text; hidden nodes are omitted.
- **Desktop bridge**: the main process owns the save dialog and write (`file:export`), with an explicit path used only
  by automated runs; a read-back hook exists for packaged evidence.
- **Evidence:** 485 unit tests (viewport/artboard offset, group opacity, geometry, gradient defs, text escaping, hidden
  omission, image omission) and **200 packaged steps**, including writing an SVG through the bridge and reading it back
  (9,275 bytes). The exported file is `docs/evidence/svg-export-0.8.1.svg`.
- **Declared limits:** images are omitted with a comment; effects, masks/clips, knockout, patterns, art brushes,
  freeform/mesh fields, and stroke alignment/width profiles are not represented; text is exported as one line (no area
  wrapping or threading); group rotation uses SVG's origin rotation. SVG import, PDF, and `.ai` remain.

## Phase 7 complete: mesh gradients and 0.8.0 (2026-11-30)

- **Rectangular grid mesh gradients** (format v27): `Style.mesh` holds rows × columns colour nodes (2..6 each,
  row-major hex colours), edited in Appearance with Rows/Columns and a colour field per node. The renderer samples the
  grid bilinearly into a cached 96x96 image, clips it to the shape, and draws it with opacity/blend.
- **Precedence** is fill stack > pattern > mesh > freeform > linear/radial gradient > solid; the panel hides the other
  fill modes while a mesh is active and disables adding a fill layer.
- **Evidence:** 482 unit tests (mesh validation, corner/centre bilinear sampling, resize mapping, scene/signature,
  save/reopen, text refusal, one-entry set/clear/undo) and **199 packaged steps**, including toggling a 3x3 mesh and
  changing it to 2x3 through Appearance. The rendered proof (`docs/evidence/mesh-gradients-0.8.0.png`) shows a 3x3 mesh
  and a 3x4 mesh with the node grid. **Phase 7 is closed in scope at 0.8.0.**
- **Declared limits:** the mesh is a regular rectangular grid with implicit node positions — no arbitrary mesh lines,
  warping, or per-patch Bezier handles; the field is a bounded raster, so extreme zoom can soften it; mesh paints the
  single fill only.

## Phase 7.4: art brushes (2026-11-30)

- **Document art brushes** (format v25): `Document.brushes` holds up to 64 named single-shape artworks with local-space
  geometry, and `Style.brushId` applies one to a stroke. Object ▸ Appearance's Stroke section offers a Brush picker,
  **New brush from shape**, and a note that brush art supplies its own colours; Weight scales the stamps.
- **Rendering**: each brush stamp follows the stroke path's tangent using Skia's contour measure, spaced by the scaled
  art width, so the artwork follows straight and curved paths. The brushes renderer resolves artwork once per brush;
  fills and strokes of the art are painted, effects are not.
- **Evidence:** 472 unit tests (brush round trip/inverse, duplicate/type refusals, removal guard, validator reference,
  scene resolution, signature, save/reopen, create/apply/clear actions) and **197 packaged steps**, including turning a
  shape into a brush through Appearance. The rendered proof (`docs/evidence/art-brushes-0.7.8.png`) shows a brushed
  rectangle and ellipse with the Brush controls. **Memory:** 200 brushed shapes on one brush measured **390 MiB working
  set / 445 MB private** on a fresh profile, inside the 600 MiB idle budget.
- **Declared limits:** one vector-shape artwork per brush, stamped (not stretched) along the path, no scatter or pattern
  brush variants, no brush editing/rename UI, brush art effects are ignored, and applying a brush replaces the stroke
  stack with the brush stroke. 7.4 is complete in scope with these limits.

## Phase 7.4: grid symbol sets (2026-11-30)

- **Symbols dialog sets**: Rows (1..8), Columns (1..8), and Gap fields place a grid of one symbol's instances at the
  active artboard's centre, grouped under a `Symbol <name> set` wrapper as one undo entry. The dialog lists the set's
  instance count, and the existing Place/Detach actions still work on individual instances.
- **Evidence:** 466 unit tests (grid size, symbol links, distinct child ids, one-entry undo, and the existing symbol
  suite) and **196 packaged steps**, including placing a 2×3 set through the dialog. The rendered proof
  (`docs/evidence/symbol-sets-0.7.7.png`) shows the grid, the rows/columns/gap fields, and the instance count.
- **Declared limits:** sets are grids, not Illustrator's sprayer/arrange tool; a set is a normal group of snapshot
  instances, so editing one instance still does not update the definition, and art brushes remain unbuilt.

## Phase 7.4: symbols and instances (2026-11-29)

- **Document symbols** (format v24): `Document.symbols` holds up to 64 named definitions whose `art` is a group. A
  group marked `symbolId` is an instance; instances are ordinary groups with a fresh-id snapshot of the definition, so
  the renderer, hit testing, layers, transforms, duplicate, and undo work unchanged.
- **Object ▸ Symbols…** creates a symbol from one selected group, places instances at the active artboard's centre,
  and detaches an instance into an ordinary group. `defineSymbol` is one command with an exact batch inverse;
  `setSymbolRef` detaches/restores; a symbol still placed cannot be removed.
- **Evidence:** 465 unit tests (definition/inverse, placement with fresh ids, detach/undo, removal guard, validator
  reference, save/reopen, scene unchanged, unique instance ids, and create/place/detach actions) and **195 packaged
  steps**, including creating a symbol, placing an instance, and detaching it through the real dialog. The rendered
  proof (`docs/evidence/symbols-0.7.6.png`) shows the dialog with two instances and the Detach action. **Memory:** 300
  symbol instances (600 shapes plus the definition) measured **403 MiB working set / 469 MB private** on a fresh
  profile, inside the 600 MiB idle budget.
- **Declared limits:** instances are snapshots, so editing an instance does not update the definition and there is no
  Edit Symbol/update-definition flow; symbol sets and art brushes are not built; definitions are not rendered in the
  Layers panel; placement uses the artboard centre rather than a click point.

## Phase 7.5: freeform gradients (2026-11-30)

- **Style.freeform** (format v26): 2..16 colour points normalised to the object's box. The renderer bakes an
  inverse-distance-weighted field into a 64x64 image (cached and bounded), clips it to the shape, and draws it with the
  object's opacity and blend. Precedence is fills stack > pattern > freeform > linear/radial gradient > solid.
- **Appearance fill controls**: a Freeform gradient toggle seeds three points, and each point has a colour plus X/Y
  percentages, with add/remove (2..16). The whole edit is one undo entry; pattern and linear-gradient controls are
  hidden while freeform is active, and adding a fill layer is disabled because a stack would win.
- **Evidence:** 476 unit tests (point validation, scene/signature, save/reopen, text refusal, one-entry set/clear/undo)
  and **198 packaged steps**, including toggling a three-point freeform and adding a fourth through Appearance. The
  rendered proof (`docs/evidence/freeform-gradients-0.7.9.png`) shows a rose and a blue freeform fill with the point
  controls. **Memory:** 120 freeform-filled shapes measured **380 MiB working set / 438 MB private**, inside the 600 MiB
  budget.
- **Declared limits:** points are edited by colour and X/Y fields, not on-canvas handles; the field is a 64x64 raster
  image scaled to the box, so extreme zoom can soften it; freeform paints the single fill only; mesh gradients remain.

## Phase 7.5: Recolour Artwork (2026-11-29)

- **Object ▸ Recolour Artwork…** opens a dialog with Hue (-180..180°), Saturation (0..200%), and Lightness (-100..100%)
  controls. Apply recolours the selected shapes' fills, strokes, every gradient stop in the single style and in the
  fill/stroke stacks, and shadow/glow colours, in one undo entry.
- **Pure colour math and one style mapping:** `toHsl`/`fromHsl`/`recolourHex` in `src/geom/color.ts` and
  `recolourStyle` in `src/doc/recolour.ts`; the action dispatches the existing `setStyle` command, so history, locking,
  and validation are the existing doors. Pattern-filled objects are skipped because a pattern swatch is shared
  document data.
- **Evidence:** 456 unit tests (HSL round trip and shift values, every style location, input immutability, pattern
  skip, one-entry apply plus undo, identity/pattern/locked refusals, and the dialog flag) and **193 packaged steps**,
  including opening the dialog, setting Hue 120, applying, and undo. The rendered proof
  (`docs/evidence/recolour-0.7.5.png`) shows the dialog over a three-object selection.
- **Declared limits:** hue/saturation/lightness shift only — no palette mapping, assign-colours, or per-colour
  replacement; pattern fills and images are skipped; there is no live preview before Apply; and mesh/freeform
  gradients remain, so 7.5 is not complete.

## Phase 7.4: pattern swatches and fills (2026-11-29)

- **Document pattern swatches** (format v23): `Document.patterns` holds up to 64 named two-colour tiles, each with a
  motif (dots, stripes, grid, checks), foreground and background, and a 2–128 scene-unit scale. `Style.patternId`
  references one; patterns are validated at the command and file doors, and a pattern still used by artwork cannot be
  removed.
- **Pattern fills render as a repeating tile shader** in the node's own box, so the pattern moves and scales with the
  object. Appearance adds a Pattern picker, New pattern, and live Motif/Scale/Fore/Back controls; the pattern definition
  is shared, so editing it updates every object using it. Precedence is documented: a fill stack wins over a pattern,
  which wins over the gradient and solid fill.
- **Evidence:** 450 unit tests (pattern round trip and inverse, duplicate/range refusals, edit-in-place, removal guard,
  validator reference and text refusals, scene resolution, signature, save/reopen, and the New pattern/clear/edit
  actions) and **192 packaged steps**, including creating a pattern and changing its motif through Appearance. The
  rendered proof (`docs/evidence/pattern-fills-0.7.4.png`) shows a dots fill and a checks fill with the pattern
  controls. **Memory:** 300 pattern-filled shapes with two swatches measured **396 MiB working set / 456 MB private**
  on a fresh profile, inside the 600 MiB idle budget.
- **Declared limits:** patterns paint the single fill only — a fill stack takes precedence and ignores the pattern;
  motifs are the four built-ins with no rotation or arbitrary geometry; text/image/line fills are refused; the tile is
  a raster shader, so extreme zoom can show its resolution; and there is no pattern swatch deletion UI yet (the command
  refuses removal while in use).

## Phase 7.3: Effect Gallery (2026-11-29)

- **Object ▸ Effect Gallery…** opens a small documented gallery of seven looks — Soft Shadow, Hard Shadow, Lift, Outer
  Glow, Neon, Dream, and Depth — built entirely from the existing typed shadow, glow, and blur effects. Applying one
  replaces the selected vector shapes' effect stack in one undo entry and closes the dialog so the result is visible.
- **No second effect model:** `src/doc/effectPresets.ts` is plain data, every preset is checked by the same
  `effectsProblem` validator the command and file loader use, and the gallery adds no format field. The dialog lists
  each preset's effect types and explains that applying replaces the stack.
- **Evidence:** 443 unit tests (preset validity and unique ids, one-entry apply plus undo, text selections untouched,
  workspace open/close, unknown preset no-op) and **190 packaged steps**, including opening the gallery and applying
  Lift through the dialog. The rendered proof (`docs/evidence/effect-gallery-0.7.3.png`) shows the gallery and its
  presets over the canvas.
- **Declared limits:** these are presets over the same effects, not a filter catalogue; there are no live thumbnails or
  previews, applying replaces the selected shapes' stack rather than appending, and text/images are skipped because
  effects remain vector-shape only.

## Phase 7.2 closed with 0.7.2 (2026-11-29)

- **0.7.2 is the Phase 7.2 close**, carrying the same code as 0.6.11: appearance stacks, per-layer gradients, opacity
  and clipping masks, group opacity/blend/isolate, and knockout groups. Release numbers now name the phase and slice
  (0.7.2 = Phase 7, slice 2); 7.3, 7.4, and 7.5 will be 0.7.3, 0.7.4, and 0.7.5. Earlier tags stay where they are.
- **Evidence:** the 0.6.11 code and evidence carry over unchanged — 439 tests, 189 packaged steps, format v22,
  artifact receipt, and the four memory fixtures.

## Phase 7.2: knockout groups (2026-11-29)

- **A group can be a knockout group** (`GroupNode.knockout`, format v22). Each direct child erases the parts of its
  siblings beneath it instead of compositing with them, so 50% overlapping members show only the top member in the
  overlap rather than a darker blend. The flag goes through `setGroupStyle` with the same exact inverse, and Appearance
  offers it beside opacity, blend, isolate, and the mask controls.
- **Rendering is erase-then-draw:** before a knockout member paints, the renderer clears its fill and stroke silhouettes
  from the group layer with `DstOut`, then paints the member normally. That keeps the member's own stacked fills,
  strokes, gradients, and group opacity intact while stopping sibling blending. The group layer is forced even at
  opacity 1 and normal blend.
- **The feature refuses what it cannot draw.** Knockout needs vector-shape direct children; enabling it with a group,
  text, or image child is refused, and inserting or moving such a child into a knockout group is refused by the same
  destination validator that guards cycles. A hand-edited file with an unsupported child is rejected by document
  validation. The Appearance control explains the rule when the group is unsupported.
- **Evidence:** 439 unit tests (flag round trip/inverse, enable/insert/move/load refusals, scene layer and member flags,
  save/reopen, action and undo) and **189 packaged steps**, including a group toggled into a knockout group through the
  real Appearance control. The rendered proof (`docs/evidence/knockout-groups-0.6.11.png`) compares a normal 50% group
  with a knockout 50% group: the overlap is darker in the first and shows only the top member in the second. **Memory:**
  300 knockout groups (600 shapes) measured **414 MiB working set / 488 MB private** on a fresh profile, inside the
  600 MiB idle budget.
- **Declared limits:** knockout applies to vector-shape children only, effects are not part of the knocked-out
  silhouette (they paint over the erased area), and stroke alignment is cleared at the centred band while stroking.
  Nested group/text/image members are refused rather than approximated.

## Phase 7.2: transparency groups (2026-11-29)

- **A group now has its own transparency** (format v21): `opacity` 0..1, `blendMode`, and an `isolated` flag, set by
  one `setGroupStyle` command with an exact inverse and validated at both the command and file doors. Group opacity
  composites the subtree as one unit; group blend composites it with the parent; Isolate Blending forces a layer so
  the children's blend modes stay inside the group.
- **The mask chain became a general layer chain.** `SceneShape.layers` is now an ordered list of boundaries —
  group layer, mask field, mask content — built in document order. A group layer wraps its own mask, nested groups and
  masks interleave correctly, and nested masks still multiply. The existing mask implementation moved onto this chain.
- **Appearance group view** gains Opacity, Blend, and Isolate blending beside the mask controls, each one undo entry.
  The group view is now a real Transparency panel rather than a mask-only view.
- **Evidence:** 433 unit tests (command round trip/inverse, lock/range/blend refusals, validator, layer-chain order with
  group + mask, nested groups, signature, save/reopen, and the three actions) and **188 packaged steps**, including a
  group edited to 50% opacity, multiply, and isolation through the real controls. The rendered proof
  (`docs/evidence/transparency-groups-0.6.10.png`) shows a 50% group, a multiplied group, and a masked group; the mask
  regression proof (`docs/evidence/masks-regression-0.6.10.png`) re-renders the earlier mask cases unchanged. **Memory:**
  300 transparent groups (660 shapes, 60 masks, 300 group layers) measured **433 MiB working set / 579 MB private** on a
  fresh profile, inside the 600 MiB idle budget.
- **Declared limits:** knockout groups are not built; groups have no effects of their own; group blending uses the same
  sixteen Skia modes as objects; and masks remain group-owned, vector-only, solid-fill luminance.

## Phase 7.1: reorderable effect stack (2026-11-29)

- **`Style.effects` is a real stack now.** An object can carry multiple drop shadows and glows, add and remove them,
  edit each one independently, and reorder them; shadows and glows paint beneath the object in list order, so moving a
  row changes the pixels. Appearance shows one bordered row per effect with up/down/remove and its own controls, plus
  Add shadow and Add glow.
- **Blur stays honest.** It is one object filter (at most one per object), shown as its own toggle and always applied
  after the beneath-the-object stack; the panel says so rather than pretending its list position matters.
- **Type-scoped toggles fix a real bug.** Object ▸ Drop Shadow used to clear the whole effect list, taking a glow and
  blur with it; toggles now add or remove only their own effect type, and the stack keeps blurs at the end.
- **One effect validator** (`src/doc/effects.ts`) is used by `setEffects` and document validation: at most eight
  effects, at most one blur, finite/ranged values, hex colours, and refusal of text, image, group, and line targets.
- **Evidence:** 426 unit tests (multiple effects round trip and inverse, refusals, tampered files, save/reopen,
  signature order, and the add/edit/reorder/remove/toggle actions) and **187 packaged steps**, including a two-shadow
  plus glow stack that reorders through the real controls and a shadow toggle that leaves the glow. The rendered proof
  (`docs/evidence/effect-stack-0.6.9.png`) shows two shadows, a glow, and the three Appearance rows. **Memory:** 300
  shapes carrying 1,200 effect entries measured **447 MiB working set / 525 MB private** on a fresh profile, inside the
  600 MiB idle budget.
- **Declared limits:** effects remain vector-shape only; there is no effect gallery or per-effect visibility switch;
  blur is one filter after the stack rather than an ordered entry; effect paints and filters stay parameter-keyed
  caches without budget eviction.

## Phase 7.1: per-layer gradients and fill-layer parity (2026-11-29)

- **Every fill and stroke layer can paint its own gradient** (`FillLayer.gradient`, `StrokeLayer.gradient`, format
  v20): linear or radial, with the shader built in the node's own box and the layer's opacity and blend applied. A
  layer without a gradient stays a solid colour, so older documents and stacks are unchanged.
- **Appearance reaches parity between fills and strokes.** Fill rows now have colour, opacity, blend, up/down reorder,
  and Remove; both fill and stroke rows have a two-stop gradient editor (type, angle for linear, From/To colours).
  Starting a stack on a single-gradient shape seeds the first layer from that gradient instead of silently dropping it.
- **One gradient definition:** `src/doc/gradient.ts` is called by `setFills`, `setStrokes`, and document validation, so
  the command and the file reader agree on stops, offsets, colours, endpoints, and radial radius.
- **Evidence:** 421 unit tests (command round trip/inverse for fill and stroke layers, refusals with specific codes, a
  tampered document refused by validation, save/reopen, signature changes, seed inheritance, and Appearance actions
  including fill reorder) and **185 packaged steps**, including a fill-layer gradient, a fill reorder, and a
  stroke-layer gradient through the real controls. The rendered proof
  (`docs/evidence/layer-gradients-0.6.8.png`) shows a radial fill over a translucent layer, a gradient stroke over a
  solid base stroke, and a linear fill. **Memory:** 400 shapes carrying 1,200 gradient layer paints measured **418 MiB
  working set / 477 MB private** on a fresh profile, inside the 600 MiB idle budget.
- **Declared limits:** the per-layer editor is deliberately two stops (the single gradient in Properties still edits
  up to eight); a per-layer radial is centred with a fixed radius (no centre/radius handles); a layer gradient always
  paints its own fill or stroke, with no per-layer target, width profile, or pattern; reorder is arrows rather than
  drag; and the effect stack is still three fixed toggles rather than a reorderable list.

## Phase 7.2: opacity masks (2026-11-29)

- **A group can carry an opacity mask** (format v19): `maskChildId` names a direct vector child whose solid fill's
  luminance masks the group's other children, and `maskInverted` swaps reveal and hide. Object ▸ Make/Release/Invert
  Opacity Mask and the Appearance panel's Transparency section create, invert, and release it; two selected objects
  are grouped first, Illustrator's rule that the topmost selected art becomes the mask, all in one undo entry.
- **Rendered as a group composite, not a per-shape effect:** the mask's luminance becomes a one-value alpha field in a
  Skia layer, and the group's shapes composite into it with `SrcIn`, so overlapping children darken once and nested
  masks multiply correctly. White reveals, black hides, grey is partial; inverted masks are opaque outside the shape
  and `1 − luminance` inside.
- **Clipping masks became reachable.** The catalog said Object ▸ Make Clipping Mask worked, but no action handled the
  command; the same plan now backs both masks, so Make/Release Clipping Mask finally act from the menu and palette.
  Path clips and masks now follow the path's flattened outline instead of falling back to its box.
- **The relationship survives editing.** Duplicating or pasting a group remaps `clipChildId`/`maskChildId` into the
  copy; deleting the clip or mask object, or dragging it out of its group, clears the relationship and the inverse
  restores both the node and the relationship.
- **Evidence:** 414 unit tests (command round trip/inverse, inverted state, refusals for non-groups/outsiders/groups/
  lines, validator, two nested masks, save/reopen, signature entries, duplicate remapping, and deleting the mask with
  its inverse) and **182 packaged steps**, including mask make/invert/release and clip make/release. The rendered proof
  (`docs/evidence/opacity-masks-0.6.7.png`) shows a white mask clipped to an ellipse, a 50% grey mask, and an inverted
  mask with its hole.
- **Declared limits:** only a group carries a mask; the mask is its topmost direct child and must be a filled vector shape
  (not text, image, group, or line); the mask's luminance is its solid fill (a gradient or fill stack falls back to `style.fill`),
  the mask's stroke and effects are ignored; hit testing selects by geometry, not by masked-out pixels; no
  isolation/knockout groups or feathered masks yet. **Memory:** a 300-masked-group fixture (900 shapes) measured
  **425 MiB working set / 505 MB private** on a fresh profile, inside the 600 MiB idle budget.

## Phase 7.1: per-layer stroke controls (2026-11-29)

- **Every stroke layer now carries its own line style** (`StrokeLayer.cap/join/dash/align`, format v18), so a second
  stroke can be dashed, rounded, and inside while the first is solid. Appearance gives each layer colour, weight,
  opacity, align, cap, join, dashes, blend, up/down reorder, and Remove; a new layer inherits the style of the stroke
  it was added above.
- **The renderer applies stroke style at last.** Cap, join, dash, and inside/outside alignment are painted for the single
  stroke and for each layer; alignment clips to the outline at double width, as the catalog always described. The
  bucket signature now includes `fills` and `strokes`, fixing a real repaint bug where editing a stack changed the
  document but not the picture.
- **One definition of a valid line style** (`src/doc/strokeStyle.ts`) is used by `setStrokes` and by document
  validation, so a hand-edited file cannot smuggle in an unknown cap or a zero-length dash.
- **Evidence:** 404 unit tests (per-layer round trip/inverse, refusals for cap/join/align/blend/dash, a tampered
  document refused by the validator, stack fields in the signature) and **177 packaged steps**, including two that
  edit a layer's dashes and cap through the Appearance controls and reorder the stack. A rendered proof
  (`docs/evidence/stroke-controls-0.6.6.png`) shows a dashed round-cap stroke, an inside stroke, and a two-layer stack
  with an outside dashed layer.
- **Declared limits:** layers are solid colour (no per-layer gradient, width profile, or pattern), reorder is arrows
  rather than drag, text keeps its single fill and draws no stroke, and Properties points at Appearance instead of
  editing a base stroke the stack hides.

## Phase 7.1: stacked strokes (2026-11-29)

- **A shape can carry a stroke stack** (Style.strokes, format v17): one to eight layers with colour, width, opacity,
  and blend, painted bottom-to-top and replacing the single stroke when present. Appearance lists them with colour and
  Remove controls plus Add stroke layer; Object exposes Add Stroke Layer; one undo entry per change. Renderer and bucket
  signature carry the stack.
- **Evidence:** 400 unit tests (round trip/inverse, empty stack and negative width refused) and **175 packaged steps**.
- **Limits:** strokes only, solid layers, no reorder, stack replaces the base stroke; stacked fills have the same shape.


## Phase 7.1: stacked fills, first version (2026-11-29)

- **A shape can carry a fill stack** (`Style.fills`, format v16): one to eight solid layers painted bottom-to-top with
  per-layer opacity and blend, replacing the single `fill` when present. Appearance lists the layers with colour
  controls, a Remove button per layer, and Add fill layer; one undo entry per change.
- **Rendering and cache:** each layer paints with its own opacity and blend, and the bucket signature carries the
  stack so edits repaint (the shadow/blur lesson applied).
- **Evidence:** 398 unit tests (stack round trip and inverse, empty stack and out-of-range opacity refused) and
  **174 packaged steps**, including a second fill layer through Object > Add Fill Layer.
- **Declared limits:** fills only (no stacked strokes yet), solid layers only (no per-layer gradients), no reorder
  or drag, and the stack replaces the base fill rather than composing with it.

## Phase 7.3: glow, the third appearance effect (2026-11-29)

- **Glow** lands in `Style.effects` (format v15): radius 0-100, colour, opacity 0-1, validated by the command and the
  document validator, editable in Appearance, and available as Object > Glow. It stacks with the shadow and blur in
  the same list; each toggle is one undo entry.
- **Rendering:** a glow is a blurred silhouette of the shape painted in the glow colour under the object, using
  Skia's blur filter; the paint is cached by radius/colour/opacity like the other effect paints.
- **Evidence:** 396 unit tests (glow stored with colour and opacity, out-of-range opacity/radius refused, combined
  effects validate) and **173 packaged steps**, including a toggled glow. A rendered proof confirms the halo is
  visible.
- **Declared limits:** vector shapes only; one glow per object, no spread/knockout controls, no glow on text/images,
  and effect paint caches remain unbudgeted.

## Phase 7.3: blur, the second appearance effect (2026-11-20)

- **Blur** joins the shadow in `Style.effects` (format v14): radius 0-100, validated by the command and the
  document validator, editable in Appearance, and available as Object > Blur. It stacks with a shadow in the same
  effect list; each toggle is one undo entry.
- **Rendering wraps the shape in a filtered layer:** fill and stroke are drawn inside a `saveLayer` whose image
  filter is Skia's blur, so the object blurs without blurring the shadow. Blur paints are cached by radius for the
  same lifetime reason as the shadow filters.
- **Evidence:** 395 unit tests (shadow + blur stored together, out-of-range radius refused, both effects validate)
  and **172 packaged steps**, including a toggled blur. A rendered proof confirms the edges are actually soft.
- **Declared limits:** blur applies to vector shapes only (like the shadow), is a single Gaussian radius per object,
  and the filter cache is not budget-evicted; glow is not built yet.

## Phase 7.1 started: the first appearance effect, a drop shadow (2026-11-17)

- **Effects are document data now** (`Style.effects`, format v13): a drop shadow carries x/y offset, blur, colour,
  and opacity; the command `setEffects` validates it (max eight, finite, 0-500 blur, 0-1 opacity) and inverts
  exactly. Effects are supported on vector shapes in this slice; text and images are refused rather than silently
  ignored.
- **Rendered with Skia's ImageFilter**: the shadow is drawn under the shape, with the shadow's opacity folded into
  its RGBA. Two renderer bugs surfaced on the way: the bucket signature did not include effects (so the cached
  picture never repainted - the same class of bug as the old gradient one), and deleting the filter after recording
  rendered nothing. Filters are now cached by parameter key so they outlive the recording.
- **Appearance panel**: an Effects section with a Drop shadow toggle plus X/Y/blur/opacity/colour controls, and
  Object > Drop Shadow in the menu. Every edit is one undo entry for the selection.
- **Evidence:** 394 unit tests (command round trip and inverse; refusals for text, groups, out-of-range blur and
  opacity) and **171 packaged steps**, including a toggled shadow that round-trips. A rendered proof confirmed the
  shadow is visible, not merely stored.
- **Declared limits:** one effect type (drop shadow) and one effect per toggle on vector shapes only; shadows do not
  expand selection/marquee bounds; filter paints are cached per parameter combination rather than evicted by budget.

## Phase 6 closed with 0.6.0 (2026-11-17)

- **Shipped in Phase 6:** point text (alignment keeps the insertion anchor; ink-height bounds), area text (authored
  frame, word wrapping, clipped overflow), text on a path (centred glyphs with tangent rotation), threaded text with
  **live reflow**, vertical type (upright stack), Create Outlines (own TrueType reader), and the Resolve Missing
  Fonts workflow. Format moved from v7 to **v12** across those slices, each field optional so older files open.
- **Declared exception:** **character/paragraph style presets are not built.** Per-range character styles need a
  rich-text run model (runs in the document, run-aware rendering and editing, run-scoped commands), which is a
  phase-sized slice of its own rather than a preset table. Text styling stays per object, and the catalog says so.
- **Also outside this phase:** tab stops (Illustrator's scripting API cannot set them in 27.3.1 - recorded in the
  oracle fixtures), vertical punctuation/tate-chu-yoko/bidi, and editing overlays that follow path text or vertical
  carets.
- **Evidence at close:** 392 unit tests, **170 packaged steps**, and a verify:artifact contract that now includes
  every Phase 6 command id and field, so 0.6.0's receipt proves the phase is actually in the installer.

## Phase 6.8: the missing-font substitute workflow (2026-11-17)

- **Detection is real now:** `src/doc/missingFonts.ts` walks the tree (groups included), compares text families
  with the faces the app ships case-insensitively, and returns unique families plus the affected text objects. The
  renderer's substitution warning and this dialog therefore agree about what is missing.
- **Type > Resolve Missing Fonts...** opens a dialog listing the families and substituting them with the bundled
  face in **one undo entry**. The menu item is only enabled when something is actually missing, and the dialog
  reports the families explicitly rather than rewriting typography silently.
- **Evidence:** 392 unit tests (unique/sorted/case-insensitive detection, nested groups, an all-Inter document, a
  caller-supplied available list) and **170 packaged steps**, including a Comic Sans MS object resolved through the
  dialog and undone.
- **Declared limits:** Inter is the only face, so substitution always lands on Inter with no per-family choice; the
  dialog lists families rather than per-object counts; and it does not open automatically when a file is loaded.

## Phase 6.4 upgrade: live thread reflow (2026-11-17)

- **Threads are a chain now.** Thread Text records a link on every frame (heads get `threadStory` + `threadNextId`,
  continuations get `threadHeadId` + their own next), so the whole chain reflows from one head. Format v12; the
  fields are optional so older files still open.
- **Editing a head edits the story and reflows every frame** in the same undo entry: the inline editor shows the
  story, `setTextThread` updates it, and the reflow recomputes each slice with the head's typography. Editing a
  continuation changes only its slice (declared), and Type > Reflow Thread recomputes on demand.
- **Evidence:** 389 unit tests (chain links and their inverse, last frame without a next, refusal of a continuation
  without a head and of a head carrying a head id) and **169 packaged steps**, including a 12-line story reflowing
  into 3 + 6 visible lines across two frames.
- **Declared limits:** no unlink UI; continuation edits are local until the next reflow; fonts/leading come from the
  head for capacity and wrapping; lines past the last frame remain hidden.

## Phase 6.9: Create Outlines, with our own TrueType reader (2026-10-25)

- **Type > Create Outlines (Ctrl+Shift+O)** replaces selected text with a compound path of its glyph outlines, using
  the text's fill and baked scene-space geometry (rotation and scale are applied to the outline itself). One batch,
  one undo entry.
- **Why a parser:** CanvasKit exposes glyph metrics, IDs, and bounds but no glyph outlines (Font/Typeface/Paragraph
  all checked). `src/geom/ttf.ts` reads the bundled Inter face directly: table directory, format 4/12 cmap,
  loca/glyf (simple and composite glyphs), hmtx advances, and ascender; quadratic runs become cubic handles via the
  2/3 control conversion.
- **Evidence:** 387 unit tests (font parses with a cmap/ascender/glyphs, glyph contours convert to finite anchors,
  Inter's S carries curve handles where its A is straight, advances scale with size and text) and **168 packaged
  steps**, including a 48 pt "Ab" that becomes a path with recorded anchor/subpath counts.
- **Declared limits:** outlines use the font's **default variation master** (no weight/width axes), ignore kerning,
  only handle horizontal text (vertical and path text are skipped), and are no longer editable as text.

## Phase 6.7: vertical type, first version (2026-10-23)

- **Vertical Type** (Type menu) toggles selected point text between horizontal and vertical, one undo entry for the
  selection. Characters stack downward one font size per row, each line becomes a new column, and the box becomes
  columns wide and longest-column tall - matching the recording of Illustrator's vertical box (24x341 for a short
  string at 24 pt, growing downward).
- **Area and path frames keep their authored box**; only auto-sized point text is re-measured.
- **Format v11:** `orientation` is optional, so v1-v10 open unchanged.
- **Evidence:** 384 unit tests (column box maths, the toggle command and its inverse, area frames keeping their box)
  and **167 packaged steps**, including a point text that turns vertical and grows taller than it is wide.
- **Declared limits:** Latin glyphs are stacked **upright**, not rotated 90 degrees as Illustrator does for some
  scripts; there is no vertical punctuation, tate-chu-yoko, or per-column alignment, and the editing overlay stays
  a rectangle rather than a vertical caret.

## Phase 6.4: threaded text, first version (2026-10-23)

- **Thread Text** (Type menu) links selected area frames and distributes the story's lines across them once: the
  head keeps the whole `threadStory` plus `threadNextId`, and each frame stores the slice it displays. Capacities use
  Illustrator's frame rule (height / leading, rounded up); lines past the last frame stay in the story but are not
  displayed. One command, one undo entry, exact inverse.
- **Pure distribution:** `src/doc/textThread.ts` (capacity and line slicing) is tested without a canvas; the action
  supplies the measured wrapping via the renderer, so the same wrap rule as area text applies.
- **Format v10:** `threadStory`/`threadNextId` are optional, so v1-v9 open unchanged.
- **Evidence:** 381 unit tests (capacity rounding, distribution dropping display overflow, link command and inverse,
  refusals for non-area/self links) and **166 packaged steps**, including a long story that fills a 3-line frame and
  overflows into the second.
- **Declared limits:** threading is **one-shot** - editing a frame afterwards does not reflow the others, only the
  first-to-second link is recorded (extra selected frames are display targets), there is no overflow marker or unlink
  UI, and the story is not edited through the overlay as a whole yet.

## Phase 6.3: text on a path (2026-10-23)

- **Clicking a filled path with the Type tool starts text on it.** The text is centred along the path, each glyph is
  placed at its arc distance and rotated by the tangent, and the text node's box is the path's bounds. The path
  geometry is **copied into the text node** (`textPath`, format v9) so the text object travels with its shape; a
  later edit to the original path is not linked yet, which is declared rather than implied.
- **Layout is pure:** `src/doc/textOnPath.ts` walks a flattened polyline (measure per character, centred start,
  wrap-around only when the path is closed) and returns glyph placements; the renderer draws each glyph rotated.
  Unit tests cover a straight path (90/100/110 on a 200 path), a vertical tangent, and a closed square's corners.
- **The box is fixed**, like area text: content and style edits keep the path bounds; validation rejects a text path
  with fewer than two anchors or a non-finite one.
- **Also fixed while here:** the validator crashed on a missing `transform` instead of returning a failure; it now
  returns `false`, so a malformed file is refused cleanly.
- **Evidence:** 377 unit tests and **165 packaged steps**, including a Type-tool click on a filled path that creates
  a 160-wide path-text object.
- **Declared limits:** centred only (no start offset, side, or alignment controls), the path is copied not linked, and
  the editing overlay is the path's rectangular bounds rather than glyph positions.

## Phase 6.2: area text (2026-10-23)

- **Area text is a real text type now.** `TextNode.textType: 'area'` (optional, format v8) is an authored frame:
  content wraps inside its width at word boundaries (long words break by character) and lines past the frame
  height are clipped instead of growing the box, which is Illustrator's behaviour. Content and style edits keep
  the authored box; only the drag that creates it says how big it is.
- **The Type tool does both gestures**: a click places point text, a drag draws an area frame (marquee preview
  while dragging) and opens the editor inside it. The frame is fixed at creation, like Illustrator's.
- **Wrapping is pure and tested:** `src/doc/textWrap.ts` takes a measure callback, so the rule is testable without
  a canvas; the renderer supplies the real font metrics and clips drawing to the frame.
- **Evidence:** 373 unit tests (wrap at spaces, long-word breaks, paragraph breaks, area frame preservation through
  `setText` and `setTextStyle`, the Illustrator area fixture's 14-line capacity with the partially clipped line) and
  **164 packaged steps**, including a drag with the Type tool creating a 150x120 frame.
- **Declared limits:** no inset, no column/row counts, no threading between frames, and no overflow indicator; the
  frame cannot be resized by its handles yet (that is a live-shape style resize, not content). Format v8 is optional
  so v1-v7 files open unchanged.

## Phase 6.1, second piece: the text box is the ink box (2026-10-23)

- **Point-text bounds now follow Illustrator's model**: ascent + descent for the first line and the leading for
  each extra line, instead of `lines x lineHeight`. The renderer measures the font and returns that height; the
  pre-render estimate uses one font size for the first line so a new text object already looks right.
- **Checks:** the estimate test now pins 10 + 12 = 22 for two 10 pt lines with a 12 pt leading (single line 10),
  and the packaged run is unchanged at **163 steps** (369 unit tests).
- **Still open, explicitly:** the insertion anchor remains the box's top-left rather than Illustrator's baseline.
  Converting it would change the meaning of `transform.y`, hit testing, the Transform panel, and the text tool's
  placement, so it is a deliberate follow-up rather than a half-done change.

## Phase 6.1, first piece: alignment keeps the insertion anchor (2026-10-23)

- **Alignment now moves the point-text box around a fixed anchor**, which is what Illustrator does: a
  probe (`point-text-align.json`) shows left/centre/right bounds all sharing x=200 at 24 pt and only the box
  moving (200..375, 112.5..287.5, 25..200). `setTextStyle` derives the anchor from the *old* alignment and places
  the new box so it stays put; the inverse carries an explicit `x`, so undo restores the exact position, not just
  the alignment.
- **The fixture is part of the test set:** `tests/textAlign.test.ts` covers left → centre → right → left and the
  inverse; the packaged run adds one step asserting the anchor is unchanged after centre alignment (**163 steps**).
- **Not claimed yet:** the insertion anchor is still the box's top-left, not Illustrator's baseline; the box
  height still uses `lines x lineHeight` rather than ascent+descent+(n-1)·leading. Those are the remaining 6.1
  items, recorded rather than implied.

## Eight Illustrator probes recorded (2026-10-23)

- **Oracle coverage:** point text, area text, text on a path, threading, styles, tabs, vertical type,
  missing fonts, and text-to-outline now have committed fixtures recorded on **Illustrator 27.3.1**;
  `tests/illustratorFixtures.test.ts` reads them (now **367 tests**) and the suite still needs no Illustrator.
- **Behaviour pinned:** leading 1.2 x size; area frame stays 200x200 with 14 visible lines; threading links via
  `nextFrame` and per-frame `contents` returns only that frame's visible text; `createOutline()` turns two glyphs
  into 4 paths in 1 group; `TextOrientation.VERTICAL` is settable and turns a 130x26 box into 24x341.
- **Absences recorded, not invented:** `firstBaselineOffset`, `overflows`, and `textPath.startOffset/side/orientation`
  are not exposed in this scripting version; setting an absent font throws `No such element`; tab stops cannot be
  added or assigned (the collection has no `add`, assignment rejects the enum), so tabs stay documentation + observation.
- **Runner hardened:** a COM exception becomes a failed probe with kill-and-retry rather than aborting the run; the
  first styles probe hung 180 s applying a style to a range and was narrowed and re-recorded.

## The Illustrator oracle has a runner and its first fixture (2026-10-23)

- **`scripts/illustrator/run-probe.ps1`** drives the installed Illustrator through its own COM
  automation, records `app.name`/`app.version` with every result, and enforces a 180 s timeout with one
  kill-and-retry. It reads only the probe script and writes one JSON fixture; it never reads Adobe binaries.
- **First probe, point text (6.1):** 12/18/24 pt recorded on **Illustrator 27.3.1** in Myriad Pro. Leading is
  exactly **1.2 x size**, width grows with size, position is the anchor. The fixture is committed at
  `tests/fixtures/illustrator/point-text.json` and `tests/illustratorFixtures.test.ts` reads it, so the unit
  suite needs no Illustrator. Points are kept as points and converted at 4/3 px in the test, never implicitly.
- **Two engine facts recorded:** ExtendScript has no JSON object (probes return delimited strings), and
  PowerShell 5.1's `Set-Content -Encoding utf8` writes a BOM that breaks JSON.parse - the runner now writes
  BOM-less UTF-8.
- **Still open:** the Adobe EULA automation/competitive-use read, and the remaining eight probes in the
  Phase 6 checklist (area text, text on a path, threading, styles, tabs/justify, vertical type, missing fonts,
  text-to-outline).

## Phase 6 evidence checklist (2026-10-23)

- **`docs/PHASE6_REA_CHECKLIST.md`** sorts every Phase 6 capability into artifact evidence, oracle needed, or
  documented-only before any probe exists. Nine items need behaviour (point/area text metrics, text on a path,
  threading, style precedence, tabs/justify, vertical progression, missing-font substitution, text-to-outline),
  one is editing interaction (documented + observed, explicitly no fixture), and one is the artifact contract.
- **Probe discipline is stated up front:** pin Illustrator's version in every fixture, convert points to CSS pixels
  explicitly, one probe per question, timeouts with kill-and-retry, committed JSON fixtures that the unit suite
  reads without Illustrator, and stated tolerances (0.5 pt bounds, 0.1 pt anchors, 1% of font size for text).
- **Legal flag kept visible:** the oracle is black-box observation; the Adobe EULA's automation/competitive-use terms
  still need a read before the oracle becomes a permanent fixture source.

## The artifact check became a script (2026-10-23)

- **`npm run verify:artifact`** reads the ASAR with no new dependency, asserts the ASAR's version equals
  `package.json` (failing loudly on stale staging), hashes the whole ASAR and the renderer bundle, and checks a
  per-phase contract of command/tool ids plus symbols that must be **absent before** a fix version. Receipts go to
  `docs/evidence/artifact-<version>.json`.
- **First receipts:** `artifact-0.5.1.json` passes on a freshly staged build (33 checks). The installed 0.5.0 fails
  the version check and correctly reports `hitTestAll` as absent-before-0.5.1 - the two cases the script exists for.
- **Scope stated:** the ASAR hash pins the app payload, not the NSIS container; and the default path prefers the
  fresh staging over an installed copy, which may deliberately lag.

## First REA pass: artifact verification, and the Illustrator boundary (2026-10-23)

- **REA cannot observe Illustrator on this host.** Its native UI and native-code providers are macOS-only
  (`Native macOS utilities require macOS`, checked 6.4.0 and 6.5.0), and no Ghidra/IDA/Hopper is installed for
  static work. Illustrator is therefore a **behaviour oracle through its own scripting and observation**, not an
  REA target; Adobe binaries are not decompiled. The full record is in `docs/REA.md`.
- **REA did catch a real verification gap.** A first artifact scan found none of the Phase 5 symbols because
  `release/win-unpacked` was stale at **0.4.0**. Reading the installed app instead showed **0.5.0**, with every
  Phase 5 command id present but **without `hitTestAll`** - i.e. without the 0.5.1 Shape Builder fix, exactly as
  the version implies.
- **The reusable pass is recorded:** read the version from the asar, extract the renderer bundle, hash it, assert
  the phase's required ids, then use the packaged smoke for behaviour. Artifact identity now has a receipt instead
  of an assumption.

## Phase 5 tool fixes and UI pass (owner report, 2026-10-23)

- **Shape Builder now sees overlaps.** The tool asked the host for the *topmost* hit at each sample, so a drag
  that crossed two shapes from one side collected only one and then replaced it with an identical path - which
  reads as nothing happening. The host gained «hitTestAll», and the tool collects **every** fill-bearing shape
  under each sample. A click on an overlap now merges just the clicked face and leaves the untouched faces as
  their own paths (three paths from two rectangles), because the region test also accepts a point *inside* the
  face rather than only near its vertices.
- **Live Paint paints with the current fill.** It used the creation default, which on a fresh document is the same
  rose as the shapes themselves, so painting looked dead. The bucket now takes a single selected object's fill
  (falling back to the creation default), and on a lone shape it **recolours that shape** instead of stacking an
  identical path on top.
- **The Phase 5 icons were clipped.** Pen, Shape Builder, Live Paint, and Width were drawn on a 24-unit grid while
  the icon component's viewBox is 16, so strokes ran off the edge and Width read as a bare vertical line. All four
  are redrawn inside 16 units with simpler forms, and the palette now follows Illustrator's order with Hand at the
  foot. The active slot's shadow lost its leftover purple for the rose accent.
- **Status bar and options bar caught up:** Pen, Shape Builder, Live Paint, and Width print their names instead of
  camelCase ids, and each has an options-bar hint describing its gesture and its limits.
- **Evidence**: 356 unit tests (including a click collecting both shapes under one point) and **162 packaged
  steps**; new packaged steps click an overlap and assert three faces, and repaint a lone rose rectangle with a
  contrasting bucket fill.

## The Width tool, and Phase 5 closed (issue #141)

- **Shift+W is the Width tool.** Press on a stroked path, drag away from the nearest anchor to widen it, toward it
  to narrow; the multiplier clamps to 0.05-4, the host opens a transaction on press, and the whole drag is **one undo
  entry**. The tool edits the **nearest anchor** rather than a free point on the curve - that is the declared limit.
- **Seventeen tools** now sit in the palette, the Width tool included, with its own icon, cursor, shortcut, and
  options entry. The palette, shortcut, and state-machine tests all moved with it.
- **Evidence**: 355 unit tests (the drag widens the nearest anchor to the cap, cancel aborts, the palette and
  shortcut expectations) and **160 packaged steps**; the new step clicks the Width slot, drags away from an anchor on
  a stroked path in the packaged app, asserts the profile widened while the other anchors stayed at 1, and undoes.
- With width profiles and their tool in place, **Phase 5 is complete in scope** and closes with **0.5.0**; the
  declared limits (per-anchor profiles, flattened profile curves, no profiled alignment/dashes) remain in the
  catalog.


## Width profiles, first version (issue #141)

- **A stroke can vary along its path.** `Stroke.widthProfile` is one multiplier per path anchor; the renderer builds
  an outline from the flattened anchors and the interpolated widths and fills it with the stroke colour, so a taper
  is geometry rather than a brush. Closed paths become an even-odd outer/inner ring.
- **Object ▸ Path ▸ Width Profile** offers **Uniform, Taper Start, Taper End, and Bulge**; each is one
  `setWidthProfile` command with an exact inverse, and the menu greys out unless a single stroked path is selected.
- **Hit testing follows the band**: the hit test interpolates the width along each segment, so a tapered stroke is
  thin to click where it is thin. Unit tests pin both ends.
- **Format v7**: the field is optional, so v1-v6 files open unchanged and an older build refuses v7 rather than
  drawing a uniform stroke.
- **Evidence**: 353 unit tests (trapezoid area 1500 for a 1→2 taper, command values/inverse/refusal, thin and wide
  hit bands) and **159 packaged steps**; the new step applies Bulge to a three-anchor path in the packaged app,
  asserts one multiplier per anchor with the middle at 1, and undoes.
- **Declared limits:** **there is no Width tool** yet - profiles come from presets, not from dragging widths on the
  canvas; curves are flattened for the outline, and stroke alignment (inside/outside) and dashes are not applied
  to a profiled stroke. Those are the remaining #141 items.

## Live shape reshaping (issue #142, final verb)

- **A single parametric shape reshapes instead of scaling.** Dragging a selection handle on one rectangle,
  ellipse, polygon, star, arc, or line now changes its **width and height** (and position) through a new
  «resizeNode» command: the transform's scale stays 1, so stroke weight, dashes, and corner radius are not
  stretched, and the shape is still a live rectangle rather than a scaled one.
- **Rotated or pre-scaled nodes keep the old transform scale.** The frame maths for rotation lives in the scale
  path, and mixing the two would have made a rotated shape jump; that boundary is deliberate and recorded.
- **One undo entry per drag**, because the gesture already runs in a transaction; the command's inverse restores
  width, height, and position exactly.
- **Evidence**: 350 unit tests (the command's values and inverse, refusal of groups and non-positive sizes, the
  tool picking reshape for a live rectangle and falling back to scale for a rotated one) and **158 packaged steps**
  with the existing scale and rotation evidence still green.

**Declared limits:** reshape applies to unrotated, unscaled parametric shapes; corner-radius live widgets remain the
Properties/options field rather than a canvas handle; a compound path's own stroke still outlines only its first
contour. With that, **Phase 5.6 is complete in scope** and #142 closes.



## The stress report is gone (owner request, 2026-10-21)

- **The 1,000-shape stress report no longer runs at the end of the packaged suite.** «runEditorStress» and its call
  in the smoke harness were removed, so the run now logs **six reports (158 steps)** instead of seven: smoke, file,
  text, UI, path, and memory.
- **Memory coverage is unchanged:** the memory report still builds a 1,000-shape document with images, saves,
  reopens and closes it, and checks the 1,200 MiB budget - what was removed is the separate zoom/interaction stress
  pass that ran after it.
- The harness comment now says the stress case was removed on request rather than leaving a dangling flag meaning
  nothing.



## The Offset Path dialog (issue #142)

- **Offset Path now asks for its distance**, the way Illustrator does: a small modal with a number field, an
  Offset button, and Cancel/Escape. The command already took the distance, so the dialog is the only new surface;
  the smoke step drives it end to end - set 20, click Offset, and the copy comes out 140 wide from a 100 square.
- **The dialog's field keeps a draft** so a half-typed number is not clamped mid-keystroke, and Apply runs the
  existing one-undo copy. `applyOffsetPath` is the seam between the dialog and the command.
- **Evidence**: 346 unit tests unchanged and **166 packaged steps**; the offset step now asserts the dialog opens,
  sets a distance through the field, applies, and checks both the copy's size and that the original survived.

With that, **#142 is down to live shape reshaping** (and outlining a compound's own stroke, which the ring code
still reads one contour for).



## Offset Path (issue #142)

- **Object ▸ Path ▸ Offset Path** copies each selected shape's outline at a **fixed 10-unit** distance, leaving the
  original in place and selecting the copies. It goes through the batch command path, so the copies are one undo
  entry.
- **Direction is normalised:** a positive distance grows a closed contour whatever its winding. The first attempt
  offset inward for a clockwise square, which the area test caught (6400 instead of 14400); «offsetRing» now reads
  the contour's signed area and flips the sign itself.
- **Evidence**: 346 unit tests (a line offsets perpendicular by 10; a 100-square offsets to 14400 outward and 6400
  inward) and **166 packaged steps**; the new step offsets a 100×100 rectangle in the packaged app, asserts the copy
  is 120 wide and the original survives, then undoes.
- **Declared limit:** the distance is fixed rather than prompted - Illustrator opens an Offset Path dialog. A
  numeric dialog is the next step here, and the command already takes the distance as a parameter, so only the
  prompt is missing.

Still open on #142: the Offset Path dialog, live shape reshaping, and outlining a compound's own stroke.



## Outline Stroke for closed shapes, as compound rings (issue #142)

- The stroke of a closed shape is a **ring**, so outlining it produces a **compound path**: an outer
  contour and an inner one, drawn with the even-odd rule. «geom/offset.strokeRing» builds both by offsetting the
  closed contour to each side, and it swaps them if the contour's winding made the signs come out backwards -
  the area test caught exactly that.
- **Hit testing follows the hole:** clicking the interior of a 10-wide outlined rectangle misses, clicking the
  band hits. The packaged run proves both, in the app.
- **Evidence**: 344 unit tests (a 100×100 square with a 10-unit stroke gives a ring of area 4000, outer larger
  than inner, degenerate contours refused) and **165 packaged steps**; the two new steps outline a closed
  rectangle in the packaged app, assert the compound ring, and check the hole is not clickable while the band is.

**Still open on #142:** offset path, live shape reshaping, and Outline Stroke on a compound's stroke (the ring
code reads one contour, which a compound would need to extend).



## Compound-aware booleans (issue #142 depth)

- **Compound paths are real operands now.** The curved boolean builder adds every contour of a compound path, and
  it carries the node's fill rule into Skia (an even-odd path for holes). The result is grouped again: contours that
  sit inside a larger one become its holes, so a boolean on a ring comes back as a ring, not as two filled paths.
- **Nesting probes centroids, not first vertices.** A hole's first vertex lies on its own boundary, and a ray cast
  from a boundary point is ambiguous; the centroid is unambiguously inside. That change is why the packaged
  intersect stopped producing a single contour.
- **Evidence**: 342 unit tests (a compound path survives an intersect with its hole, areas within 1% and 2%; the
  nesting helper puts a hole in its container and keeps disjoint contours apart) and **163 packaged steps**; the
  new step intersects a compound made in the app with a cover rectangle and asserts the result is still a compound,
  then releases it back to two paths.

Remaining on #142: **offset path**, **live shape reshaping**, and Outline Stroke for closed shapes (which now has
the compound output it needs but still refuses them).



## Compound paths, and format v6 (issue #142)

- **A path can hold several closed contours.** «PathNode.subpaths» is an optional list; the renderer builds every
  contour into one Skia path, so with the even-odd rule the inner contours are holes. Hit testing counts parity for
  evenodd and any covering contour for nonzero, so a click inside a hole misses and a click on the ring hits.
- **Make / Release Compound Path** on Illustrator's chords (Ctrl+8, Ctrl+Alt+8): Make turns the selected leaves
  into one path (their outlines become contours, so a curve's flattening applies), Release gives each contour its
  own path. Both are one undoable batch, and the menu items grey out when the selection cannot use them.
- **Format v6**: «subpaths» is optional, so v1-v5 files open unchanged; the version list is now 1-6 in both the
  document validator and the serializer.
- **Evidence**: 340 unit tests (a compound validates, format is 6, a click in the hole misses while the ring hits,
  an invalid contour is refused, contours survive a clone) and **162 packaged steps**; the new steps make a
  compound from two nested rectangles in the packaged app, assert one path with two contours, check the hole is not
  clickable, release back to two paths, and undo.

**Declared limits:** compound contours are flattened when made from non-path shapes (their outlines are polygons),
and booleans, Live Paint, and Outline Stroke still look only at the first contour; making those contour-aware is the
next depth item. Offset path and live shape reshaping remain open on #142.



## Outline Stroke (issue #142, second verb)

- **Object ▸ Path ▸ Outline Stroke** turns an open shape's stroke into a filled path: the polyline is offset to
  both sides with mitered corners and flat caps, the outline is closed, and the shape is replaced in one undoable
  batch. The outline keeps the stroke's colour as its fill.
- **Availability does not lie:** the action is enabled only when the selection contains an open shape with a
  positive stroke width, so the menu greys out where it would do nothing.
- **Declared limits:** **open paths only.** A closed path's stroke is a ring, which needs a hole; compound paths
  are not built yet, so outlining a closed shape is refused rather than filling the wrong region. Round and square
  caps are not modelled (flat caps), and curves are flattened by the caller before offsetting.
- **Evidence**: 336 unit tests (a straight line becomes a 1000-area rectangle, an L-shaped stroke covers both legs,
  duplicate points collapse, zero width returns nothing) and **159 packaged steps**; the new step inserts an open
  stroked path, outlines it in the packaged app, asserts the filled outline exists with the stroke's colour and the
  original is gone, and undoes.

Still open on #142: compound paths, offset path, live shape reshaping.



## Live Paint Bucket (issue #140, finished in scope)

- **The fifteenth tool** on Illustrator's **K**: clicking inside an arrangement fills exactly the region under
  the pointer with the current creation fill, as its own editable path on top, while the shapes underneath stay
  untouched. The regions come from the Divide engine, so the bucket paints the same faces the panel's Divide
  produces.
- **Declared limits:** only the bucket ships - painting **edges** and a live-paint *group* are not built, and each
  painted region becomes a separate path rather than a member of one live-paint group. Faces are polygonal because
  Divide is. These are recorded in the catalog rather than implied away.
- **Evidence**: 333 unit tests (the tool hands the scene point to the host; the touch/region helpers) and
  **158 packaged steps**; the new step draws two overlapping rectangles, presses **K**, clicks the overlap, and
  asserts exactly one painted path exists while both originals survive - then undoes.

With that, every capability named in Phase 5.4 exists in some form: the four boolean modes (curve-preserving),
Divide, the Pathfinder panel, region-based Shape Builder, and the Live Paint bucket. What remains is depth, not
existence, and it is listed in the catalog.



## Region-based Shape Builder (issue #140, sixth part)

- **The drag now selects regions, not whole shapes.** The crossed objects are divided into their faces by the same
  engine as **Divide**, the faces the drag path comes within six screen pixels of are collected, and:
  - without Alt they are **united into one path**, with every untouched face left as its own path;
  - with Alt the touched faces are **removed**, and the rest survives.
- The tool records the drag path (scene points, de-duplicated) and converts the tolerance from screen pixels
  through the zoom, so the gesture means the same thing at any magnification.
- **Evidence**: 332 unit tests (a face is touched within tolerance and not outside it; centroid; single-shape
  regions are allowed and cancel leaves nothing) and **157 packaged steps**; the packaged Shape Builder step now
  runs through the region pipeline - divide, touch, union - and still replaces two rectangles with one path.
- **Honest gap:** the "untouched faces survive as separate paths" branch has unit coverage for the touch test but
  **no packaged step**; the attempt to drive it in the app landed outside the shapes because the panel had changed
  the canvas layout, and rather than keep a flaky step the packaged evidence was kept to the branch that is
  reliable. Recorded here and in the catalog.

Still open on #140: Live Paint. Region segmentation is drag-path based (a swept area), not Illustrator's exact
per-region click model, and its faces are polygonal because they come from Divide.



## Simplify (issue #142 area, first path cleanup verb)

- **Object ▸ Path ▸ Simplify** replaces a path's anchors with a Ramer-Douglas-Peucker simplification of its
  flattened outline, at a one-unit tolerance. Corners that carry real shape survive; sampled points that lie on a
  line between their neighbours do not. One command, one undo entry, and the previous anchors come back exactly.
- **Honest note:** simplify runs on the *open* polyline, because RDP has no closing segment. A coarsely drawn
  polygon (a 12-gon) keeps all its corners - correctly, they are not redundant - while a densely sampled curve
  loses its sampled points, which is the case the verb exists for.
- **Evidence**: 331 unit tests (collinear points collapse, a real corner survives, the command reduces a 72-point
  circle and its inverse restores the count) and **157 packaged steps**; the new step inserts a 60-point circle,
  simplifies it in the packaged app, asserts the anchor count fell, and undoes.

Still open from Phase 5: Live Paint and Shape Builder region segmentation (#140), width profiles (#141), and
compound paths, offset, outline stroke, live shapes (#142).



## Curve-preserving booleans (issue #140, fifth part)

- **Unite, Intersect, Subtract, and Exclude keep their curves.** The renderer now builds each selected shape as a
  scene-space Skia path with real cubics (paths from their anchors and handles, ellipses as four cubics, rounded
  rectangles as arcs, polygons and stars as lines), combines them with path ops, and reads the result back through
  «toCmds» as anchors with handles. «booleanShapesCurved» is the same seam Pathfinder already used, so the action
  did not grow a second code path.
- **Divide stays flattened on purpose**: it needs a finite set of polygons to trim, and its faces are a
  topological split rather than an outline. That is stated in its own note.
- **Evidence**: 328 unit tests — two circles of radius 50 overlapping by half intersect to 3070.9 against an
  analytic 3070.9 (within 1%), the union matches the analytic 12637, and the result contains nonzero handles,
  proving the curves survived — and **156 packaged steps**; the new step unites two ellipses in the packaged app
  and asserts the result path carries smooth handles.

Still open on #140: Live Paint and Shape Builder region segmentation.



## Divide (issue #140, fourth part)

- **Divide** splits the selected shapes into non-overlapping faces: each new shape is intersected with every
  face already produced, the covered part of that face is trimmed away, and what remains of the new shape is
  added. Slivers below a hundredth of a square unit are dropped so an axis-aligned curve does not become a layer.
- Reachable from **Object ▸ Pathfinder** and as a fifth button in the **Pathfinder panel**.
- **Evidence**: 327 unit tests — two half-overlapping squares divide into faces of 2500, 7500, and 7500, whose sum
  is the union's 17500 exactly — and **155 packaged steps**; the new step selects the two rectangles in the
  packaged app, clicks Divide, gets three paths, and undoes back to two. The first divide run returned
  2500/7500/10000, which is how the overwrite bug in the face list was caught.
- **Declaration:** results are flattened like the other modes (rounded corners at eight steps, ellipses at 64
  points, curves at 0.25 units), and Divide is pairwise over the selection rather than a Live Paint model.

Still open on #140: Live Paint, Shape Builder region segmentation, and curve-preserving results.



## Shape Builder (issue #140, third part)

- **A fourteenth tool** on Illustrator's **Shift+M**: drag across objects and they are combined with the tool
  itself (Alt subtracts the crossed objects from the rest). The drag samples the hit test every four screen
  pixels, so a thin shape cannot slip between samples, and the marquee shows what the gesture is covering.
- **Same boolean core as Pathfinder**: the gathered ids go through «pathfinderOn», so the result is one path per
  subject, one undo entry, and the same declared flattening limits.
- **Declared limit:** this is a drag-based Shape Builder, not Illustrator's region segmentation - it merges what
  you drag across rather than detecting separately clickable regions. Recorded in the catalog.
- **Evidence**: 326 unit tests (a drag across two objects unites, Alt subtracts, one object does nothing, a
  repeated shape is collected once, cancel clears) and **154 packaged steps**; the new step selects the tool
  from the palette, drags across two rectangles, and asserts one path replaced both.

Still open on #140: Divide/Live Paint, region segmentation, and curve-preserving results.



## The Pathfinder panel (issue #140, second part)

- **A real panel**, docked with Align and Transform and reachable from the Window menu: Unite, Intersect,
  Subtract, and Exclude as buttons with their rules as tooltips. The buttons are disabled below two selected
  objects, because the commands refuse that case too.
- **Evidence**: 322 unit tests unchanged, and **153 packaged steps**; the pathfinder step now opens the panel,
  asserts its Unite button is enabled, clicks it, and then checks the single 150×150 path and the undo back to
  two rectangles. The first run of that step failed with "panel missing", which is how the missing «case
  'pathfinder'» in the dock switch was caught - the panel registered but the body did not render.

Still open on #140: Shape Builder, Divide, and curve-preserving boolean results.



## Pathfinder: unite, intersect, subtract, exclude (issue #140, first part)

- **Skia's own path ops do the clipping** («src/render/boolean.ts»), so a union cannot disagree with what the
  renderer draws. Inputs are the selected shapes' outlines flattened to polygons at the document tolerance
  (rectangles keep their rounded corners sampled at eight steps, ellipses at 64 points, curve paths at 0.25
  units); the result is read back with «toCmds» as scene-space polygons. **Results are polygonal**, and that
  limitation is stated rather than hidden — curves are sampled, not preserved.
- **Exclude is built from two differences and a union** because CanvasKit's XOR returned the full areas in a
  probe; the area tests caught it (20000 instead of 15000) before it shipped.
- **One command path**: the action computes polygons in the renderer, then dispatches one «batch» of
  insertNodes plus removeNodes, so a Pathfinder result is one undo entry and the originals come back exactly.
- **Object ▸ Pathfinder** exposes Unite, Intersect, Subtract, and Exclude.
- **Evidence**: 322 unit tests — a Node CanvasKit test asserts the area of every mode on two squares overlapping
  by half (17500 / 2500 / 7500 / 15000), disjoint subpaths, single-input passthrough, plus the polygon primitives
  (shoelace area, winding, curved-path area within 1%) — and **152 packaged steps**; the new step unites two
  rectangles into one 150×150 path and undoes back to both originals.

Still open on #140: the **Pathfinder panel** (the menu is the only UI entry), Shape Builder, and preserving
curves instead of flattening them.



## Multi-anchor selection and Average close Phase 5.3 (issue #139, 2026-10-20)

- **Shift-click picks more than one anchor.** «workspaceStore.anchorSelection» holds the set, the overlay fills
  every picked anchor, and clearing happens whenever the tool, node, or selection stops being one path.
- **Arrow nudging moves the whole picked set**, one «setPathAnchors» command per press.
- **Average** («averagePathAnchors») moves the picked anchors to their mean point in one undoable command,
  refuses fewer than two, and leaves the rest of the curve alone. It is reachable from **Object ▸ Path**.
- **Add / Delete / Convert now act on the set**: delete removes every picked anchor the path can lose, convert
  changes all of them, in one undo entry each.
- **Evidence**: 315 unit tests (multi-anchor nudge, the average command's mean and inverse, refusal of a single
  anchor) and 150 packaged steps.

Phase 5.3 is complete: paths can be drawn, reshaped, joined, and their anchors selected, nudged, added,
deleted, converted, and averaged.



## Join, and the Object Path menu (issue #139, third part)

- **Join Paths** («joinPaths»): two selected top-level open paths merge at their nearest endpoints, the second
  path's anchors converted into the first's local box (rotation and scale included), the joining endpoints
  becoming one anchor. One undo entry restores both paths and the first path's anchors exactly.
- **Object ▸ Path** now exposes Add Anchor Point, Delete Anchor Point, Convert to Smooth, Convert to Corner, and
  Join Paths (Ctrl+J), all acting on the anchor the white arrow picked. This closes the "dead verbs" gap: the
  commands are reachable from the menu, the display, and the keyboard, not only from tests.
- **Evidence**: 314 unit tests (join merges and inverts; join refuses closed paths; the add/remove/convert
  inverses from the previous part) and 150 packaged steps, all green.

Still open on #139: **average** (it needs multi-anchor selection, which the editor does not have yet) and a
packaged step that drives the new menu entries.



## Anchor selection and arrow nudging (issue #139, second part)

- **An anchor can be picked.** Direct Selection records the anchor it grabs in «workspaceStore.activeAnchor»;
  the overlay draws that anchor filled in the brand rose, and the state is cleared when the tool, node, or
  selection stops being one path.
- **Arrow keys nudge the picked anchor**, not the object: one «setPathAnchors» command per press (1 unit, 10 with
  Shift), so undo is one entry. With no active anchor the arrows keep nudging the selection as before.
- **Evidence**: 312 unit tests (a pure «nudgedAnchor» test that handles stay relative) and **150 packaged steps**;
  the new step presses ArrowRight after dragging an anchor and asserts the anchor, not the object, moved.

Still open on #139: join, average, and the menu/shortcut entry for add/delete/convert.



## Phase 5.3, first part: anchor editing (issue #139, 2026-10-20)

A selected path can now be reshaped by its own points.

- **Anchor overlay** («AnchorOverlay.tsx»): squares for corner anchors, circles for smooth ones, a line
  with a square at each end for the handles, drawn only for a single selected path. Positions come from
  «doc/pathEdit.ts», the same local→scene maths the hit test uses.
- **Direct Selection edits before it selects**: a press within six screen pixels of a handle drags that
  handle (mirroring the other unless Alt is held), within six of an anchor moves the anchor, and anywhere
  else keeps the old behaviour. The whole drag is one «setPathAnchors» transaction and one undo entry.
- **Anchor commands**: «addPathAnchor» (splits a segment at t with De Casteljau, so the curve does not
  change shape), «removePathAnchor», and «convertPathAnchor» (corner clears handles; smooth derives mirrored
  handles from the neighbouring anchors). All three return a «setPathAnchors» inverse that restores the
  previous anchors exactly.
- **Evidence**: 8 new tests (scene↔local under rotation and scale, anchor and handle picking with tolerance,
  mirrored and Alt-broken handles, the three commands with their inverses, locked refusal) — **311/311** in
  the suite — and three packaged steps: selecting a path shows its anchors, dragging one reshapes it, and undo
  restores it. The packaged run is **149 steps**.

**Still open on #139:** join and average, the menu and shortcut entries for add/delete/convert, and arrow-key
nudging of a selected anchor. The issue stays open rather than claiming the slice finished.



## Phase 5.2: the Pen tool (issue #138, 2026-10-20)

A path can now be drawn by pointer, not only created by code.

- **«src/tools/pen.ts»**: a click places a corner anchor, a press-and-drag places a smooth one whose
  handles mirror the drag, clicking the first anchor (within eight scene units) closes the path, Enter
  finishes it open, and Escape abandons the draft. Nothing is written to the document until the path is
  finished, so a whole curve is **one undo entry** and an abandoned draft leaves no trace.
- **The preview** («PathPreview.tsx») draws the anchors, the smooth anchors' handles, and a rubber band
  from the last anchor to the pointer, using the same cubic segments the renderer records.
- **The palette and the bar**: the Pen keeps Illustrator's **P** key and its own slot, and the tool options
  bar explains the gesture instead of falling through to another tool's model.
- **The tool contract** gained «setPenDraft»/«commitPenPath» on the host and an optional «finish» on a tool,
  so Escape and Enter reach the state machine through the canvas rather than a store.
- **Evidence**: 8 new unit tests (click, drag handles, close, the close radius, Enter, Enter with one anchor,
  Escape, rubber band) — **303/303** in the suite — and two packaged steps: the Pen draws a three-anchor curve
  and finishes it with Enter, and Escape leaves the document untouched. The packaged run is **146 steps**.

Verified visually with the driven packaged app: the curve renders, is selected after committing, and
Properties reads «Kind path» with its frame and anchors.



## Phase 5.1: the Bézier path node and format v5 (issue #137, 2026-10-20)

The document can now hold a curve, and the file format says so.

- **«PathNode»**: anchors with in/out handles **relative to their point** (so moving an anchor moves its
  handles), open or closed, and a «nonzero»/«evenodd» fill rule. Anchors live in the node's local box; width and
  height come from the flattened curve, so the frame includes the handles' reach.
- **«src/geom/path.ts»**: cubic evaluation, an adaptive De Casteljau flattener with an explicit tolerance
  (0.25 units), path bounds, and point-to-polyline distance. Pure L0, used by hit testing and by the tests.
- **Format version 5**, with 1-4 still opening. No migration: an old file simply has no path nodes.
- **«setPathAnchors»** edits anchors, closure, and fill rule in one validated command with an exact inverse; a
  locked path is refused with «locked», a malformed anchor with «non-finite».
- **Hit testing**: a closed path is hit by its fill, any path by its stroke within half its width plus the
  three-pixel slack the other shapes use.
- **Renderer**: a path becomes a Skia «Path» with real «cubicTo» segments and the node's fill type.
- **Evidence**: 15 new tests (flattening within tolerance, bounds including curve reach, fill and stroke hits,
  normalisation, validation, the command's inverse, and a save/reopen round trip) — **295/295** in the suite —
  plus a new packaged step: the file report saves a curve, reopens it, and asserts its three anchors and its
  evenodd rule. The packaged run is now **144 steps** across seven reports, all green.

No UI yet: the Pen tool is 5.2 and anchor editing is 5.3, so the path exists in the model, the file, the
renderer, and hit testing before anything draws one by pointer.



## 0.4.1 ships the fixes (2026-10-20)

The 0.4.0 installer was built before #156 and #143 landed, so it still had the invisible-gradient bug. A patch
release, **0.4.1**, is the honest fix: same phase, new immutable tag, its own installer built from the commit
that contains the repairs. «docs/RELEASES.md» now opens with what the patch changed, and the README and site
name 0.4.1.



## The kit's leftover class constants are gone (issue #143, 2026-10-20)

Four files carried class constants that the component-kit conversion left declared but unused:
`SEGMENT_CLASS` and `ACTION_CLASS` in the tool options bar, `TITLE_CLASS`, `ITEM_CLASS`, and
`PANEL_CLASS` in the menu bar, `PANEL_CLASS` and `ITEM_CLASS` in the context menu, and `toggleClass`
in a layer row. They were dead code, not behaviour - but styling that lives in a panel instead of the
component is what the UI rule exists to stop, and an unread constant is what gets copied next time.
All are deleted, along with an unused `isLightColor` import in the colour panel. Typecheck, **280/280**
tests, and the build are clean; no behaviour changed.



## A gradient no longer hides the shape (issue #156, 2026-10-20)

Reproduced with a driven packaged app (draw a rectangle, open Properties, switch Linear gradient on): the
rectangle became an empty outline. Two independent defects were behind it.

1. **The bucket signature ignored gradients.** «signatureOf» in the renderer listed geometry and the solid fill
   but not «gradient», «blendMode», «cornerRadius», the point-based kind parameters, or the text metrics after a
   kind change. Switching a fill to a gradient therefore never re-recorded the picture, so the canvas kept drawing
   the stale one.
2. **Shader colours were passed with an out-of-range alpha.** CanvasKit's «Color(r, g, b, a)» returns RGB divided
   by 255 but leaves **alpha at 0-255**, while «MakeLinearGradient»/«MakeRadialGradient» want all four channels in
   0-1. Every stop therefore painted clamped - white on a white page - which reads as an invisible shape. Node
   probes confirmed it: the same shader painted a solid white rectangle instead of a gradient.

**The fix:** «src/render/shaders.ts» builds normalised «Float32Array» colours, and both gradient paint paths use
it; the signature moved to the pure «src/render/signature.ts» and now covers every pixel-affecting field. A
regression test renders nothing but asserts the contract: shader channels are in 0-1, and a gradient, blend mode,
corner radius, opacity, or text change alters the signature.

**Verified:** the driven packaged run now shows the blue-to-black gradient (before: empty outline); **280/280
tests**, layer check, build, and **143 packaged steps** across seven reports. The packaged run also exposed a
strict-float flake in the ellipse Shift assertion («width === height» differing by ~1e-13); it now uses a
sub-pixel tolerance.



## The release page is a download menu (2026-10-18)

- **Releases are normal releases, not GitHub pre-releases.** A pre-release is hidden from the repository sidebar,
  which is where someone looks for a download; "alpha" now lives in the title and the notes instead.
- **The notes are download-first.** A download badge that links straight at the installer asset, a paragraph on
  what the phase changed, then the install steps, the known limits, and the evidence inside collapsed details
  blocks - extra information underneath the download rather than a wall of text above it.
- **One asset: the installer.** The workflow uploads only «Vectr-<version>-Setup.exe»; GitHub's own source archives
  are generated by the platform and cannot be removed, and no blockmap or unpacked build is attached.
- **«v0.4.0» is republished in that form** - normal, latest, titled «Vectr: v0.4.0» - from the same immutable tag.



## Versioned pre-releases replace the moving tag (2026-10-18)

The rolling «alpha» tag was the wrong shape, and the owner was right to question it. A GitHub release is always
backed by a tag; the problem was that ours **moved**, which broke the promises a download makes.

- **One version per phase, «v0.<phase>.0».** The tag is created on the commit its installer was built from and is
  **never moved**. Re-running the workflow for an existing version edits notes or re-attaches a missing installer;
  it never recreates the tag.
- **Old installers stay downloadable.** A version exists to be reproducible; pruning a phase's build defeats it.
- **The workflow decides with facts**: a new version builds, an existing version without an installer builds, a
  manual «rebuild» builds, otherwise it only refreshes notes. It is triggered by changes to «docs/RELEASES.md»,
  «package.json», or the workflow itself.
- **The number agrees in three places**: «package.json» «0.4.0», the tag «v0.4.0», and the installer
  «Vectr-0.4.0-Setup.exe»; the README, the site, and the release title say the same number.
- **Migrated:** the «alpha» release and tag are deleted, and «v0.4.0» is created from the same commit with the
  same installer.



## A Windows installer, published with the release (2026-10-18)

- **`npm run package:win` builds `Vectr-0.4.0-Setup.exe`** (NSIS, x64, per-user, ~96 MB, unsigned) through
  electron-builder. The build config now carries the installer target and its options instead of the benchmark's
  `dir` target alone.
- **The alpha workflow builds and attaches it.** It runs on `windows-latest`, and it rebuilds the installer only
  when a merge changes `docs/RELEASES.md` - the phase-close signal - or when dispatched by hand. The release is
  now **edited** rather than deleted and recreated, so its assets survive a notes refresh, and exactly one
  `Setup.exe` is kept: older ones are pruned before the new one is uploaded.
- **The version scheme is `0.<phase>.0`**: `0.4.0` at the close of Phase 4, bumped with the notes at each phase.
- **The rule is in `AGENTS.md`**: at phase close, bump the version, update the notes (which rebuilds the
  installer), regenerate the screenshot with `npx electron . --screenshot=site/screenshot.png`, and update the
  site's feature list. The installer, the notes, the site, and `docs/PROGRESS.md` must agree before a phase closes.



## The rose palette, a fixed site, and a screenshot harness (2026-10-18)

- **The brand palette is applied and documented.** Charcoal `#1B1B1F` for the chrome, `#242428` for panels, rose-vale
  `#A94A4A` for buttons and selection, rose-light `#E07C7B` for links and focus, rose-deep `#8B3A3A` for hover and
  pressed states, off-white `#F3EEE8` for text. The six roles live in `src/styles.css` as `@theme` tokens, with
  `--color-accent-deep` and `--color-accent-light` added, and the canvas pasteboard now clears to the same charcoal.
  The rule is in `AGENTS.md`: a component uses token classes, never a hex.
- **The website is repaired.** `site/index.html` carried conflict markers from a stashed change; the owner's side is
  kept - their new layout, the brand SVG logo, the hero, the feature sections, the code sample, and the fonts - and
  the stale upstream head is dropped. The page structure is balanced again (one html, head, and body, each closed).
- **The site screenshot is current.** A development harness flag, `--screenshot=path`, renders the editor in a fresh
  profile and captures the window, so the image can be regenerated whenever the interface changes. The site image
  was stale and showed the old purple accent; it now shows the rose palette.
- **Two files had the wrong format.** `vectr.png` (root and site) were JPEG bytes with a `.png` extension, which
  some viewers refuse; both are true PNGs now.
- **A brand-value module** (`src/app/ui/brand.ts`) carries the six colours for the canvas overlays that cannot read
  CSS variables; the shape preview's stroke uses the rose-light token now instead of a stray violet.



## A contribution guide (2026-10-18)

`CONTRIBUTING.md` now exists at the root, where GitHub surfaces it when someone opens an issue or a pull request.
It covers the ways to contribute, the setup and the scripts (including the `ELECTRON_RUN_AS_NODE` caveat), the
branch and commit rules, the layer and component-kit rules in plain language, the six questions a pull request
owes, what counts as evidence (real hit testing, not events fired at the canvas), the documentation and release
gates, how to report a good bug, the style expectations, and the provenance rules - MIT for contributions, no
Adobe assets or source, no VectorCraft source or branding.

The README's Contributing section now points at the guide first and at `AGENTS.md` as the binding rulebook, and
the documentation index lists it.



## Public repository, live site, and a rolling alpha release (2026-10-18)

- **The repository is public.** GitHub Pages refused the private repository's plan; making it public was the
  owner's decision and it unblocked both the site and the release workflow.
- **The site is live at <https://lleoparden.github.io/vectr/>** - Pages is enabled with the workflow source and
  the first deployment returned HTTP 200.
- **A rolling alpha pre-release** now exists at the `alpha` tag, republished automatically on every merge to
  `main` from `docs/RELEASES.md` by `.github/workflows/alpha-release.yml`. The tag is the one tag allowed to
  move; it always points at `main`.
- **The rule is in `AGENTS.md`**: a phase is not closed until `docs/PROGRESS.md`, `docs/RELEASES.md`, and the
  site agree, and the phase's final slice carries the release-notes update.



## Repository hygiene, and Phase 5 planned (2026-10-18)

- **The README is rewritten** for where the product actually is: Phase 4 complete, the layer table, the
  component kit, the real commands and their current numbers, the roadmap as it stands, and a licence.
- **MIT licence added** (`LICENSE`, and `package.json` carries it), with a trademark note about Adobe and a
  statement that VectorCraft is behavioural reference only.
- **A project site** in `site/` (one static page, no build step, the logo included) published by
  `.github/workflows/pages.yml` on every change to `site/`. It links the source, roadmap, audit, and progress.
- **Branch cleanup**: 73 merged remote branches deleted; `origin` now carries `main` alone. Three local branches
  that are genuinely unmerged are kept.
- **Phase 5 planned and issued**: the epic is #6, and the six slices are #137 (path node and format v5), #138
  (pen), #139 (anchor editing), #140 (Pathfinder and Shape Builder), #141 (width profiles) and #142 (compound
  paths, offset, live shapes), each with a plan, boundaries, acceptance, evidence, and risks. `docs/PLAN.md` now
  carries that table.

**Sweep result before planning:** typecheck clean, 272/272 tests, layer check green, build clean, packaged run
143 steps. No leftover raw controls outside the kit, no TODOs or FIXMEs in source, and the only stale document
claims (the README's "Phase 1 complete", the catalog's Align/Transform panel note) are corrected in this change.



## UI component kit, final pass - zero hand-written controls outside the kit (2026-10-18, closes #133)

The last pass took the menus, the palette, the options bar, and the dialogs, and then tightened the standard to
"anything, anywhere".

- **`Menu`** is the menu kit: a surface, a row (label, chord, disabled, popup state, trailing element, ref, tab
  index, keyboard handler), a title with the underlined mnemonic, a separator, and the dialog backdrop. The menu
  bar, the panel flyouts, the palette flyouts, and the canvas context menu all compose it, and their keyboard
  navigation stayed exactly where it was.
- **`ToolSlot`** holds the palette's three controls: the square slot with its active state, the flyout corner, and
  the member row inside the flyout.
- **`SegmentButton`** is the options bar's chip, used by the shape switch, the toggles, and the action buttons.
- **The options bar's numeric fields are `NumberField`**, so the bar's shape parameters are scrub-able and accept
  arithmetic like every other number in the product; the Preferences interval joined it too.
- **The standards test now fails on any raw `<button>` or `type="number"` outside `components/`**, across the whole
  interface (the benchmark and smoke harnesses are excluded because they build their own minimal DOM).

**A regression the packaged run caught:** replacing the options bar's number inputs made two harness selectors
stale - they looked for `input[type="number"]` - so the polygon, star, arc, rounded-rectangle, line, and Type
steps failed with "the field was not rendered". The product was right and the test was looking for the old
control; the harness now finds `input[role="spinbutton"]`. Behaviour afterwards: **272/272 tests**, layer check on
116 files, clean typecheck and build, packaged run **143 steps across seven reports**.

**The cleanup is complete:** no panel, dialog, toolbar, palette, or menu hand-writes a button or a number input.
Issue #133 closes.



## UI component kit, second pass (2026-10-18, issue #133)

The first pass unified the button, the empty state, and the field primitives. This pass takes the rest of the
panels and the dock.

- **`RowControl`** is the one row-sized icon control: the Layers panel's locate pointer, disclosure triangle, eye,
  and lock were four spellings of it, differing only in which state attribute they expose (`pressed`,
  `expanded`, `accent`).
- **`ListItem`** is the one list-row button: a layer name and a named swatch are the same idea, so they share one
  component with a data map for the selectors that tests and drag handlers rely on.
- **`SwatchTile`** is the one colour tile: the Color panel's palette and the colour popover's swatches were the
  same control written twice, including the tick that picks a readable colour for it.
- **`Tab`** is the one panel tab, with selected and expanded states and the title that says what a click will do.
- **`Button`** absorbed the remaining odds and ends: the dock's collapse control, the status bar's zoom readout,
  the About and Preferences close buttons, the popover's Done, and the swatch remove button.
- **The standards test widened** to ten converted files - six panels and four shell files - and now requires every
  kit primitive to exist.

**Behaviour is unchanged, measured:** 271/271 tests, layer check on 113 files, clean typecheck and build, and the
packaged run **the same 143 steps across seven reports**, dialogs and layers panel included.

**What is left:** `src/app/shell/ToolOptionsBar.tsx (6) · src/app/shell/MenuBar.tsx (4) · src/app/shell/ToolPalette.tsx (3) · src/app/shell/PanelFlyout.tsx (2) · src/app/canvas/ContextMenu.tsx (1) · src/app/shell/CrashRecoveryDialog.tsx (1)` - 17 raw buttons across six files, and each is a concept the kit does not have
yet: menu titles and their items (`MenuButton` across MenuBar, PanelFlyout, ContextMenu), the palette's slot
(`ToolSlot`), the colour field's trigger, and the two full-screen dismiss backdrops, which are deliberately not
button-shaped controls. Issue #133 stays open with that list.



## UI component kit, first pass (2026-10-18, issue #133)

The owner's rule is in `AGENTS.md`: one component per concept, in `src/app/ui/components/`, with variants as
parameters, and a second raw `<button>` in a panel is a review finding.

- **The folder exists** and the field primitives moved into it (`components/fields.tsx`); every importer was
  updated, and a test fails if anyone imports the retired `ui/fields.tsx` again.
- **One button** (`components/Button.tsx`): variants `panel`, `primary`, `quiet`, `danger`, `icon`, `dialog`; sizes
  `xs`/`sm`/`md`; an optional icon, a pressed state, row alignment, a block mode, and pass-through `data` and
  `ref` so dialogs adopt it without losing the attributes their tests read. `PanelButton` is gone from the codebase.
- **One empty state** (`components/EmptyState.tsx`): the three duplicated "Nothing selected." paragraphs are one
  component now.
- **Converted in this pass**: the Properties panel's artboard buttons, page rows, gradient stop remove and add
  stop; the Align panel's eight buttons; the image relink/mask buttons; the Layers panel foot's three icon buttons;
  the Color panel's Add swatch; both dialogs' buttons, data attributes intact.
- **A standards test** (`tests/uiStandards.test.ts`) enforces the mechanical half: no imports of the old module,
  no duplicated button styling outside `components/`, no raw `<button>` in the four panels cleaned here, and the
  required primitives exist in the folder.

**Behaviour is unchanged, measured:** 271/271 tests (4 new standards checks), layer check on 111 files, clean
typecheck and build, and the packaged run **the same 143 steps across seven reports**.

**What is left, so it is not mistaken for done:** 30 raw `<button>` elements remain in twelve files. Most are
*different concepts* that need their own kit component rather than `Button`: menu titles and flyout items
(`MenuButton`), the palette slots (`ToolSlot`), panel tabs (`Tab`), the options bar's segments
(`SegmentedControl`), layer row controls and colour swatch rows (`ListItem`), eye/lock toggles (`IconToggle`), and
the dialogs' full-screen dismiss backdrop, which is deliberately not a button-shaped control. Issue #133 stays open
with that list as the next pass.



## The Zoom tool (2026-10-18, issue #131)

The sweep in the previous slice found Illustrator's Zoom tool missing entirely; it exists now.

- **`src/tools/zoom.ts`** is the state machine: a press records the pointer, three screen pixels of movement
  turn it into a framed zoom, and release decides. Click zooms in by two about the click, **Alt-click** zooms out
  by half, **drag** frames the rectangle, **double-click** returns to 100% about the click.
- **The palette pairs it with the Hand**, as Illustrator does: one slot, two members, H for the hand and **Z** for
  the zoom. The Hand keeps its place directly under the selection tools as the owner asked.
- **The cursor says which way it will go**: `zoom-in` normally and `zoom-out` while Alt is held, and the options
  bar states all four gestures.
- **The viewport arithmetic stayed in the host**: `zoomAt` reuses the wheel's `zoomAtPoint`, and `zoomToBox` fits
  the dragged rectangle with an eight percent margin and clamps to the zoom bounds.

**A chord change worth naming:** bare **Z** is now the Zoom tool, so the shortcut test that asserted "bare Z must
not fire" was wrong by the new map. It now asserts bare Z is the Zoom tool and Ctrl+Z is Undo - Illustrator's own
pairing, which was the point of the change.

**Behaviour, measured:** 267/267 tests (4 new: click in, Alt out, a framed drag, and a two-pixel move that must
still count as a click), layer check on 107 files, clean typecheck and build, and the packaged run now
**143 steps** with two new steps - Z activates the tool with its cursor and zooms in then out, and a dragged
zoom frames an area before a double-click returns to 100%.



## Phase 4.6 - number fields and Illustrator conventions the build was missing (2026-10-18, issue #130)

The owner asked for scrub-able number fields, one standardized input, the Hand under the selection tools, and a
sweep for other Illustrator conventions that were missing.

- **Number fields scrub.** Dragging horizontally on a value changes it two pixels per step; **Shift** makes the
  same drag ten times finer (twenty pixels per step). A plain click focuses and selects the value, so typing
  replaces it.
- **Arithmetic is accepted on commit.** "120+30", "(2+2)*10", "10/4" evaluate; anything else is refused and the
  old value restored. Arrow keys step (Shift takes ten steps), Enter commits, Escape reverts.
- **One component, everywhere.** `NumberField` is the only numeric input left: the gradient stop position and the
  CMYK swatch entries - the last two raw inputs - now use its new inline form. The arithmetic and the scrub
  arithmetic are pure functions in `ui/number.ts` and are tested.
- **The Hand sits directly under the selection tools**, as asked: the palette order is now select, hand, lasso,
  shape, type.
- **Two more Illustrator conventions were missing and are now in**: **Alt-drag duplicates** (the drag moves a
  copy, the original stays, one undo restores both) and **Shift+wheel pans horizontally** instead of zooming.

**A real bug fell out of the Alt-drag work.** `runPlan` committed its transaction even when it had *joined* an open
one, so duplicate-plus-move produced two undo entries. It now commits only the transaction it opened, with a
regression test that batches a nudge, another nudge, and a duplicate into one entry. The packaged run caught it:
"children 3 -> 4 -> 4, undo depth +2".

**Behaviour, measured:** 266/266 tests (5 new: three arithmetic/scrub cases in `tests/number.test.ts`, the
Alt-drag ordering in `tests/tools.test.ts`, and the transaction-ownership regression in
`tests/transactions.test.ts`), layer check on 105 files, clean typecheck and build, and the packaged run now
**143 steps** with five new steps - the scrub and its Shift variant, the arithmetic, the palette order, the
Shift+wheel pan, and Alt-drag with its single undo entry.



## Phase 4.5 - layer panel polish, and Phase 4 is complete (2026-10-18, issue #123)

- **The locate column** (`editing/locate.ts` + the row): a row that *contains* the selection shows a small
  accent pointer that selects it, and the document root is never a target because it has no row. The rule is
  pure and tested: ancestors of selected nodes, minus the selected themselves, minus the root.
- **Nested rows are previewed too.** The thumbnail pass now considers the first rows at any depth rather than the
  first top-level layers, and a row whose bucket is shared states the refusal in its tooltip instead of showing a
  picture that would be misleading.
- **Dragging a layer into a group already shipped** in issue #20 (`layerDrag.placementFor` puts the middle of a
  group row inside it, with before/after quarters and a live indicator). The panel's header comment claimed
  otherwise and was wrong; the audit repeated it. Both are corrected here rather than adding a second
  implementation of something that exists.

**Behaviour, measured:** 261/261 tests (2 new in `tests/locate.test.ts`: the ancestor rule including the root
exclusion, and unknown ids ignored), layer check on 105 files, clean typecheck and build, and the packaged run now
**138 steps** with two new steps - the locate pointer appearing on the containing group and selecting it, and a
nested row either drawing a preview or stating why it will not.

## Phase 4 complete

Five slices, all merged, all verified: the scale gesture became a tool (#125), rotation shipped and is rendered,
hit-tested, framed, gesture-driven and frame-aware when scaled (#126), the canvas gained hover outlines, per-tool
cursors and a live rotation readout (#127), Align and Transform got their Illustrator panels (#128), and the layer
panel gained its locate column and nested previews (#129).

The phase's exit criteria asked for a scripted interaction pass over every tool recorded in the packaged run: the
run now carries cursor checks per tool, hover, a real rotation drag with its readout, the hand and space borrow,
the wheel, real hit testing, the align button and the transform field, and the layer panel's locate pointer.



## Phase 4.4 - Align and Transform panels (2026-10-18, issue #122)

The commands and fields already existed; they now have the panels an Illustrator user reaches for.

- **An Arrange group** joins the dock (`workspaceStore`): Align and Transform as tabs, the Window menu offers both,
  and the dock, the menus, and the panel flyouts all read the same panel registry.
- **The Align panel** puts the six alignments and two distributions on buttons that run the **existing commands**
  and are disabled exactly when those commands cannot act. Its caption states the reference the commands actually
  use - the selection's own box - because there is no key object yet and a panel must not imply one.
- **The Transform panel** edits X, Y, W, H, and rotation live, on the same commands the Properties panel uses.
- **The rules are data**: `alignAvailability` (two unlocked objects to align, three to distribute) and
  `selectionTransform` (the shared box and common rotation) are pure and tested, so the panel's disabled states are
  the commands' own rules rather than a parallel guess.

**One defect found and fixed on the way:** panel buttons carried no accessible name - `PanelButton` dropped anything
it was not told about, so a button whose visible text is "left" had no label. It forwards `aria-label` now, which
is both what the packaged run needs and what a screen reader needed all along.

**Behaviour, measured:** 259/259 tests (2 new in `tests/panels.test.ts`: the availability rule including locked
objects, and the shared selection transform with a common and a disagreeing rotation), layer check on 98 files,
clean typecheck and build, and the packaged run now **136 steps** with three new steps - the Align panel aligns
through a real button click, its button disables exactly when the command would refuse, and the Transform panel
edits X live with one undo entry.



## Phase 4.3 - hover, cursors, and a live rotation readout (2026-10-18, issue #121)

The visible half of "feels good": the canvas now says what a click will do before it happens.

- **The cursor vocabulary is data** (`src/app/canvas/cursor.ts`): shape tools and the lasso draw with a
  crosshair, Type with an I-beam, the Hand with a grab, the arrows with the default pointer, and a drag overrides
  the tool cursor while it lasts (move, marquee, grabbing). Kept as a pure function so the packaged run can
  assert the mapping instead of describing it.
- **Hover outlines** (`HoverOverlay.tsx`): the object a click would select is outlined with the **same hit test
  the tools use**, so the outline and the selection cannot disagree; it follows the object's rotation and clears
  on pointer down or when the pointer leaves.
- **A live rotation readout**: the angle is shown while a rotation drag is in flight and cleared when it ends.
- **The rotation zone now checks the side it starts on**: a press just *inside* the frame near a corner is a
  scale, not a rotation - the divergence recorded in 4.2 is closed.

**Behaviour, measured:** 257/257 tests (2 new in `tests/cursor.test.ts`: every tool's cursor and the
drag overrides), layer check on 98 files, clean typecheck and build, and the packaged run now **133 steps** with
three new steps - each tool's cursor read from the live canvas, the hover outline appearing over an object and
clearing when the pointer leaves, and a real rotation drag showing its angle, clearing it, and turning the
object.

**A harness lesson, recorded:** the rotation step failed four times for a reason that was not the product - the
smoke helper captured the viewport in a closure *before* pinning it, so the synthetic press landed at the wrong
scene point. Converting with the pinned viewport fixed it. A packaged step that fails is worth debugging to
"which of the two is wrong" before touching the feature.



## Phase 4.2 - rotation (2026-10-18, issue #120)

Rotation is real: it renders, it hit-tests, it has a frame, a gesture, a number, and an undo entry.

- **The model**: `Transform.rotation` in degrees about the node's own box centre. It was already a validated
  field in format v4, so older files open unchanged with rotation 0 - no format bump.
- **The renderer** turns each shape about its own world centre before the translate and scale, so the same code
  works at any scale; the record signature includes rotation, so a rotated bucket re-records.
- **Hit testing** rotates the query point back into the node's frame, so a click lands where the object looks,
  and a rotated leaf's bounds are the box around its four rotated corners for marquee and lasso.
- **The frame turns with the object** (`SelectionOverlay` takes a rotation and rotates border and handles about
  the box centre), and the field is a live number in Properties.
- **The gesture**: a press just outside a corner (18 screen pixels) turns the selection about its centre,
  Illustrator's rotation zone; Shift snaps to 15 degree steps; the whole gesture is one undo entry and Escape
  cancels it.
- **Scaling is frame-aware**: the scale tool brings the pointer into the frame's own axes, so a rotated selection
  scales along its own sides rather than along the world axes.

**Recorded limits:** rotation lives on leaves - rotating a group rotates its leaves (rigidly, which is the visual
result) rather than storing a group-level rotation; a selection whose members disagree on rotation draws its frame
at 0 degrees; and marquee/lasso use the rotated bounding box, so a rotated click is exact while a rotated marquee
is conservative.

**Behaviour, measured:** 255/255 tests (5 new in `tests/rotation.test.ts`: turning about a centre, orbiting a
pivot, normalising angles, hit testing before and after a 90 degree turn, the scene carrying rotation, numeric
normalisation with one undo entry, and a non-finite rotation refused), layer check on 98 files, clean typecheck
and build, and the packaged run now **128 steps** with two new rotation steps passing - the object turns, the
scene agrees, a point that missed before the turn hits after it, and undo puts it back.



## Phase 4.1 - the scale gesture is a tool (2026-10-18, issue #119)

The last direct-manipulation path that lived in the canvas moved behind the tool layer.

- **`src/tools/transform.ts`** owns the gesture: it captures the selection's box and every original transform
  once, computes factors from the gesture's start (not compounded), applies each node's transform through the
  host, and ends or cancels the transaction. The canvas's three overlay callbacks are now three one-line
  adapters onto it, and `scaleRef` is gone.
- **The transform math moved down a layer.** `unionBounds` walks the document tree, so it now lives in
  `src/doc/transform.ts` (L1); the pure algebra - `scaleFactors`, `scaledTransform`, `handlePoints`,
  `anchoredEdge`, `nudgedTransform` - lives at L0 in `src/geom/transform.ts`. Without that split the new tool
  could not have used it without importing upward.
- **The handles stay where they are** (the DOM overlay), and that is deliberate: they are the input surface for
  this gesture, and Phase 4.3-4.4 may draw them on the canvas. The gesture, the state, and the math are in the
  tool either way.

**Behaviour frozen:** 250/250 tests (4 new in `tests/scaleTool.test.ts`: scaling from the gesture's start about
the opposite corner, an absolute not compounded move, Shift on a corner giving equal factors, Alt from centre
applying a transform, a drag that never started, and Escape cancelling instead of committing), layer check on 98
files, clean typecheck and build, and the packaged run **unchanged at 126 steps across seven reports**.



## Phase 3.5 - the architecture is recorded, and Phase 3 is complete (2026-10-18, issue #111)

- **`AGENTS.md` carries the review checklist**: every pull request answers six questions - which layer and which
  imports, which architecture rule and why it holds, which evidence is owed (including identical packaged results
  during a retrofit), which catalog row moves, what is deliberately left undone, and the residual doubt. A new
  user-visible action must be one registry entry reachable from menus, palette, and keyboard.
- **The canvas carries two gesture kinds, not six**: `move`, `marquee`, `lasso`, and `create` are gone from its
  union, and the lasso's sample cap moved into the lasso tool.
- **A cancelled pointer drops the gesture**: `onPointerCancel` calls the active tool's `cancel`, so a cancelled lasso
  cannot select and a cancelled drag cannot move - the doubt recorded in Phase 3.3 is closed.
- **Deliberately still outside a tool**: the scale handles, which Phase 4 rebuilds anyway (proportional handles,
  rotation); porting them now would mean porting them twice.

**Phase 3 exit criteria met:** the layer check runs in `npm test` and passes on 96 files; every tool is a state
machine; one command registry; every slice left the unit suite and the packaged run reporting the same results;
no document-format change. 246/246 tests, clean typecheck and build, packaged run **126 steps across seven
reports**.



## Phase 3.4 - one command registry (2026-10-18, issue #110)

A command's identity, its label, and its chord lived in three files; they live in one now.

- **`src/app/commands/registry.ts`** (L5) owns `ACTION_IDS`, `ACTION_LABELS`, and the `SHORTCUTS` table, and
  exposes `COMMANDS` (id, label, chord, whether it is Illustrator's default, and why when it is not),
  `labelFor`, and `chordFor`. It is data only - no React, no document - which is what lets it sit at the engine
  layer where both the interface and the action hub may read it.
- **`actions.ts`** keeps the implementation (`runEditorAction`) and now *re-exports* the ids and labels instead of
  defining them; `shortcuts.ts` keeps key handling and re-exports the chord table. Neither owns a copy.
- **The menus read their labels from the registry.** All 57 command items in `menuModel.ts` are built by a
  `command(id)` helper that calls `labelFor`, so a menu can no longer rename a command and disagree with the
  palette. Menu *placement* - which menu, which order, which separators - deliberately stays in `menuModel.ts`:
  it is layout, not identity, and Phase 3 freezes behaviour.
- **Five new tests** (`tests/commands.test.ts`) hold the table together: every id has a non-empty label and a
  `COMMANDS` record; every chord belongs to a real command and no chord is claimed by two commands; every
  divergence from Illustrator carries a note; every menu item's label equals the registry's and each command
  appears in the menus once; and Illustrator's tool wording is pinned.

**Behaviour frozen:** 246/246 unit tests, layer check on 96 files, clean typecheck and build, and the packaged run
reports the **same 126 steps across seven reports** - which is the check that matters here, because the menus now
print registry labels and the UI suite asserts those exact names.



## Phase 3.3 - every tool is a state machine (2026-10-18, issue #109)

The canvas now contains no gesture logic at all: it routes pointer input to a machine and supplies the host.

- **The lasso** (`tools/lasso.ts`) collects a freehand path (capped at 2,000 samples), decides nothing until
  release, and commits through the host - which applies the same rule as before: Shift merges with the selection,
  otherwise isolation filters the result.
- **All seven shape tools** (`tools/shapes.ts`) are one machine: the tool id decides the kind, Shift is read on
  every move so the preview updates live, and the host turns the drag into an object on release. **That includes
  the rounded rectangle and the arc**, which the first attempt missed.
- **The Type tool** (`tools/type.ts`) places a text object where the click landed and opens its editor; the canvas
  still prevents the default focus change so the editor cannot be blurred before the first keystroke.
- **The registry** (`tools/index.ts`) now holds all twelve tools the palette offers, and `isStateMachineTool`
  answers for every one of them, so nothing falls through to dead code.

**The packaged run caught a real regression, which is the point of it.** The first version registered five shape
tools and forgot `roundedRect` and `arc`: those tools became no-ops and the run reported *created star* for a
rounded-rectangle drag and *created line* for an arc drag. Registering the missing two restored all seven, and the
run went green again - 126 steps, unchanged. The lesson is recorded in DECISIONS: the registry must be checked
against the palette's tool list, not against the tools that happened to be ported.

**Behaviour frozen:** 241/241 unit tests (5 new: lasso path and release semantics, the cap and Escape, live Shift
in the shape preview, cancel leaving no object, Type placement), layer check on 95 files, clean typecheck and
build, and the packaged run's **same 126 steps across seven reports**.



## Phase 3.2 - Selection, Direct Selection, and the Hand are state machines (2026-10-18, issue #108)

The canvas stopped owning gestures. `src/tools/` now holds a tool contract and three machines.

- **The contract** (`tools/types.ts`): a tool receives a pointer position in **both** coordinate systems
  (scene units for hit testing and drawing, screen pixels for panning), the current selection, and an injected
  `ToolHost` with the dozen operations a tool may perform - hit test, select, toggle, begin/move/end/cancel a
  move, marquee preview and commit, viewport read and set. **Tools never touch the document**; the host does,
  which is what makes them testable without a canvas.
- **One machine, two arrows** (`tools/select.ts`): the black and white arrows are the same state machine with a
  `deep` flag, so a click, a shift-click, a drag, and a marquee behave identically for both - the difference is
  only which node the hit test resolves to.
- **The Hand** (`tools/hand.ts`) measures in screen pixels and sets an absolute pan from the pan it started at,
  because a scene-space delta would feed back on itself as the view moves.
- **The canvas is a host**: it routes pointer down/move/up to the active machine, supplies the host built from
  the same store calls the inline gestures used, and keeps the marquee preview through its existing overlay.

**Behaviour frozen:** 236/236 unit tests (8 new in `tests/tools.test.ts`: click selects and begins a move, shift
toggles, clicking an already-selected object does not deselect, an empty press starts a normalised marquee that
commits with the deep flag, Escape rolls a move back, the Hand pans by screen delta from its origin and stops on
release, and the registry exposes exactly the three machines). Typecheck, layer check (92 files), and build are
clean; the packaged run reports the **same 126 steps across seven reports** as before the port.



## Phase 3.1 - the layer rule, enforced (2026-10-18, issue #107)

The first slice of the realignment: the architecture stops being a document and becomes a check.

- **`scripts/check-layers.mjs`** assigns every source file one of the eight layers (L0 `src/geom/`, L1 `src/doc/`,
  L2 `src/ops/`, L3 `src/render/` and `src/file/`, L4 `src/tools/`, L5 `src/state/` and the engine-ish parts of
  `src/app/`, L6 the rest of the interface, L7 shells and harnesses) and fails when a runtime import points
  upward. **Type-only imports may cross layers**, because they vanish at compile time and exist precisely so a
  lower layer can name a shape it does not own.
- **`src/geom/` exists**: `shapeGeometry`, `color`, `cmyk`, and `viewport` (with `Viewport`, `ZOOM_STEPS`,
  `ZOOM_MIN`, `ZOOM_MAX`, and `FIT_PADDING` - the viewport's parameters belong with its math, not with the
  theme). `Cmyk` moved to `geom/types.ts` so L0 no longer depends on L1; `doc/types` re-exports it.
- **It found real violations on its first run** - `actions.ts` importing `ui/cmyk` and `canvas/viewportOps`, both
  interface-layer modules used by the engine layer - which is exactly why the check exists.
- **`npm test` runs it first**, so an upward import fails the suite before a single test runs.

**Behaviour frozen, as the phase requires:** 228/228 unit tests pass, typecheck and build are clean, and the
packaged run reports the **same 126 steps across seven reports** as before the refactor (smoke 39, file 20,
text 12, ui 27, path 9, memory 11, stress 8). The layer check reports 88 source files respecting the direction.
No document-format change; no user-visible change.



## Project replanned around the reference architecture (2026-10-18, owner-approved)

The owner judged the build "not good enough" in feel and proposed using VectorCraft as a guideline. Reading that
repository produced a better plan than either "keep going" or "fork it":

- **Its most valuable artefacts are documents, not code.** `docs/gaps.md` is a ranked work list against
  Illustrator with estimates, and **gap 1 is interaction fidelity (60-90 agent hours)** - exactly the felt
  problem. `docs/architecture.md` prescribes an L0-L7 layering enforced by a build check.
- **We adopt the architecture, not the source.** The layers, the import direction, tools as state machines, and
  one command registry become ours; no Rust is ported, and the no-copy rule stands.
- **A new Phase 3 retrofits what exists** - layer check, `src/tools/` state machines, command registry - with
  behaviour frozen: identical tests and packaged run, no format change.
- **The phases were resequenced**: 3 realignment, 4 interaction fidelity, 5 path model and booleans, 6 type,
  7 appearance and effects, 8 files/interoperability, 9 parity gate, 10 compiler, 11 MCP, 12 cloud, 13 distant.
  The compiler keeps its position after the parity gate rather than being used to skip it.

**Recorded in:** `docs/MASTER_PLAN.md` (rewritten), `docs/PARITY_ROADMAP.md` (new, approved),
`docs/PLAN.md` (Phase 3 checklist), `docs/DECISIONS.md`, and `AGENTS.md` (the layer rule). No product code
changed in this replan.



## Issue #70 — radial gradients, stop editing, gradient strokes, full blend set (2026-10-18)

- **Radial gradients** on the same definition as linear ones (centre + radius), switchable without losing
  stops.
- **A stop editor**: colour and position per stop, add up to eight, remove down to two, always ordered by
  offset.
- **Gradient on fill, stroke, or both** — a gradient stroke keeps its dashes, caps, joins, and alignment.
- **All sixteen standard blend modes**, including hue, saturation, colour, and luminosity, applied to fills
  **and strokes**.
- **Recorded as unsupported:** freeform gradients, patterns, mesh, and recolour, because they need vector
  geometry or a pattern/mesh model the document does not have.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **228/228** (4 new in
`tests/gradients2.test.ts`: radial needs a radius, unknown types and targets refused, stop add/move/remove
keeping two, the scene carrying the target, and all sixteen blend modes accepted with an unknown one
refused); packaged run **126 steps across seven reports**, `[vectr-ui]` **27/27** with a new step creating a
radial gradient with three stops, painting the stroke, and compositing with a non-separable blend mode.



## Issue #69 — stroke alignment and the colour system (2026-10-18)

- **Stroke alignment**: centre (default), inside, or outside, in the Properties stroke section. Inside and
  outside clip to the outline and draw at double width, so the visible half is on the requested side.
- **Named swatches with CMYK and spot definitions**: create from the selection's fill or from CMYK values,
  apply with one click, and remove without touching objects already filled with that colour. Swatches are
  document data, validate at the boundary, and survive save/reopen.
- **CMYK** is stored exactly as entered and converted to RGB for display by a documented plain arithmetic
  conversion (`ui/cmyk.ts`); there is no ICC profile yet, and the record says so. `spot` marks a named ink
  without claiming separations.
- **Width profiles are recorded as unsupported** rather than faked: they need stroke-to-outline geometry,
  which this build does not have.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **224/224** (5 new in
`tests/swatches.test.ts`: CMYK↔hex round trips, add/set/remove with exact inverses, save/reopen of swatches,
the boundary refusals including CMYK outside 0–100, applying a swatch and storing stroke alignment, and an
unsupported alignment refused); packaged run **125 steps across seven reports**, `[vectr-ui]` **26/26** with
three new steps — a CMYK swatch is created and listed, applying it fills the selection, and stroke alignment
is stored.



## Issue #67 completed — rulers, grid, and guides (2026-10-18)

- **Rulers** along the top and left in scene units, with labelled major ticks that re-step as you zoom, and
  a corner box, so a position on the page has a number.
- **Guides are document data.** Drag off a ruler to place one, drag the line to move it, double-click to
  remove it, or View ▸ Clear Guides to empty them. They save with the document and reopen with it, and
  **Smart Guides snap to them**.
- **Grid** drawn inside each page under the artwork — 10-unit lines with a stronger line every 100 —
  toggled with Ctrl+'.
- Shortcuts follow Illustrator: **Ctrl+R** rulers, **Ctrl+'** grid, **Ctrl+;** guides, **Ctrl+Alt+;** clear
  guides. All of it is view chrome except the guides themselves.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (4 new in
`tests/guides.test.ts`: add/move/remove with exact inverses, validation of duplicate ids, unknown axes and
non-finite positions, a save/reopen round trip, the guide as a snap target, and the action path through the
store); packaged run **122 steps across seven reports**, `[vectr-ui]` **23/23** with three new steps — a
guide is drawn beside the rulers, removing it takes it off the canvas, and the grid toggles.



## Fixed: the canvas was covered, so the wheel and the Hand tool did nothing (2026-10-18)

The owner reported that the Hand tool did nothing and the scroll wheel had stopped zooming. Both were
one bug: the artboard chrome overlay's root div had lost `pointer-events-none` when the Artboard tool was
added, so it covered the whole canvas and swallowed every real wheel event, click, and drag.

- **Fixed:** the overlay root is `pointer-events-none` again; only its own labels remain, which never take
  input.
- **The Artboard tool is removed**, as the owner asked: tool id, action, palette slot, Shift+O, canvas
  gesture, preview, resize handles, and the drag maths module with its tests. Pages are still created,
  resized, and named from the Properties panel, with labels on the canvas and an outline on the active
  page.
- **Why the packaged run missed it:** it dispatched wheel and pointer events straight at the `<canvas>`
  element, which bypasses hit testing. The run now asks `document.elementFromPoint` what is on top of the
  canvas and drives the wheel and the hand **through that element**, and it asserts the canvas is the
  topmost target. A synthetic event is only evidence when it arrives the way a user's does.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **215/215**; packaged run **119
steps across seven reports**, `[vectr-ui]` **20/20** including three new steps — nothing covers the canvas,
the wheel zooms (1.00 → 1.43), and the Hand drags the view through the real target (panX −120, panY −80) —
plus the Space borrow/release round trip.



## Hand tool — drag to move the camera (2026-10-18)

- **`H`** activates the Hand tool in its own palette slot with an original palm icon. Dragging the canvas
  moves the view in the opposite direction, the way grabbing a sheet of paper does; the cursor is a grab
  hand, and a closed one while dragging.
- **Holding Space borrows the hand in any tool** and releasing it gives the previous tool back, so a pan
  never costs you the tool you were working with. Space is swallowed while it would scroll the page, and it
  still types a space inside a text field.
- The drag reuses the same `pan` gesture the middle mouse button uses, so the viewport has one code path.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (palette and chord
assertions for the new slot); packaged run **119 steps across seven reports**, `[vectr-ui]` **20/20** with
two new steps: pressing `H` and dragging the real canvas moves `panX` by exactly the drag distance, and
holding Space reports the hand while held and the previous tool after release.



## Artboard tool with its shortcut (2026-10-18)

- **Shift+O** activates the Artboard tool, in its own palette slot with an original page icon.
- **Drag on the pasteboard** to make a page exactly where you drag: it keeps the dragged size and corner,
  becomes active, and is one undo entry.
- **Click a page** to make it active; **drag its right, bottom, or corner handle** to resize it. The whole
  resize is one undo entry, and only the three growable edges are offered because a page's placed corner is
  its anchor.
- A dragged rectangle smaller than the minimum is ignored rather than creating a 1×1 page.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (4 new in
`tests/artboardTool.test.ts`: normalised drag rectangles with the minimum, the three resize edges, dragging
creating an active page where it landed and undoing in one step, and a live resize drag as one entry);
packaged run with a new `[vectr-ui]` step that presses Shift+O and drags the real canvas, asserting the
preview element appears and a 300×200 page is created.



## Canvas pass — sized artboards on a grey pasteboard, with presets (2026-10-17)

The owner asked for artboards with sizes to choose from and a canvas that is a set sheet with grey around
it, not an infinite white board. This is that pass.

- **Grey pasteboard, white page.** The viewport now clears to the pasteboard grey; each page paints white
  with a soft shadow and a one-screen-pixel edge, so the sheet is visibly a fixed size.
- **Bug fixed: pages follow pan and zoom.** They were drawn before the viewport transform, so they sat
  still while the artwork moved — only invisible at the default view.
- **A size menu with real presets:** Default 1200 × 800, HD 1920 × 1080, Square 1080 × 1080, Story
  1080 × 1920, Portrait 1080 × 1350, A4 and Letter at 300 dpi, plus Custom for any typed size.
- **Page chrome:** every page shows its name and size above its top-left corner; the active page carries an
  accent outline. A new page copies the active page's size.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **215/215** (one new case: presets
are real sizes, an exact match names its preset, anything else is Custom); packaged run **115 steps across
seven reports**, `[vectr-ui]` **16/16** with two new steps — a preset resizes the page to 1920 × 1080 and
each page is labelled on the canvas.



## UI pass, second half — Appearance, Color, status bar, Control panel (2026-10-17)

The rest of the shell now matches the Properties rebuild.

- **Appearance** edits the selection's fill, stroke colour and weight, opacity, and blend mode live, using
  the same actions as Properties — a view of one appearance model, not a second one.
- **Color** opens with the same live colour control (wheel, hex, recents), then the named Vectr palette and
  the colours this document already uses, with the active colour marked by a pressed state and a check.
- **Status bar** rebuilt: the tool is named in words (Direct Selection, not `directSelect`), separation is
  visual, the saved/unsaved state has a dot, the zoom readout is clickable and prints its chord, and the
  **isolation chip is back** — a merge resolution had dropped it while leaving the variable behind.
- **Control panel** reads as chrome instead of text: labelled controls, readouts in chips with tabular
  numbers, and the tool switch as one segmented control.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **214/214**; packaged run **113
steps across seven reports**, `[vectr-ui]` **14/14** with two new steps — the Color panel lists its palette
and applying a swatch changes the fill, and the Appearance panel's opacity slider updates the object live.



## UI pass — live Properties, a real colour control, and a layout that stays put (2026-10-17)

The owner asked for a Properties panel that updates in real time, a colour control with more options, and a
UI that looks and behaves better. This is that pass.

- **Everything is live.** Typing a number, dragging the opacity slider, and turning the colour wheel all
  reach the document on the change itself — no blur required. The edit session is the undo unit: focusing a
  field opens a transaction and blurring closes it, so a wheel drag is still one step to undo.
- **A colour control with options.** The swatch opens a popover holding the platform **wheel**, a **hex**
  field that accepts `#abc`, `abcdef`, or `#abcdef`, the **document's own colours**, a fixed twelve-colour
  **palette**, and **recently used** colours. Swatches show a check on the active colour and stay readable
  via Rec. 709 luma.
- **Shared field primitives** (`ui/fields.tsx`): one height, radius, focus ring, and label column for every
  input, a switch for toggles, a slider for opacity, and consistent buttons — so the panel reads as one
  surface instead of a pile of inputs.
- **Layout fixed.** Sections with headers, a fixed label column, controls that shrink, and
  `overflow-x-hidden` on every panel body: Properties scrolls vertically only. Scrollbars, range thumbs,
  colour swatches, number spinners, and keyboard focus are styled once in `styles.css`.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **214/214** (5 new in
`tests/fields.test.ts`: hex forms, RGB/readability, the gradient-angle round trip, a live session as one
undo entry, and a focus that changes nothing recording no history); packaged run **111 steps across seven
reports**, `[vectr-ui]` 12/12 with three new steps — the colour popover opens with wheel/hex/swatches,
clicking a swatch applies it immediately, typing in a number field updates the object **before blur with
focus kept**, and the panel's `scrollWidth` never exceeds its `clientWidth`.



## Phase 2 — exit audit (2026-10-17)

Every slice of Phase 2 has shipped a pull request with its own branch, tests, typecheck, build, packaged
evidence, catalog update, and self-review. This audit checks the epic's exit criteria against what is
actually on `main`, and names the gaps instead of rounding them up.

### Slice by slice

| Slice | Issue | Merged | Verified |
| --- | --- | --- | --- |
| 2.1 selection modes | #64 | #75 | 156 tests · packaged 94 steps · lasso rule follow-up #76 |
| lasso encloses like Illustrator | #64 follow-up | #76 | 156 tests · unit cases for enclosed vs crossing |
| 2.2 transforms (move/scale) | #65 | #77 | 165 tests · packaged 101 steps · rotate/reflect/shear recorded as remaining |
| 2.3 align, distribute, clipboard | #66 | #78 | 173 tests · packaged 100 steps · packaged run caught two wrong assertions first |
| 2.4 artboards | #67 | #80 (contract #79) | 177 tests · packaged 102 steps · no artboard tool, rulers, grid, or guides yet |
| 2.5 snapping | #68 | #83 (contract #81) | 186 tests · packaged 105 steps · drags only |
| 2.6 paint (fill, weight, colour, opacity, caps, joins, dashes) | #69 | #82, #84, #85, #88, #91 | 206 tests at #91 · packaged 107 steps · stroke alignment and width profiles remain |
| 2.7 gradients and blend modes | #70 | #90, #92 | 209 tests · packaged 107 steps · linear two-stop gradients and six blend modes; radial, multi-stop editor, stroke blending remain |
| 2.8 isolation and clipping | #71 | #86, #89 (contract #87) | 200 tests at #89 · packaged 107 steps · one clip per shape, sampled curves |

### The epic's exit statement, honestly

Phase 2's stated exit is *"users can create polished layered vector artwork with standard tools"*. On
`main` today a user can: draw seven shape kinds; select objects, nested leaves, lasso-enclosed sets, and
drill into groups; move, scale, nudge, align, and distribute; copy, cut, and paste; work across multiple
artboards; snap to pages and objects with Smart Guides; edit fill, gradient, stroke weight, colour, caps,
joins, dashes, opacity, and blend mode; isolate a group; and clip a group to one of its objects — with
every edit one undo entry, saved and reopened byte-stably, at format version 4.

**That is substantially the exit, with five named gaps rather than silent ones:**

1. **No rotation, reflect, or shear.** `SEL-02` stays `building`: the scene builder carries no rotation and
   the hit test is axis-aligned, so those need a rotation slice (scene matrix, inverse-rotation hit test,
   rotated bounds and outline) before a control can be honest.
2. **No artboard tool, rulers, grid, or placeable guides.** `CAN-01` stays `building`; pages exist and are
   editable from Properties, but the precision-canvas surface is not there.
3. **Gradients are linear and two-stop in the UI.** `PAINT-03` stays `building`; the model accepts up to
   eight stops and the compiler will want them, but the panel offers start/end plus an angle.
4. **Blend modes apply to fills only**, and only six of them (`APP-01` `building`). Stroke and text blending
   need an isolation group.
5. **No swatch libraries, CMYK, or spot colours.** `PAINT-02` is still `planned`: colours are hex strings.

### Recorded limits a user can run into

- Marquee and lasso ignore clipping masks (a click does not): selecting by area can catch a clipped-away
  object, while clicking its hidden part selects nothing.
- One clip is in force per shape: an inner clipped group replaces an outer clip instead of intersecting.
- Clip curves are sampled (ellipse 64 points, four per rounded corner), and text/image clips use the box.
- A nested node inside a *scaled* group would scale in local units; nothing can create such a group yet.
- Snapshots and budgets are unchanged from Phase 1: 600 MiB idle, 1,200 MiB stress, Windows-only testing.

### Verification of the audit itself

Read from `main` at `5d0fffe` with `npm test` (**209/209**), `npm run typecheck`, and `npm run build` clean.
The packaged run each slice cited is the `electron . --smoke=stress` pass recorded in its pull request; the
most recent is **107 steps across seven reports**, `[vectr-smoke]` 39/39.




## Phase 2.1 — selection modes, lasso, and a live corner radius (2026-10-17, issue #64)

Phase 2 is under way. The owner's instruction was to start it, ship each issue as its own pull
request, and merge what has been reviewed properly. This is the first slice of the dependency order
in `docs/PLAN.md`; it needs none of the four open Phase 2 decisions.

**What now works**

- **Direct Selection (`A`)** selects the deepest leaf under the pointer, and its marquee selects
  leaves rather than whole groups. Selection (`V`) still returns the top-level object. The two share
  Illustrator's black/white arrow palette slot with a flyout.
- **Double-click nests one level at a time.** `hierarchySelection` walks the top-level-to-leaf chain
  and descends one step, so a second double-click reaches the child and a leaf stops. A double-click
  that lands on a text object still opens the inline editor.
- **Lasso (`Q`)** selects every visible, unlocked object its freehand path touches — corner inside
  the path, path vertex inside the object, or an edge crossing — with Shift adding to the selection.
  Its own palette slot, its own preview, and Illustrator's own key.
- **The corner radius is now editable on an existing rectangle.** `setCornerRadius` is a document
  command with an exact inverse; the Control panel's `Corners` field and a new Properties field edit
  it, both clamped to half the shorter side. A locked rectangle, a non-finite value, a negative one,
  and one past the clamp are all refused by the command with their own codes.

**Evidence**

- `npm run typecheck` clean, `npm run build` clean, `npm test` **156/156** (11 new in
  `tests/selection.test.ts`: polygon containment including a concave path, the lasso's touched-bounds
  rule with deep/collapsed/locked/hidden cases, hierarchy drilling at four depths, the radius command
  with every refusal and an exact inverse, the clamp-and-undo control path, the palette grouping, the
  two chords, and the radius field's presence/absence rules).
- Packaged `electron . --smoke=stress` on the production bundle, with `ELECTRON_RUN_AS_NODE` cleared:
  **94 steps across seven reports, all passing** — `[vectr-smoke]` 26/26 (five new: direct selection
  reaches a nested leaf, double-click drills one level, the lasso selects what its path touches,
  corner radius clamps as one entry, undo restores the previous radius), `[vectr-file]` 20/20 (new:
  reopen restores the edited corner radius 24), `[vectr-text]` 12/12, `[vectr-ui]` 8/8 (the palette
  slot assertion now expects four slots and the Lasso's `Q`), `[vectr-path]` 9/9, `[vectr-memory]`
  11/11, `[vectr-stress]` 8/8.
- The run also settles the environment question from the records correction: `npm run smoke` does
  work here once `ELECTRON_RUN_AS_NODE=1` is cleared; the earlier attempt was Electron running as
  Node, and a second attempt without that flag had simply not finished before it was sampled.

**Recorded limits** (also in `docs/DECISIONS.md` and `PATH-02`): no anchor-level selection or Group
Selection tool, no corner widget on the canvas, and the lasso's rule is the touched-bounds test
rather than Illustrator's enclosed-path test.

## Records corrected: stale Phase 1 statements, and no more divergence counting (2026-10-17, docs)

The owner asked for a read-through of the rules, plans, and progress records. Reading them against
the code found six statements that had drifted; this pass corrects the record only. No product
code, document format, command, or behavior changed.

1. **The UI-01 entry said the shell refinement was still unmerged** — "normal/high-DPI desktop
   inspection remains required before the slice is merged". It was merged as PR #63. The entry now
   records the merge, the checks that actually ran at the branch head, and the one check that did
   **not** run: the desktop visual pass PR #63 itself lists as unavailable.
2. **The "Known issues" block was Phase-1-era.** It claimed nothing was persisted, the layer tree
   was read-only, `cornerRadius` was modelled but not drawn, and the File menu was absent; all four
   had shipped. It is rewritten to the product's actual limits, split into what is not built yet,
   verification gaps, and accepted limits.
3. **`README.md` advertised 119 unit tests and a 37-step smoke run.** `npm test` is 145/145 as of
   this pass, and the hard-coded smoke step count is gone: it changes whenever a slice adds a step,
   and the README is not where that number is maintained.
4. **The catalog** listed `duplicate` as still planned on `SEL-03` although `object.duplicate` ships
   from four surfaces as one undo step, and recorded `Escape` as a deselect after the conformance
   pass made it a cancel key.
5. **`DOC-01` still said format version 2 was current.** `FORMAT_VERSION` is 3 after IMAGE-01 added
   the link mode, normalized crop, and mask reference; documents at v1, v2, and v3 all open.
6. **Divergence counts contradicted each other** — sixteen in `DECISIONS.md`, nineteen in the
   catalog, fourteen and eighteen in different parts of this file. Rather than compute a seventh
   number that would drift the same way, the catalog, this record, and the decision log now point
   at the per-slice lists in `docs/DECISIONS.md` as the authority.

**Verification.** `npm run typecheck`, `npm run build`, and `npm test` (**145/145**) all passed in
this session on this branch's tree. `npm run smoke` was
attempted and **did not complete**: `ELECTRON_RUN_AS_NODE=1` is set in this shell, so `electron .`
ran as plain Node, and with that cleared the app launched and rendered but had not finished the run
after several minutes here. No packaged evidence is claimed. The README now documents the
`ELECTRON_RUN_AS_NODE` trap and no longer quotes a step count.

## Autosave, crash recovery, preferences, and the memory budget (2026-10-14, owner spec)

The owner set the autosave rules, delegated the memory number, and approved the next capability
slices. This is the first of them (`feat/recovery-preferences`, issue #56).

**The rules, as implemented**

| Owner's rule | What it means here |
| --- | --- |
| "should save as .vectr folder in the user folder for recovery" | The snapshot is `userData/recovery.vectr/`: `manifest.json` + the content-addressed `assets/` + a `recovery.json` sidecar. Written with the same failure-safe write a normal save uses, outside any project. |
| "if vectr crashes it brings up the old file saying it closed in a wrong way" | An orderly quit writes a clean-exit marker; a crash cannot. At launch, a snapshot with no marker opens a dialog: "Vectr closed unexpectedly", the document's name, when the copy was taken, and Restore / Discard. Restoring reopens the document **at its own path**, so Save goes back to the user's file, and restores the revision the file matched so the recovered work is correctly dirty. |
| "auto save should only work when a file is already saved" | `shouldWriteSnapshot`: an interval snapshot needs a dirty document that already has a file. An untitled document is never autosaved. The close path is a different net — it fires as unsaved work is dropped, so it covers an untitled document too. |
| "the user can change the interval on the settings" | `settingsStore` persists `autosaveEnabled` and `autosaveIntervalMinutes` (1–60, default 10 minutes like Illustrator) in `localStorage`; Edit ▸ Preferences… (Ctrl+K) edits them; the timer follows the setting. |

**Why the folder matters, not just the shape of it:** the old snapshot held only the manifest, so a
crashed document with placed images would have come back with empty frames. The snapshot now carries
the bytes, and restoring refills the asset registry from the manifest's own references.

**The memory budget is decided (the owner delegated it).** Whole-app working set, all processes:
**600 MiB** for an idle editor (measured **369.1 MiB** with nothing open in this run; ~453 MiB in the
Phase 1 audit) and **1,200 MiB** for 1,000 shapes + 48 images (measured **703.5 MiB** peak, 0 decoded
images after close). Both are asserted in the packaged `[vectr-memory]` report, alongside "decoded
images back to 0 and registry empty after close". The reasoning and the two honest limits — budgets
apply to a fresh window and a single peak, and CanvasKit does not return its WASM/GPU memory promptly
(703.4 MiB after close in the same session) — are in `docs/DECISIONS.md`. **The idle budget was
originally asserted in the wrong place** (after a stress document, where it read 680 MiB and failed);
the run's own failure caught that, and it is now measured where "idle" means something.

**Evidence**

- **143/143 unit tests**, including a new `tests/autosave.test.ts`: the autosave rule (saved vs
  untitled, dirty, enabled, close-vs-interval), the interval range and clamping, settings persistence
  and foreign-data refusal, and the crash copy (it says it closed unexpectedly, names the document and
  the file, and admits an unusable timestamp rather than faking one). The recovery suite now proves a
  folder snapshot carries asset bytes, that what the manifest references is what comes back, and that
  a manifest without a sidecar, a corrupt sidecar, or a missing manifest all count as **no** snapshot.
- **`[vectr-file]` grew to 19 steps** with four new ones, all passing in the packaged app: the
  snapshot is a project folder carrying the document's assets; an unclean exit is reported as a crash
  *by name* (the dialog is real DOM, `data-crash-dialog`); restoring brings the work back **and keeps
  it attached to its file**; and an interval snapshot is refused for a document that has not been
  saved yet.
- **`[vectr-memory]` grew to 11 steps**: the idle budget, the stress budget, the bounded decoded-asset
  cache, and an explicit record of the post-close working set so the high-water mark is neither
  presented as idle behavior nor mistaken for a leak.
- Packaged totals: **87 steps across seven reports**, all passing.


## The inline text editor now grows as you type (2026-10-14, owner report)

"I told you the text box that appears when you click for the first time [should] expand when you
write more, as it's too small and nothing fits in it." Correct, and this is what was wrong: the
editor was sized from the node's **stored** box — the text's size at its last commit — so a new empty
object started at 32 px and stayed there, clipping everything after the first glyphs.

**Fixed** (`fix/text-editor-grows`, issue #54):

- `src/app/canvas/textEditorBox.ts` (new, pure, unit-tested): the sizing rule — measured size, a
  32 px × one-line minimum so an empty object is still clickable, 2 px for the border that sits inside
  the box, whole pixels.
- `TextEditor` takes a `measure` callback and re-measures on **every** keystroke with the same
  function the commit uses, so the box you type in is the box the canvas stores and draws.
- `wrap="off"` + `white-space: pre` + the node's font family: the canvas never wraps text, so the
  editor must not either.

**Evidence:** one new unit test (138 total, all passing) and five new packaged steps in
`[vectr-text]` (12 there now, 79 across the seven reports) that measure the real textarea's bounding
rect: the editor was **34 px** wide on the first click and **312 px** after a long line was typed,
grew **19 px → 36 px** tall when a second line was added, and the committed object stores the box the
editor had grown to (354×38 document units at that zoom).

Still a documented difference: the canvas underneath shows the previous box until you commit, because
a text edit must stay **one** undo step (issue #16) rather than issuing a command per keystroke.


## Shape tools complete, honest drag previews, and autosave/recovery answered (2026-10-14, owner request)

The owner reported that an ellipse drag previewed a rectangle, that Shift did nothing, and that
"line, polygon, star, arc, rounded corners they are all missing" from the phase table's PATH-01 row.
All three are closed, and the rest of the owner's list is answered below with its real status.

**What changed (issue #52, `feat/path-shapes`)**

- **The preview is now the shape.** `src/doc/shapeGeometry.ts` is the single source for every
  outline; the renderer builds its Skia path from it and the canvas builds the drag preview from the
  same points, so a preview can no longer disagree with what gets drawn. The old overlay was a
  bordered `<div>`, which is exactly why an ellipse looked like a rectangle.
- **Shift constrains** (`src/app/canvas/shapeDrag.ts`): square for rectangle/rounded rectangle/
  polygon/star, circle for ellipse/arc, 45° snap for a line, read on every move.
- **The missing shapes exist**: `line`, `polygon` (3–60 sides), `star` (3–60 tips + inner radius),
  `arc` (start, sweep, pie), and `rect.cornerRadius` is now **drawn** rather than only modelled. Each
  has its own tool in the shape slot, which now holds seven members behind one flyout (Rectangle `M`,
  Rounded Rectangle, Ellipse `L`, Polygon, Star, Line Segment `\`, Arc).
- **The options bar follows the member**: Corner radius, Sides, Points + Inner radius, Stroke weight,
  Start angle + Sweep + Pie — each setting what the next shape draws.
- **Format version 2** with `[1, 2]` supported: old files still open, no migration needed, and the
  validation boundary checks the new parameters (sides, tips, inner radius, sweep, corner radius,
  line corner) so a hand-edited file is refused with a reason.

**Evidence**

- **137/137 unit tests**, including a new `tests/shapes.test.ts` (geometry exactness, arc angle
  conventions, corner clamping, drag constraints and normalisation, creator parameters, boundary
  validation of all six shape kinds, scene parameters, marquee selection, a byte-identical v2 round
  trip, and one-entry undo of a created shape) plus a v1-manifest test proving old files still open.
- **New packaged report `[vectr-path]`, 9 steps**, driving the real palette, the real options bar, and
  real pointer drags: the flyout lists seven members; an ellipse drag previews an `<ellipse>` element
  and creates an ellipse; Shift draws a 137×137 circle; Polygon 8 sides; Star 7 points at 30% inner
  radius; Rounded Rectangle radius 24 reaching the scene; a Shift line segment snapping to a 45° step
  with the stroke weight set; a 180° pie arc.
- Packaged totals are now **74 steps across seven reports** (smoke 21, file 15, text 7, ui 7,
  path 9, memory 7, stress 8).
- The report caught a real defect on its first run: the shape switch in the options bar still
  hardcoded `rect`/`ellipse`, so picking Polygon/Star/Line/Arc activated Rectangle. Fixed, and now
  proven per member.

**The owner's question: "auto save and crash recovery — how are they?"**

They are implemented and evidenced. This is exactly what exists (`DOC-04`, issue #19):

| Behavior | Status |
| --- | --- |
| Rolling recovery snapshot while the document is dirty | **Yes** — every 30 s (`RECOVERY_INTERVAL_MS`), written only when `isDirty()` |
| Snapshot before the window unloads | **Yes** — `beforeunload` handler |
| Snapshot before unsaved work is discarded (close → discard, New, Open) | **Yes** — taken before the old document is dropped |
| Recovery data kept outside the project, so a failed save cannot corrupt it | **Yes** — `userData/recovery` |
| Checked at launch and offered in the File menu | **Yes** — `File > Recover Unsaved Work`, enabled only when a snapshot exists |
| Consumed once used | **Yes** — cleared after a successful recover or save |
| Proven end to end | **Yes** — `[vectr-file]` writes a snapshot, refreshes availability, recovers the unsaved rename, and asserts it clears |

Not yet built, stated plainly: an autosave that writes **into the open project** (Illustrator does not
do this either — its "Automatically Save Recovery Data" writes recovery data and Save stays manual),
a Preferences UI for the interval (30 s is a constant), and a visible "recovery available" badge
beyond the File menu item. If the owner wants an in-place autosave or a preferences control, that is a
small slice — it needs a decision on the interval and on whether writing into the user's file without
an explicit Save is acceptable.

**The rest of the owner's list, with its real status** (the phase table's own wording is quoted):

| ID | Expected at phase exit | Real status |
| --- | --- | --- |
| PERF-01 | verified, or blocked with recorded evidence | **Open, gate amended, not met.** CanvasKit recorded-picture measured; no candidate meets 33 ms on 10,000 loose primitives. The budget still needs an owner decision. |
| DOC-01 | verified | **building.** Model, ids, ordered tree, artboards, revision, and now format v2 are implemented and tested; `verified` needs the save/reopen + platform recording that `DOC-04`'s evidence partly supplies. |
| DOC-02 | verified | **building.** Tree, nesting, lock/hide with inheritance, drag reorder, group/ungroup, Arrange, duplicate, thumbnails. Missing: isolate mode, the target/locate column, nested thumbnails, layer-into-layer drag. |
| DOC-03 | verified | **building.** One validated command path, transactions, undo/redo with exact inverses, refusal codes. Nothing known is missing; it lacks the acceptance fixture that `verified` requires. |
| DOC-04 | verified, or partial with recorded limits | **building, close to partial.** Save/open/recover/save-as, asset portability, autosave snapshots, and crash recovery all work and are evidenced; missing an explicit limits statement and the in-place autosave question above. |
| PATH-01 | building (rectangle and ellipse) | **building, now the full list** — rectangle, ellipse, line, polygon, star, arc, and drawn rounded corners. Missing: spiral, grid, flare, and live corner reshaping. |
| SEL-01 | building (pointer and keyboard object selection) | **building.** Click, shift-click, marquee, select-all, Escape, inherited locks. Missing: direct selection, lasso, anchor-level selection. |
| SEL-03 | building (reorder, group, ungroup) | **building.** Reorder, group, ungroup, arrange, duplicate, new layer, locked-aware delete. Missing: **distribute, copy/paste, and global edit**. |
| TYPE-01 | building (plain point text) | **building.** Point text with exact-inverse commands, a measured box, alignment, size, colour. Missing: **area text, text on a path, threaded text**, and typography UI beyond the options bar. |
| IMAGE-01 | building (place, embed, link, relink, crop, masks) | **building.** PNG/JPEG Place and Place Linked, content-addressed embedded assets, external linked sources, missing-link placeholder/relink, non-destructive crop, and raster alpha masks with exact-inverse commands. Still missing: clipping masks, tracing, generic mask editing, and colour management. |

The honest summary: the phase table is accurate about what was expected, and PATH-01 was the only row
on the owner's list whose content was actually absent; the others are missing *parts* of rows already
marked `building`. The largest genuinely unbuilt items are area/threaded text, link/relink and masks,
distribute and copy/paste, isolate mode, and the PERF-01 budget decision — each needs an approved
slice, and none of them is a one-file change.

**Next, in the order I would take them** (each still wants the owner's approval before it starts):

1. `SEL-03`: copy/paste (Ctrl+C/X/V, with Illustrator's paste offset) and distribute.
2. `TYPE-01`: area text (a box that wraps), then threaded text between boxes.
3. `IMAGE-01`: link/relink (a link is already content-addressed, so relink is a swap) and a crop
   rectangle that clips an image.
4. `DOC-02`: isolate mode and the target/locate column, which the Layers panel still lacks.
5. `PERF-01`: the memory budget decision, which is the only Phase 1 item that cannot be closed by work.

## Tool options bar and the grouped shape tool (2026-10-14, owner request)

The owner asked for a small horizontal bar that changes with every tool, "like the one in
Illustrator", and for the rectangle and the ellipse to be one shape tool. Both are Illustrator
conventions, and both are now in the shell (`feat/tool-options-bar`, issue #50).

**What was built**

- `src/app/ui/toolOptions.ts` (new, pure): `TOOL_GROUPS` — the palette as three slots
  (Selection, Shape, Type) with Rectangle and Ellipse as two members of the shape slot — plus
  `displayToolFor` (the slot shows the member in use, or the one last picked),
  `hasSelectedText`, and `toolOptionsModel(tool, selection, document, defaults, canRun)`, which
  returns the bar's controls as data.
- `src/app/shell/ToolOptionsBar.tsx` (new): Illustrator's Control panel in Vectr's chrome, under
  the menu bar. Selection tool → X/Y/W/H readouts and the object commands the state allows; shape
  tool → the Rectangle/Ellipse switch, the next shape's fill, a Stroke readout; Type tool → size,
  horizontal alignment, colour, and a hint saying whether they apply to the selection or the next
  text object.
- `src/app/shell/ToolPalette.tsx`: rewritten around the groups, with the corner-triangle flyout
  (also on right-click) listing the members and their `M` / `L` keys.
- `workspaceStore.creationDefaults`: the shape the slot shows and the fill, size, alignment, and
  colour the tools draw with, so the bar's controls actually mean something.
- `setToolShapeMember`, `setToolShapeFill`, `setToolTextFill`, `setToolTextSize`,
  `setToolTextAlign` in `src/app/actions.ts`: each edits the selection when it can take the change
  (one undo entry, like any style or text edit) and otherwise sets what the next object uses.
  `tool.rect` / `tool.ellipse` route through `setToolShapeMember`, so the palette, the flyout, the
  bar's switch, and the keyboard shortcuts always leave the slot showing the same tool.
- `createRect` / `createEllipse` take the fill to draw with, and `CanvasView` reads the defaults
  when it creates a shape or a text object.

**Evidence**

- 129/129 unit tests pass, including three new cases: the group table and member memory, the bar's
  per-tool model (empty state, shape row, type row, selection row, gated commands), and that
  picking a member anywhere remembers it.
- New packaged report `[vectr-ui]`, 7/7 steps: the palette shows three slots with a shape flyout,
  clicking the Type slot changes the bar, the Type tool draws with size 42 / centre / `#7c6cf5`,
  the bar's switch activates the member it names, a drag draws one ellipse with the chosen fill, the
  Selection row reports X/Y/W/H and enables Duplicate, and the flyout switches members.
- Total packaged evidence is now **65 steps across six reports**.

**Two things the work exposed, both fixed**

1. `runEditorAction('tool.ellipse')` set the tool but not the remembered member, so picking Ellipse
   from the flyout and then switching tools made the shape slot fall back to Rectangle. Every tool
   entry point now goes through `setToolShapeMember`.
2. The new smoke report first failed because its synthetic drag used `pointerId: 2`;
   `setPointerCapture` rejects an id that is not an active pointer, so the gesture never started.
   A mouse is pointer id 1, and the harness now drags as one — the same class of lesson as the Type
   tool bug: a scripted event is only evidence when it goes through the browser's real path.

**Divergences** are recorded in `docs/DECISIONS.md` (read-only geometry readouts, no
Appearance/Align/Transform sections, no corner-radius control because the renderer does not draw
rounded corners, stroke as a readout, and a fixed quick-fill palette).


## Phase 1 — exit audit (2026-10-14, after the owner asked whether it is really done)

The owner asked for the epic's exit criteria to be checked one by one rather than taken on trust.
Each criterion below was verified against evidence produced on `main`, and the two shortfalls found
were closed in the same session (`fix/phase-1-exit-evidence`).

| Epic exit criterion | Verdict | Evidence |
| --- | --- | --- |
| A user can create, edit, save, reopen, and recover a layered document with rectangles, ellipses, groups, text, and **images** | **Met** | `[vectr-file]` 11/11 saves and reopens a document containing a nested group, text and a placed image, then resaves it byte-identically; images shipped as issue #17 (`IMAGE-01`) and are drawn from their asset in `[vectr-stress]` |
| Every visible edit is one bounded transaction, and no failed command leaves a partial mutation | **Met** | `[vectr-smoke]` asserts one-entry drag, group, text edit; `runPlan` rolls back a refused plan; the command path returns a code without mutating |
| Save/reopen preserves stable IDs, layer order, nesting, and asset bytes | **Met** | Round-trip fidelity test over every node kind; asset bytes verified by content hash on open; `[vectr-file]` resave is byte-identical |
| Canvas paint order equals layer-tree order at every moment | **Met** | `buildScene` walks the tree once; tests assert scene order equals tree order after grouping and arranging |
| The spike records total-process, JS, WASM, and GPU memory plus redraw, resize, **zoom**, replacement, and repeated load/unload, with an explicit verdict | **Met (verdict: amended, not met)** | `.ecc/benchmarks/phase-one/summary.json`: working set 817 MiB, private 995 MiB, **GPU 280 MiB**, `wasmBytes` 7.3 MB, `maxHeapBytes` per entry, scenarios `fixture`/`resize`/`replace`/`unload`, leak verdict "retained scene objects returned to zero". **Zoom was missing** and is now recorded in `[vectr-memory]`: 0.25× 7.6 ms · 1× 1.0 ms · 2× 0.6 ms · 4× 0.1 ms |
| Memory behavior on representative **and stress** documents is recorded | **Met, budget undefined** | Representative: 453.5 MiB (`[vectr-file]`). Stress: **792.6 MiB working set** with 1,000 shapes + 48 distinct images (157 KiB of PNG bytes, ~27 MiB decoded), 795.6 MiB after save, 799.8 MiB after reopen, 799.3 MiB after close with **0 decoded images held**. No owner-approved budget exists to test against (see below) |
| Catalog entries and `docs/PROGRESS.md` are updated in the same pull request as each behavior change | **Met** | Every slice PR carried its catalog and progress update |

**The two shortfalls, now closed:**

1. **Zoom had no recorded evidence** in any run, although the criterion names it. `[vectr-memory]`
   now draws the stress scene at four zoom levels and records each time.
2. **The decoded-asset cache was unbounded per asset id.** The epic's own architecture constraint
   says renderer caches must be "derived, bounded, and explicitly disposed", and a session that
   opened several documents would have accumulated their pixels. `EditorRenderer.retainAssets()`
   now releases every decoded image the current document does not need, the canvas calls it whenever
   the asset set changes, and `RenderStats.decodedAssets` makes the bound observable — the packaged
   run asserts it returns to 0 when the document is closed.

**One owner decision is still open, and it is not something I should invent: there is no approved
memory budget.** `docs/DECISIONS.md` records that "the exact budgets need owner approval in the
benchmark", and no approval is on file. The numbers above are therefore recorded against an
undefined target. Measured behavior worth deciding against:

- An empty editor with a small document sits at ~**453 MiB** whole-app working set.
- The stress document (1,000 shapes + 48 images) adds ~**340 MiB**, reaching ~**793 MiB**.
- Closing the document releases the decoded cache (48 → 0 images, registry empty) but the process
  working set does **not** fall back to the baseline within the measured window (~799 MiB): CanvasKit's
  WASM and GPU allocations are not returned to the operating system promptly. A fresh window starts
  clean, which is why this is recorded as a behavior to budget around rather than a leak — the
  leak check in the spike verdict passes, and retained scene objects return to zero.


## Phase 1 — complete

**Product statement, demonstrated on the packaged Windows build: a user can create, edit, save,
reopen, and recover a layered document.**

All six approved slices are merged to `main` — editable shapes (#18), layers and groups (#20),
plain text (#16), images (#17), durable local documents (#19) — on top of the renderer spike (#15,
optimized in #23) and the workspace shell (#28), with the aggregate-inverse command work (#34) that
makes a composed gesture one undo step and a UI conformance pass (#36).

Exit evidence, all produced in this session on `main`:

- `npm run typecheck` clean, `npm run build` clean, `npm test` **119/119**.
- `electron . --smoke=stress` on the production bundle passes **37/37** recorded steps across three
  reports:
  - `[vectr-smoke]` **18/18** — create, select, drag as one history entry, undo/redo, marquee, a
    rejected command, delete with selection pruning, group as one entry, undo-ungroups, text
    creation and one-entry editing, an invalid text style rejected, and a missing font retired.
  - `[vectr-file]` **11/11** — save, dirty-state clearing, an edit after save, reopen restoring the
    layer tree, geometry, text and the image, a byte-identical resave (3208 bytes), a clean
    reopened document, recovery snapshot written, recovery restoring unsaved work, recovery
    cleared, and a memory record of **453.5 MiB whole app** with one image asset.
  - `[vectr-stress]` **8/8** — a real PNG imported and drawn from its asset, undo/redo of the
    placement, an unavailable font reported rather than silently drawn, and **1,004 shapes in 16
    buckets at render p95 1.0–1.3 ms over 60 frames** against the 33 ms interaction target.

Exit criteria from the epic, with where each is proven:

| Criterion | Evidence |
| --- | --- |
| One authoritative versioned document with stable ids and an ordered tree | `DOC-01`; 119 tests; manifest round trip |
| One validated, serializable, undoable command path for every mutation | `DOC-03`; every rejection has a code; `batch`/transaction history |
| Bounded transactional undo/redo, a drag or text edit as one entry | `DOC-03`; the smoke's one-entry steps |
| Layer list, multi-selection, reorder, group/ungroup, nesting, paint order | `DOC-02`/`SEL-03`; the smoke's group steps; paint-order tests |
| Plain text with content, position, size, color, multiline, missing-font behavior | `TYPE-01`; the substitution report in the smoke |
| Images into content-addressed assets that join selection, movement, ordering, history | `IMAGE-01`; the smoke's import/undo/redo/draw steps |
| New/open/save/save-as, manifest plus asset directory, validation, dirty state, failure-safe writes | `DOC-04`; the `[vectr-file]` report and the file tests |
| Crash recovery offered explicitly, discarding the only lossy path | `DOC-04`; one rolling snapshot, tested |
| No JSON-embedded base64 assets and no whole-document undo snapshots | Asserted by test; history stores inverses |
| Memory recorded for a stress document after save, reopen, and close | `[vectr-memory]` 6/6: 792.6 MiB stress working set, 799.8 MiB after reopen, 799.3 MiB after close with 0 decoded images held — see the exit audit above |

Recorded gaps and limitations, so Phase 2 starts from an honest baseline:

- **Platform coverage is Windows only.** macOS and Linux build and launch are still unverified, which
  is why the catalog entries stay `building` rather than `verified`.
- **No GUI automation.** Drag, the inline text editor's overlay, the native dialogs, and the window
  close guard are verified by their pure logic, by the store-level steps, and by construction — not
  by driving the real window.
- Documented divergences from Illustrator remain (`docs/DECISIONS.md`), including read-only
  geometry/stroke fields, no rulers/guides/workspaces, no isolation mode, no duplicate/copy-paste,
  no vector clipping masks or image tracing, no area text or character styles, and Layers thumbnails.
- One editor window and one document at a time; no tabs or multiple documents.
- The recovery snapshot keeps one rolling copy with no merge, so a crash after a long unsaved
  session can lose the state from before that session's last snapshot.
- **The renderer gate is not fully closed.** `PERF-01` stays open with the recorded numbers: the
  frozen 1,000-shape stress document renders at p95 1.0–1.3 ms, but the #25 comparison's
  **10,000 loose primitives** case still misses the 33 ms target at 89.8 ms for CanvasKit
  (and 125.6 ms for the Vello candidate). That is a Phase 2 decision with revisit triggers
  (wasm threads with COOP/COEP, a retained-scene renderer, or a different runtime), not something
  this phase resolved.

Phase 2 inherits a versioned document with stable ids, a single validated command path, a measured
renderer, a working layer tree, and a project format the compiler can read.

## Done

- Documentation-only repository setup.
- Agent rules, planning record, decision log, and GitHub templates prepared.
- Stack-neutral agent roles, hooks, and planning/tracing workflows prepared.
- Agent-first delivery, branch naming, and progress-tracking policies recorded.
- Private GitHub repository created and configured as `origin`; the initial
  governance and planning branches were pushed. Later planning changes are
  currently local and unpushed.
- Master delivery plan revised: core reconstruction first; compiler next; MCP,
  cloud services, and proposal extensions afterward.
- Core architecture constraints for future MCP and built-in-agent support
  recorded before implementation begins.
- IDE work explicitly deferred beyond core parity, compiler, known extras, and
  future owner-selected expansion.
- Mandatory catalog and progress-update rules recorded for every capability
  change and handoff.
- Phase 0 direction approved pending a bounded renderer/memory benchmark:
  Electron + React + TypeScript, Windows-first testing, early macOS/Linux
  launch checks, renderer-independent document/command model, and TSX/Tailwind
  compiler contract.
- Memory efficiency elevated to a product requirement and future release gate.
- Repository stays private until the main Illustrator/compiler project is
  complete; no visibility change is authorized before then.
- Independent architecture review conditionally supports Electron, subject to
  the renderer/memory benchmark; no benchmark measurement or platform launch
  has been completed.
- Parity catalog v1 created with stable capability IDs, status definitions,
  minimum acceptance behavior, compiler support states, and the first proposed
  implementation slice.
- Phase 0 planning, catalog, and the benchmark harness were consolidated into
  `main`; Phase 0 itself remains open until the blocked benchmark produces
  evidence for the Electron/SVG decision.
- Benchmark harness started on `chore/renderer-memory-benchmark`: source test
  and UI production build pass. An initial Electron Builder runtime-packaging
  stall was repaired before the packaged Windows evidence run.
- Packaging was repaired and five packaged Windows synthetic-renderer runs
  completed. They show full-document SVG misses the stress interaction target;
  they do not verify real edited-document save/reopen, undo/redo, or recovery.
- Tauri comparison setup reached Rust, WebView2, Vite, and Cargo dependency
  compilation. It cannot yet produce an executable because the benchmark
  machine has no MSVC `link.exe`; two approved Build Tools installation attempts
  exited without registering Build Tools or installing that linker.
- Phase 0 platform decision completed after independent review: Electron +
  React + TypeScript + Tailwind + Vite is the development baseline; the
  full-document SVG renderer is rejected. CanvasKit/Skia is the next renderer
  candidate and must pass a bounded measured spike before editor work.
- Agent completion rule added: owner review/testing happens only after agents
  complete the approved outcome and their planned validation.
- Issue and pull-request workflow adopted (PR #21): every phase owns an epic
  issue created up front (#1–#14), sub-issues are generated when a phase starts,
  agents choose the phase's pull-request strategy, and the owner reviews, tests,
  and decides every merge. Phase 1 sub-issues #15–#20 are linked to epic #3.
- Tailwind installed as approved; `npm run typecheck` added; the Phase 0 harness
  identity is scheduled to move to the Vectr app identity in slice 2.
- Phase 1 slice 1 delivered (issue #15, branch `feat/canvaskit-renderer-spike`):
  frozen document-shaped fixtures for primitives, text, images, and nested groups
  at empty/representative/stress sizes; a WebGL CanvasKit renderer with retained
  objects, shared content-addressed fixture assets, and explicit disposal; a
  defined interaction methodology; and five packaged runs recorded in
  `.ecc/benchmarks/phase-one/`.
- Bundled Inter (SIL OFL 1.1, license included) because `canvaskit-wasm@0.42`
  exposes only `FontMgr.FromData` and no system font manager.
- Renderer spike verdict: **FAIL** — worst stress interaction p95 99.9 ms against
  the retained 33 ms target, with draw submission alone at 74.6 ms. Leak check
  passed (retained paths/images/paragraphs returned to zero after 10
  build/draw/release cycles); peak whole-app working set 817 MiB, private bytes
  995 MiB, GPU process 280 MiB across four processes. Full numbers and the gate
  definition are in `docs/PARITY_CATALOG.md` ("Renderer evidence (PERF-01)").
- Phase 1 slice 1b delivered (issue #23, branch `enhance/renderer-picture-replay`):
  a recorded-picture draw path (at most 16 Skia pictures over buckets of
  consecutive top-level roots), per-bucket invalidation for edits, cached paints
  with batch eviction, an edit scenario in the suite, per-mode verdicts, and a
  `--directory=`/`--contents=` runner for scoped evidence runs and quick checks.
  Renderer diagnostics now forward to stdout so a failed or hung run is visible.
- Optimization verdict: still **FAIL**, but the worst stress interaction dropped
  from 99.9 ms to 82.2 ms across five packaged runs. Nested groups at 10,000
  leaves now pass (34.8 → 21.4 ms), text at 1,000 nodes 32.2 → 12.4 ms, images
  3.6 → 2.5 ms, 1,000 primitives 7.5 → 7.3 ms. Text at 10,000 nodes is marginal
  (35.0 ms); 10,000 loose primitives remain the failing case. The remaining cost
  is GPU-side per-draw overhead across roughly 20,000 anti-aliased path draws per
  frame, not JS-to-WASM work. Edit cost (re-record one bucket): 1–7 ms at 1,000
  nodes, 22 ms at 10,000 text nodes, 54–61 ms at 10,000 loose primitives. Leak
  check passed in both modes; peak whole-app working set 861 MiB across four
  processes.
- The workflow and renderer stack merged into `main`: #21 (workflow), #22 (slice 1,
  `8c8f72c`), #24 (slice 1b, `325508e`), #26 (slice 1c comparison, `601c32e`), and
  #27 (small-vs-big merge policy plus mandatory self-review, `c0613de`).
- Phase 1 slice 2 delivered (issue #18, PR #30, branch `feat/document-command-core`):
  versioned document model with structural sharing (`src/doc/types.ts`,
  `document.ts`), stable rejection codes (`validate.ts`), one validated command
  path with inverse commands (`commands.ts`), bounded history with single-entry
  drag transactions (`history.ts`), pure hit testing (`hitTest.ts`), a
  paint-order scene builder (`src/render/scene.ts`), the editor renderer on the
  accepted recorded-picture path with per-bucket invalidation
  (`src/render/EditorRenderer.ts`), the editor store with one `dispatch` entry
  point (`src/state/documentStore.ts`), and the editor shell (toolbar, canvas with
  rect/ellipse tools, marquee, drag transactions, zoom/pan, layer list, shortcuts).
- The app identity is now `vectr` / `Vectr` / `com.vectr.app`, the benchmark
  runner targets `Vectr.exe`, and the Phase 1 benchmark harness stays reachable
  with `?benchmark` inside the same app.
- Slice 2 evidence: `electron . --smoke=stress` passes all nine command-path steps
  and measures 1,001 shapes in 16 recorded buckets at **render p95 1.10 ms** over
  60 frames (scene build 4.4 ms), with 48 unit tests passing and clean typecheck
  and build.
- Bugs found and fixed while building the slice: `replaceNode` never matched the
  document root (root-level inserts silently did nothing); `History` used a
  TypeScript parameter property that Node strip-only mode rejects; a locked group
  did not lock its subtree in hit testing; and a PowerShell rewrite of
  `package.json` added a UTF-8 BOM that broke the Vite build.
- Phase 1 slice 2b, the UI shell alignment (issue #28, PR #33, branch
  `feat/ui-shell-alignment`, stacked on #18): the shell is now a modern Illustrator
  rather than a placeholder — menu bar with Illustrator's menu structure
  (`src/app/MenuBar.tsx`, `menuModel.ts`), docked left tool palette with V/M/L and
  original icons (`ToolPalette.tsx`, `icons.tsx`), right panel dock with collapsible
  tabbed groups (`src/app/panels/PanelDock.tsx`), Layers panel with disclosure, eye,
  lock, and a reserved thumbnail slot (`panels/LayersPanel.tsx`), read-only
  Properties, Appearance, and Color panels, status bar, theme tokens
  (`src/styles.css` `@theme` plus `src/app/theme.ts`), one action table shared by
  menus, palette, and keyboard (`src/app/actions.ts`), an Illustrator-default
  shortcut map (`src/app/shortcuts.ts`), pure viewport arithmetic
  (`src/app/viewportOps.ts`), and workspace state split out of the document store
  (`src/state/workspaceStore.ts`) so layout changes stop waking document subscribers.
- Slice 2b evidence: `electron . --smoke=stress` passes all nine command-path steps on
  the new shell and measures 1,001 shapes in 16 recorded buckets at **render p95
  1.10 ms** over 60 frames (scene build 3.5 ms), WebGL; 64 unit tests pass (16 new
  shell tests) with clean typecheck and build.
- Slice 2b bug found and fixed by the new tests: Hide/Lock over several selected nodes
  first shared one transaction, and a transaction keeps only the first inverse, so
  undo restored one layer and left the others hidden. Flag changes now record one
  entry per node, and the aggregate-inverse fix is logged as a follow-up instead of
  changing the command model inside a UI slice.
- Phase 1 slice 2c, the aggregate inverse (issue #34, branch `feat/aggregate-inverse`):
  a transaction may contain many commands and undo/redo as one history entry. New
  `batch` command variant with an atomic fold and an inverse of the step inverses in
  reverse order (`src/doc/commands.ts`), `transactionEntry()` choosing plain, compact,
  or aggregate entries with `peekUndo()`/`peekRedo()` for the Edit menu and tests
  (`src/doc/history.ts`), and multi-object Hide/Lock back to one transaction
  (`src/app/actions.ts`) so they are one undo step as they are in Illustrator.
- Slice 2c evidence: `electron . --smoke=stress` passes 9/9 command-path steps with the
  drag still one entry and 1,001 shapes in 16 buckets at render p95 1.00 ms over 60
  frames (scene build 3.5 ms); 74 unit tests pass (10 new aggregate-inverse tests);
  clean typecheck and build.
- UI conformance pass (branch `enhance/ui-conformance`), after the owner's direction that the
  shell was drifting from Illustrator: Electron's default application menu is removed so the
  window has one menu bar instead of two, Alt+letter opens menus by mnemonic with the letter
  underlined in the title, Escape cancels instead of deselecting (Deselect stays
  Ctrl+Shift+A), panel groups gained Illustrator's flyout menu (the Layers flyout runs the
  object commands), the tool palette's invented corner letter and the status bar's revision
  counter are gone, and panel tabs are sentence case. Sixteen divergences remain live, all of
  them features Vectr does not have yet rather than styling chosen differently.
- Phase 1 slice 3, layers, groups, and ordering (issue #20, branch `feat/layers-groups`,
  PR #37): Group, Ungroup, the four Arrange commands, and Layers-panel drags are plans
  composed from `insertNodes`/`moveNode`/`removeNodes` (`src/app/arrange.ts`,
  `src/app/layerDrag.ts`), so no document command was added and each gesture is one undo step
  through the #34 aggregate inverse. The Layers panel became interactive (drag reorder and
  drop-into-group with Illustrator's before/inside/after targets, Shift range selection,
  double-click/F2 rename, Delete, arrow-key navigation) and both the canvas and a layer row
  gained Illustrator's right-click object menu (`src/app/ContextMenu.tsx`,
  `contextMenus.ts`). Object and Type menus gained a real submenu (Object > Arrange). The
  deferred `locked` validation code now exists and is inherited from ancestors, so a locked
  layer refuses transform, style, move, delete, and drops into it; `isLocked` replaces the
  `invalid-parent` wart recorded in #18.
- Phase 1 slice 4, plain text (issue #16, branch `feat/plain-text`, PR #38): `TextNode` is a
  fourth node kind with content, a stored measured box, font family, size, alignment, and
  leading (`src/doc/types.ts`, `document.ts`), reached through two new commands (`setText`,
  `setTextStyle`) with exact inverses and validation, plus `estimateTextSize` as the pure
  fallback measurement. The renderer loads the bundled Inter face once
  (`Typeface.MakeTypefaceFromData`), caches one Skia font per family/size, measures lines from
  glyph advances, draws multiline text with alignment, and reports any unavailable family as a
  substitution instead of failing silently (`[vectr-font]` on the console,
  `RenderStats.substitutedFonts` in the canvas notice, a warning row in Properties, and a
  packaged smoke step). The Type tool (T) places and edits text in place through a real labelled
  textarea; double-clicking a text object edits it; the Type menu (align L/C/R, size up/down),
  the Properties font-size field, and clickable Color swatches that apply a fill to shapes and
  text all ship with it.
- Phase 1 slice 5, images (issue #17, branch `feat/images`, PR #39): an `ImageNode` holds only
  a content-addressed `assetId` and its box; the bytes live in a runtime asset registry
  (`src/state/assetRegistry.ts`) keyed by `sha256-<hex>`, and the document carries an `AssetRef`
  in its existing `assets` list. Import rules (PNG/JPEG, ≤ 20 MiB, ≤ 40 MP, ≤ 512 assets) run
  before anything is decoded or dispatched and report a reason through a new
  `documentStore.reportError`. `placeImage` inserts the node and registers the asset in one
  undoable step whose inverse removes both as a batch (and leaves a shared asset alone);
  `addAsset`/`removeAsset` cover the other direction and `removeAsset` refuses an asset an image
  still uses. The scene carries the asset id, the renderer decodes once per asset, draws with
  `drawImageRect`, and reports an asset it never received through `RenderStats.missingAssets`.
  `File > Place…` (Ctrl+Shift+P) opens the platform dialog through the preload bridge — the main
  process reads the file — and dropping image files on the canvas places them too.
- Slice 5 evidence: `electron . --smoke=stress` passes **25/25** steps, including `image
  imported` (8×8 pixels, 89 bytes, content key `sha256-ab57fee…`), `image undo removes node and
  asset`, `image redo restores both`, and `image drawn from its asset`, with 1,004 shapes at
  render p95 1.30 ms; 107 unit tests pass (10 new) with clean typecheck and build.
- Bug fix, owner-reported: **the Type tool did nothing.** A real mouse-down ran the browser's default
  focus change after the canvas handler, blurring the inline text editor the same click had just
  opened; its blur committed empty text and the empty-object rule discarded it. Fixed at the source
  (`preventDefault` on the canvas pointer-down for the Text tool) plus a one-shot stray-blur recovery
  in the editor. The gap that let this ship: the text tests covered commands and saving but never the
  interaction, and a first DOM-level test passed misleadingly because `dispatchEvent` does not run
  browser default actions. A packaged `[vectr-text]` report now drives the real canvas, blurs the
  editor the way a real click does, and proves typing works. Evidence: 126 unit tests and 58 packaged
  steps across five reports.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/layers-thumbnails`): Layers rows now
  show **live thumbnails** rendered by the real renderer from its recorded picture (no approximation,
  so a preview cannot disagree with the canvas). Deliberate limits, each asserted in the packaged run:
  top-level layers only, the first 12 rows, and a refusal when a bucket holds several roots rather
  than a preview that would show a layer's neighbours. Evidence: 51 packaged smoke steps across four
  reports, including `layer thumbnail renders a real preview` (144 bytes of PNG), `the thumbnail
  decodes as a 28×28 image`, and `a chunked bucket refuses a misleading thumbnail`.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/layers-panel-actions`): the Layers
  panel gained the foot Illustrator has — New Layer, Duplicate Selection, and Delete Selection —
  reachable from the panel foot, the Layers flyout, and the row context menu. `duplicateSubtree`
  deep-copies with fresh ids while sharing content-addressed image assets, and delete now uses one
  shared locked-aware policy everywhere. Thumbnails followed in their own branch (see the entry above). Evidence: 126 unit tests (5 new) and 48
  packaged smoke steps across four reports.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/unsaved-changes-dialog`): the
  unsaved-changes warning is now Vectr's own modal instead of a native operating-system message box
  (`src/app/shell/UnsavedChangesDialog.tsx` with the copy in `src/app/files/unsavedPrompt.ts`,
  `aria-modal`, focus on Save, Tab kept inside, Escape cancels, buttons disabled while saving), and
  the same dialog now guards **New** and **Open**, which previously discarded unsaved work without
  asking — a real data-loss bug. Cancelling a save keeps the prompt open; discarding on close still
  writes the recovery snapshot first. Evidence: 121 unit tests (2 new) and 45 packaged smoke steps
  across four reports, including two new steps proving the guard raises the prompt and keeps the work.
- Phase 1 slice 6, durable local documents (issue #19, branch `feat/durable-documents`, PR #40):
  the project format (`src/file/format.ts`, `serialize.ts`, `validate.ts`, `atomicWrite.ts`,
  `recovery.ts`) — a `<name>.vectr/` directory with a canonical, byte-stable `manifest.json`, a
  separate `metadata.json`, and content-addressed `assets/<key>.<ext>` files, with no base64 in
  the manifest. `serializeDocument`/`deserializeDocument` are pure and round-trip exactly;
  `verifyAssets` checks presence, byte length, and content hash on open; version, foreign-file,
  JSON, and document-validation failures are refused with a code and never a partial load; saves
  write assets first and rename the manifest into place, so an interrupted save leaves the
  previous project intact, and prune unreferenced assets. New, Open, Save, Save As, and Recover
  Unsaved Work ship with Illustrator's chords, a dirty marker, status-bar state, and a native
  close guard; recovery is one rolling snapshot (30 s while dirty and before unload, no merge,
  newest wins, cleared on save).
- Slice 6 evidence: the packaged `[vectr-file]` run passes **11/11** steps on the real
  filesystem — `save writes a project`, `saving clears the dirty state`, `an edit after save is
  dirty`, `reopen restores the layer tree`, `reopen restores geometry, text, and the image`,
  `a reopened document resaves byte-identically` (3208 bytes), `reopened document is clean`,
  `recovery snapshot is written`, `recovery restores the unsaved work`, `recovery clears after it
  is consumed`, and `memory recorded after save and reopen` (**453.5 MiB** whole app with one image
  asset); 119 unit tests pass (12 new) with clean typecheck and build.
- Repository structure cleanup, on the owner's request (PRs #43 and the `chore/src-app-structure`
  follow-up): the proposal page and the wordmark moved out of the root into `docs/`, generated logs
  were deleted, scratch (`.ecc/tmp/`, `.ecc/issues/`, `tools` build output) is ignored, the missing
  root `README.md` and a `docs/README.md` index were added, an `npm run smoke` script exposes the
  evidence run, and `src/app/` was regrouped by role into `shell/`, `canvas/`, `menus/`, `panels/`,
  `editing/`, `files/`, and `ui/` with the benchmark window moved to `src/bench/`. Nothing was
  renamed and no behavior changed: 99 import specifiers rewritten, identical bundle hash, 119/119
  tests, and 37/37 packaged smoke steps. The audit and the layout decision are in `docs/PLAN.md`
  and `docs/DECISIONS.md`.

## Next

- **Phase 1 is complete** (see the section at the top of this file). Phase 2 now has an ECC-derived,
  dependency-ordered planning set: issues #64-#71 under epic #5 and the proposed plan in
  `docs/PLAN.md`. They are not agent-ready: multi-artboard coordinates, clipboard scope, RGB paint
  scope/initial blend modes, and vector clipping representation need owner decisions before any
  implementation starts. The one carry-over decision is the renderer: `PERF-01` stays open for the
  10,000-loose-primitives case recorded in issue #25.

### Older next-step notes, kept for context

- **Renderer gate amended by measurement (issue #25).** A candidate comparison ran
  end to end with criteria frozen before measurement, five packaged runs per
  candidate, on the same fixtures and protocol:
  - CanvasKit recorded-picture: 1,000 live layers 5.7 ms (pass), 10,000-leaf nested
    groups 19.2 ms (pass), 10,000 loose primitives 89.8 ms (**fail**); peak working
    set 861 MiB with a 271 MiB GPU process.
  - `vello_cpu` 0.3.0 built for wasm32 with SIMD128 (VectorCraft's rasterizer):
    1,000 live layers 8.3 ms (pass), 10,000-leaf groups 39.3 ms (fail), 10,000 loose
    primitives 125.6 ms (**fail**); peak working set 727 MiB; leak-clean.
  - VectorCraft's own native bench on this machine: 37.2 ms for 20,000 simpler
    shapes at 2880×1800 with worker threads (their README claims ~27 ms).
  - Not measured, not claimed: resvg-wasm/tiny-skia and CanvasKit WebGPU.
  - Outcome: no measured candidate meets 33 ms on 10,000 loose always-visible
    primitives, so the gate is **amended, not met**; CanvasKit recorded-picture is
    accepted with published limits and `PERF-01` stays open with revisit triggers.
    Evidence: `.ecc/benchmarks/renderer-comparison/`.

### Superseded next-step notes (everything listed here shipped during Phase 1)

- **Owner action: review and merge the aggregate-inverse pull request** (issue #34):
  a transaction may now contain many commands and undo/redo as one entry, and
  multi-object Hide/Lock are one undo step again. Classified big: it changes the
  command/undo model. Merged already: #21, #22, #24, #26, #27, #29, #31, #32, #30
  (slice 2), #33 (UI shell alignment).
- The UI shell alignment is merged (issue #28, PR #33), so the menu bar, tool palette,
  panel dock, theme tokens, and Illustrator-default shortcut map are the shell Phase 2
  builds into. `UI-01` stays `building` until save/reopen and platform coverage exist
  (#19) and the eighteen live divergences shrink.
- After #34: Phase 1 continues in order: #20 (layers and groups: interactive tree,
  reorder, group/ungroup, rename — composed edits are now one undo step), #16 (plain
  text), #17 (images), #19 (durable local documents, which also retires the missing
  File menu).
- If #34 is declined, the fallback is the #28 behavior: one history entry per node for
  multi-object flag changes, which is correct but diverges from Illustrator.
- **UI direction recorded and enforced (PRs #29 and #31).** Vectr's interface is a
  modern Illustrator (`AGENTS.md`, Product identity; `docs/DECISIONS.md`, 2026-10-14;
  catalog `UI-01`). Interface work must state its Illustrator mapping in its issue and
  pull request, divergence needs a recorded reason, and Adobe or VectorCraft assets,
  screenshots, or branding are never used.
- Issue #28 owns the shell alignment (menu bar, left tool palette, right panel dock,
  theme tokens, Illustrator-default shortcuts) and must land before Phase 2 adds
  tools, so no tool is built twice. Issue #20 must build the Illustrator-style Layers
  panel, docked in the same layout, with per-row visibility and lock.
- After #18 merges, Phase 1 continues in order: #20 (layers and groups), #16 (plain
  text), #17 (images), #19 (durable local documents) — one branch and one pull
  request each, with the UI mapping recorded for the slices that have an interface.
- `PERF-01` revisit triggers: wasm threads with COOP/COEP isolation, Phase 4
  profiling with culling and retained regions on realistic documents, or an
  owner-approved revision of the 10,000-loose-primitive limit.

## Known issues

The shipped product's current limits. Each is either a capability Vectr does not have yet or a
verification gap; none is a silent failure.

**Not built yet**

- Rulers, guides, grids, snapping, Smart Guides, and multiple artboards (`CAN-01`, `CAN-02`;
  Phase 2).
- Direct selection, lasso, anchor-level editing, and pen/Bézier paths (`SEL-01`, `PATH-02`).
- Object transforms — move, scale, rotate, reflect, shear, and numeric X/Y/W/H editing — plus
  align and distribute (`SEL-02`, `SEL-03`). The clipboard is absent: Ctrl+C / Ctrl+X / Ctrl+V
  and Ctrl+D are unbound, so copy, cut, paste, and Illustrator's paste offset do not exist.
  Duplicate does exist — the Layers panel foot, its flyout, the canvas and row context menus, and
  the Control panel's Selection row — but with no Object-menu item and no chord, since
  Illustrator's Ctrl+D is Transform Again.
- Appearance beyond a fill and the Line tool's stroke weight: stroke alignment, caps, joins,
  dashes, opacity, blend modes, gradients, and named swatches (`PAINT-01`–`PAINT-03`,
  `APP-01`). Properties and Appearance therefore report geometry and stroke as read-only values
  rather than offering controls that would change nothing.
- Isolation mode, vector clipping masks, compound paths, and Pathfinder-style booleans
  (`DOC-02`, `APP-02`, `PATH-04`, `BOOL-01`).
- Area text, text on a path, threaded text, and character/paragraph styles (`TYPE-01`–`TYPE-03`).
- Compiled React/Tailwind output itself: `COMP-01` and `COMP-02` are deferred until the core
  parity gate, although the document model is already the compiler's intended input.

**Verification gaps**

- No external GUI automation harness. Interaction evidence comes from `npm run smoke`, which
  drives the real DOM with scripted pointer and key events; native dialogs, true OS-level input,
  and the window close guard are covered by their pure logic and by construction rather than by
  driving the window.
- Platform coverage is Windows only. macOS and Linux build and launch are unverified, which is
  why catalog rows stay `building` rather than `verified`.
- No knowledge graph exists (`graphify-out/graph.json` is absent), so graph-first source
  exploration is unavailable until one is generated.
- The deferred Tauri comparison still cannot build on this machine (no MSVC linker). It is
  non-blocking and its temporary harness sits outside the repository.

**Accepted limits, recorded so they are not mistaken for defects**

- `PERF-01` is amended, not met: the frozen 1,000-shape document renders at p95 1.0–1.3 ms, but
  10,000 loose always-visible primitives run 82–90 ms against the 33 ms gate. Revisit triggers
  are recorded in `docs/PARITY_CATALOG.md`.
- CanvasKit does not return its WASM and GPU allocations promptly, so a session that closes a
  large document sits at its high-water mark until the window restarts. The recorded budgets
  (600 MiB idle, 1,200 MiB stress) are asserted in the packaged `[vectr-memory]` report, and the
  decoded-image cache is bounded and returns to 0 after close.
- Recovery keeps one rolling snapshot with no merge, so a crash after a long unsaved session can
  lose state from before that session's last snapshot.
- One editor window and one document at a time; no tabs.
- Deliberate Illustrator divergences are listed in `docs/DECISIONS.md`, one list per slice that
  added one. The record deliberately does not assert a running total: the counts stated here and
  in the catalog drifted every time a slice closed or opened a difference, so they now point at
  the lists instead of restating a number.
- `.ecc/tmp/*` scratch files and `.ecc/issues/*.md` (issue bodies used for creation) are
  untracked working files.

## UI-01 modern Illustrator shell refinement (2026-10-16, issue #62)

**Merged** as PR [#63](https://github.com/lleoparden/vectr/pull/63) (merge commit `7d849ed`).
The slice gave the existing editor a clearer modern-Illustrator hierarchy — layered chrome,
restrained hover/active/focus states, a quiet tool rail, and visibly separated dock tabs — without
changing the fixed shell geometry or any command behavior, and put a visible **Place image** /
**Link** pair in the Control panel that delegates to the existing embed and linked image flows
instead of pretending images are a persistent drawing tool.

**Evidence at the branch head:** `npm run typecheck`, `npm run build`, `npm test` (145/145), and
`npm run smoke` including the packaged UI steps for both image controls, plus `git diff --check`.

**Recorded verification gap:** normal- and high-DPI Windows desktop visual inspection was **not**
performed — the available UI-automation environment exposed no native desktop window to inspect.
The merge rested on the packaged smoke evidence, and a visual pass at the minimum supported desktop
width (contrast, and the new control pair not clipping) is still outstanding. It is recorded on the
pull request as well, so it is not mistaken for a completed check.

## Width profiles, first version (issue #141)

- **A stroke can vary along its path.** `Stroke.widthProfile` is one multiplier per path anchor; the renderer builds
  an outline from the flattened anchors and the interpolated widths and fills it with the stroke colour, so a taper
  is geometry rather than a brush. Closed paths become an even-odd outer/inner ring.
- **Object ▸ Path ▸ Width Profile** offers **Uniform, Taper Start, Taper End, and Bulge**; each is one
  `setWidthProfile` command with an exact inverse, and the menu greys out unless a single stroked path is selected.
- **Hit testing follows the band**: the hit test interpolates the width along each segment, so a tapered stroke is
  thin to click where it is thin. Unit tests pin both ends.
- **Format v7**: the field is optional, so v1-v6 files open unchanged and an older build refuses v7 rather than
  drawing a uniform stroke.
- **Evidence**: 353 unit tests (trapezoid area 1500 for a 1→2 taper, command values/inverse/refusal, thin and wide
  hit bands) and **159 packaged steps**; the new step applies Bulge to a three-anchor path in the packaged app,
  asserts one multiplier per anchor with the middle at 1, and undoes.
- **Declared limits:** **there is no Width tool** yet - profiles come from presets, not from dragging widths on the
  canvas; curves are flattened for the outline, and stroke alignment (inside/outside) and dashes are not applied
  to a profiled stroke. Those are the remaining #141 items.

## Live shape reshaping (issue #142, final verb)

- **A single parametric shape reshapes instead of scaling.** Dragging a selection handle on one rectangle,
  ellipse, polygon, star, arc, or line now changes its **width and height** (and position) through a new
  «resizeNode» command: the transform's scale stays 1, so stroke weight, dashes, and corner radius are not
  stretched, and the shape is still a live rectangle rather than a scaled one.
- **Rotated or pre-scaled nodes keep the old transform scale.** The frame maths for rotation lives in the scale
  path, and mixing the two would have made a rotated shape jump; that boundary is deliberate and recorded.
- **One undo entry per drag**, because the gesture already runs in a transaction; the command's inverse restores
  width, height, and position exactly.
- **Evidence**: 350 unit tests (the command's values and inverse, refusal of groups and non-positive sizes, the
  tool picking reshape for a live rectangle and falling back to scale for a rotated one) and **158 packaged steps**
  with the existing scale and rotation evidence still green.

**Declared limits:** reshape applies to unrotated, unscaled parametric shapes; corner-radius live widgets remain the
Properties/options field rather than a canvas handle; a compound path's own stroke still outlines only its first
contour. With that, **Phase 5.6 is complete in scope** and #142 closes.



## The stress report is gone (owner request, 2026-10-21)

- **The 1,000-shape stress report no longer runs at the end of the packaged suite.** «runEditorStress» and its call
  in the smoke harness were removed, so the run now logs **six reports (158 steps)** instead of seven: smoke, file,
  text, UI, path, and memory.
- **Memory coverage is unchanged:** the memory report still builds a 1,000-shape document with images, saves,
  reopens and closes it, and checks the 1,200 MiB budget - what was removed is the separate zoom/interaction stress
  pass that ran after it.
- The harness comment now says the stress case was removed on request rather than leaving a dangling flag meaning
  nothing.



## The Offset Path dialog (issue #142)

- **Offset Path now asks for its distance**, the way Illustrator does: a small modal with a number field, an
  Offset button, and Cancel/Escape. The command already took the distance, so the dialog is the only new surface;
  the smoke step drives it end to end - set 20, click Offset, and the copy comes out 140 wide from a 100 square.
- **The dialog's field keeps a draft** so a half-typed number is not clamped mid-keystroke, and Apply runs the
  existing one-undo copy. `applyOffsetPath` is the seam between the dialog and the command.
- **Evidence**: 346 unit tests unchanged and **166 packaged steps**; the offset step now asserts the dialog opens,
  sets a distance through the field, applies, and checks both the copy's size and that the original survived.

With that, **#142 is down to live shape reshaping** (and outlining a compound's own stroke, which the ring code
still reads one contour for).



## Offset Path (issue #142)

- **Object ▸ Path ▸ Offset Path** copies each selected shape's outline at a **fixed 10-unit** distance, leaving the
  original in place and selecting the copies. It goes through the batch command path, so the copies are one undo
  entry.
- **Direction is normalised:** a positive distance grows a closed contour whatever its winding. The first attempt
  offset inward for a clockwise square, which the area test caught (6400 instead of 14400); «offsetRing» now reads
  the contour's signed area and flips the sign itself.
- **Evidence**: 346 unit tests (a line offsets perpendicular by 10; a 100-square offsets to 14400 outward and 6400
  inward) and **166 packaged steps**; the new step offsets a 100×100 rectangle in the packaged app, asserts the copy
  is 120 wide and the original survives, then undoes.
- **Declared limit:** the distance is fixed rather than prompted - Illustrator opens an Offset Path dialog. A
  numeric dialog is the next step here, and the command already takes the distance as a parameter, so only the
  prompt is missing.

Still open on #142: the Offset Path dialog, live shape reshaping, and outlining a compound's own stroke.



## Outline Stroke for closed shapes, as compound rings (issue #142)

- The stroke of a closed shape is a **ring**, so outlining it produces a **compound path**: an outer
  contour and an inner one, drawn with the even-odd rule. «geom/offset.strokeRing» builds both by offsetting the
  closed contour to each side, and it swaps them if the contour's winding made the signs come out backwards -
  the area test caught exactly that.
- **Hit testing follows the hole:** clicking the interior of a 10-wide outlined rectangle misses, clicking the
  band hits. The packaged run proves both, in the app.
- **Evidence**: 344 unit tests (a 100×100 square with a 10-unit stroke gives a ring of area 4000, outer larger
  than inner, degenerate contours refused) and **165 packaged steps**; the two new steps outline a closed
  rectangle in the packaged app, assert the compound ring, and check the hole is not clickable while the band is.

**Still open on #142:** offset path, live shape reshaping, and Outline Stroke on a compound's stroke (the ring
code reads one contour, which a compound would need to extend).



## Compound-aware booleans (issue #142 depth)

- **Compound paths are real operands now.** The curved boolean builder adds every contour of a compound path, and
  it carries the node's fill rule into Skia (an even-odd path for holes). The result is grouped again: contours that
  sit inside a larger one become its holes, so a boolean on a ring comes back as a ring, not as two filled paths.
- **Nesting probes centroids, not first vertices.** A hole's first vertex lies on its own boundary, and a ray cast
  from a boundary point is ambiguous; the centroid is unambiguously inside. That change is why the packaged
  intersect stopped producing a single contour.
- **Evidence**: 342 unit tests (a compound path survives an intersect with its hole, areas within 1% and 2%; the
  nesting helper puts a hole in its container and keeps disjoint contours apart) and **163 packaged steps**; the
  new step intersects a compound made in the app with a cover rectangle and asserts the result is still a compound,
  then releases it back to two paths.

Remaining on #142: **offset path**, **live shape reshaping**, and Outline Stroke for closed shapes (which now has
the compound output it needs but still refuses them).



## Compound paths, and format v6 (issue #142)

- **A path can hold several closed contours.** «PathNode.subpaths» is an optional list; the renderer builds every
  contour into one Skia path, so with the even-odd rule the inner contours are holes. Hit testing counts parity for
  evenodd and any covering contour for nonzero, so a click inside a hole misses and a click on the ring hits.
- **Make / Release Compound Path** on Illustrator's chords (Ctrl+8, Ctrl+Alt+8): Make turns the selected leaves
  into one path (their outlines become contours, so a curve's flattening applies), Release gives each contour its
  own path. Both are one undoable batch, and the menu items grey out when the selection cannot use them.
- **Format v6**: «subpaths» is optional, so v1-v5 files open unchanged; the version list is now 1-6 in both the
  document validator and the serializer.
- **Evidence**: 340 unit tests (a compound validates, format is 6, a click in the hole misses while the ring hits,
  an invalid contour is refused, contours survive a clone) and **162 packaged steps**; the new steps make a
  compound from two nested rectangles in the packaged app, assert one path with two contours, check the hole is not
  clickable, release back to two paths, and undo.

**Declared limits:** compound contours are flattened when made from non-path shapes (their outlines are polygons),
and booleans, Live Paint, and Outline Stroke still look only at the first contour; making those contour-aware is the
next depth item. Offset path and live shape reshaping remain open on #142.



## Outline Stroke (issue #142, second verb)

- **Object ▸ Path ▸ Outline Stroke** turns an open shape's stroke into a filled path: the polyline is offset to
  both sides with mitered corners and flat caps, the outline is closed, and the shape is replaced in one undoable
  batch. The outline keeps the stroke's colour as its fill.
- **Availability does not lie:** the action is enabled only when the selection contains an open shape with a
  positive stroke width, so the menu greys out where it would do nothing.
- **Declared limits:** **open paths only.** A closed path's stroke is a ring, which needs a hole; compound paths
  are not built yet, so outlining a closed shape is refused rather than filling the wrong region. Round and square
  caps are not modelled (flat caps), and curves are flattened by the caller before offsetting.
- **Evidence**: 336 unit tests (a straight line becomes a 1000-area rectangle, an L-shaped stroke covers both legs,
  duplicate points collapse, zero width returns nothing) and **159 packaged steps**; the new step inserts an open
  stroked path, outlines it in the packaged app, asserts the filled outline exists with the stroke's colour and the
  original is gone, and undoes.

Still open on #142: compound paths, offset path, live shape reshaping.



## Live Paint Bucket (issue #140, finished in scope)

- **The fifteenth tool** on Illustrator's **K**: clicking inside an arrangement fills exactly the region under
  the pointer with the current creation fill, as its own editable path on top, while the shapes underneath stay
  untouched. The regions come from the Divide engine, so the bucket paints the same faces the panel's Divide
  produces.
- **Declared limits:** only the bucket ships - painting **edges** and a live-paint *group* are not built, and each
  painted region becomes a separate path rather than a member of one live-paint group. Faces are polygonal because
  Divide is. These are recorded in the catalog rather than implied away.
- **Evidence**: 333 unit tests (the tool hands the scene point to the host; the touch/region helpers) and
  **158 packaged steps**; the new step draws two overlapping rectangles, presses **K**, clicks the overlap, and
  asserts exactly one painted path exists while both originals survive - then undoes.

With that, every capability named in Phase 5.4 exists in some form: the four boolean modes (curve-preserving),
Divide, the Pathfinder panel, region-based Shape Builder, and the Live Paint bucket. What remains is depth, not
existence, and it is listed in the catalog.



## Region-based Shape Builder (issue #140, sixth part)

- **The drag now selects regions, not whole shapes.** The crossed objects are divided into their faces by the same
  engine as **Divide**, the faces the drag path comes within six screen pixels of are collected, and:
  - without Alt they are **united into one path**, with every untouched face left as its own path;
  - with Alt the touched faces are **removed**, and the rest survives.
- The tool records the drag path (scene points, de-duplicated) and converts the tolerance from screen pixels
  through the zoom, so the gesture means the same thing at any magnification.
- **Evidence**: 332 unit tests (a face is touched within tolerance and not outside it; centroid; single-shape
  regions are allowed and cancel leaves nothing) and **157 packaged steps**; the packaged Shape Builder step now
  runs through the region pipeline - divide, touch, union - and still replaces two rectangles with one path.
- **Honest gap:** the "untouched faces survive as separate paths" branch has unit coverage for the touch test but
  **no packaged step**; the attempt to drive it in the app landed outside the shapes because the panel had changed
  the canvas layout, and rather than keep a flaky step the packaged evidence was kept to the branch that is
  reliable. Recorded here and in the catalog.

Still open on #140: Live Paint. Region segmentation is drag-path based (a swept area), not Illustrator's exact
per-region click model, and its faces are polygonal because they come from Divide.



## Simplify (issue #142 area, first path cleanup verb)

- **Object ▸ Path ▸ Simplify** replaces a path's anchors with a Ramer-Douglas-Peucker simplification of its
  flattened outline, at a one-unit tolerance. Corners that carry real shape survive; sampled points that lie on a
  line between their neighbours do not. One command, one undo entry, and the previous anchors come back exactly.
- **Honest note:** simplify runs on the *open* polyline, because RDP has no closing segment. A coarsely drawn
  polygon (a 12-gon) keeps all its corners - correctly, they are not redundant - while a densely sampled curve
  loses its sampled points, which is the case the verb exists for.
- **Evidence**: 331 unit tests (collinear points collapse, a real corner survives, the command reduces a 72-point
  circle and its inverse restores the count) and **157 packaged steps**; the new step inserts a 60-point circle,
  simplifies it in the packaged app, asserts the anchor count fell, and undoes.

Still open from Phase 5: Live Paint and Shape Builder region segmentation (#140), width profiles (#141), and
compound paths, offset, outline stroke, live shapes (#142).



## Curve-preserving booleans (issue #140, fifth part)

- **Unite, Intersect, Subtract, and Exclude keep their curves.** The renderer now builds each selected shape as a
  scene-space Skia path with real cubics (paths from their anchors and handles, ellipses as four cubics, rounded
  rectangles as arcs, polygons and stars as lines), combines them with path ops, and reads the result back through
  «toCmds» as anchors with handles. «booleanShapesCurved» is the same seam Pathfinder already used, so the action
  did not grow a second code path.
- **Divide stays flattened on purpose**: it needs a finite set of polygons to trim, and its faces are a
  topological split rather than an outline. That is stated in its own note.
- **Evidence**: 328 unit tests — two circles of radius 50 overlapping by half intersect to 3070.9 against an
  analytic 3070.9 (within 1%), the union matches the analytic 12637, and the result contains nonzero handles,
  proving the curves survived — and **156 packaged steps**; the new step unites two ellipses in the packaged app
  and asserts the result path carries smooth handles.

Still open on #140: Live Paint and Shape Builder region segmentation.



## Divide (issue #140, fourth part)

- **Divide** splits the selected shapes into non-overlapping faces: each new shape is intersected with every
  face already produced, the covered part of that face is trimmed away, and what remains of the new shape is
  added. Slivers below a hundredth of a square unit are dropped so an axis-aligned curve does not become a layer.
- Reachable from **Object ▸ Pathfinder** and as a fifth button in the **Pathfinder panel**.
- **Evidence**: 327 unit tests — two half-overlapping squares divide into faces of 2500, 7500, and 7500, whose sum
  is the union's 17500 exactly — and **155 packaged steps**; the new step selects the two rectangles in the
  packaged app, clicks Divide, gets three paths, and undoes back to two. The first divide run returned
  2500/7500/10000, which is how the overwrite bug in the face list was caught.
- **Declaration:** results are flattened like the other modes (rounded corners at eight steps, ellipses at 64
  points, curves at 0.25 units), and Divide is pairwise over the selection rather than a Live Paint model.

Still open on #140: Live Paint, Shape Builder region segmentation, and curve-preserving results.



## Shape Builder (issue #140, third part)

- **A fourteenth tool** on Illustrator's **Shift+M**: drag across objects and they are combined with the tool
  itself (Alt subtracts the crossed objects from the rest). The drag samples the hit test every four screen
  pixels, so a thin shape cannot slip between samples, and the marquee shows what the gesture is covering.
- **Same boolean core as Pathfinder**: the gathered ids go through «pathfinderOn», so the result is one path per
  subject, one undo entry, and the same declared flattening limits.
- **Declared limit:** this is a drag-based Shape Builder, not Illustrator's region segmentation - it merges what
  you drag across rather than detecting separately clickable regions. Recorded in the catalog.
- **Evidence**: 326 unit tests (a drag across two objects unites, Alt subtracts, one object does nothing, a
  repeated shape is collected once, cancel clears) and **154 packaged steps**; the new step selects the tool
  from the palette, drags across two rectangles, and asserts one path replaced both.

Still open on #140: Divide/Live Paint, region segmentation, and curve-preserving results.



## The Pathfinder panel (issue #140, second part)

- **A real panel**, docked with Align and Transform and reachable from the Window menu: Unite, Intersect,
  Subtract, and Exclude as buttons with their rules as tooltips. The buttons are disabled below two selected
  objects, because the commands refuse that case too.
- **Evidence**: 322 unit tests unchanged, and **153 packaged steps**; the pathfinder step now opens the panel,
  asserts its Unite button is enabled, clicks it, and then checks the single 150×150 path and the undo back to
  two rectangles. The first run of that step failed with "panel missing", which is how the missing «case
  'pathfinder'» in the dock switch was caught - the panel registered but the body did not render.

Still open on #140: Shape Builder, Divide, and curve-preserving boolean results.



## Pathfinder: unite, intersect, subtract, exclude (issue #140, first part)

- **Skia's own path ops do the clipping** («src/render/boolean.ts»), so a union cannot disagree with what the
  renderer draws. Inputs are the selected shapes' outlines flattened to polygons at the document tolerance
  (rectangles keep their rounded corners sampled at eight steps, ellipses at 64 points, curve paths at 0.25
  units); the result is read back with «toCmds» as scene-space polygons. **Results are polygonal**, and that
  limitation is stated rather than hidden — curves are sampled, not preserved.
- **Exclude is built from two differences and a union** because CanvasKit's XOR returned the full areas in a
  probe; the area tests caught it (20000 instead of 15000) before it shipped.
- **One command path**: the action computes polygons in the renderer, then dispatches one «batch» of
  insertNodes plus removeNodes, so a Pathfinder result is one undo entry and the originals come back exactly.
- **Object ▸ Pathfinder** exposes Unite, Intersect, Subtract, and Exclude.
- **Evidence**: 322 unit tests — a Node CanvasKit test asserts the area of every mode on two squares overlapping
  by half (17500 / 2500 / 7500 / 15000), disjoint subpaths, single-input passthrough, plus the polygon primitives
  (shoelace area, winding, curved-path area within 1%) — and **152 packaged steps**; the new step unites two
  rectangles into one 150×150 path and undoes back to both originals.

Still open on #140: the **Pathfinder panel** (the menu is the only UI entry), Shape Builder, and preserving
curves instead of flattening them.



## Multi-anchor selection and Average close Phase 5.3 (issue #139, 2026-10-20)

- **Shift-click picks more than one anchor.** «workspaceStore.anchorSelection» holds the set, the overlay fills
  every picked anchor, and clearing happens whenever the tool, node, or selection stops being one path.
- **Arrow nudging moves the whole picked set**, one «setPathAnchors» command per press.
- **Average** («averagePathAnchors») moves the picked anchors to their mean point in one undoable command,
  refuses fewer than two, and leaves the rest of the curve alone. It is reachable from **Object ▸ Path**.
- **Add / Delete / Convert now act on the set**: delete removes every picked anchor the path can lose, convert
  changes all of them, in one undo entry each.
- **Evidence**: 315 unit tests (multi-anchor nudge, the average command's mean and inverse, refusal of a single
  anchor) and 150 packaged steps.

Phase 5.3 is complete: paths can be drawn, reshaped, joined, and their anchors selected, nudged, added,
deleted, converted, and averaged.



## Join, and the Object Path menu (issue #139, third part)

- **Join Paths** («joinPaths»): two selected top-level open paths merge at their nearest endpoints, the second
  path's anchors converted into the first's local box (rotation and scale included), the joining endpoints
  becoming one anchor. One undo entry restores both paths and the first path's anchors exactly.
- **Object ▸ Path** now exposes Add Anchor Point, Delete Anchor Point, Convert to Smooth, Convert to Corner, and
  Join Paths (Ctrl+J), all acting on the anchor the white arrow picked. This closes the "dead verbs" gap: the
  commands are reachable from the menu, the display, and the keyboard, not only from tests.
- **Evidence**: 314 unit tests (join merges and inverts; join refuses closed paths; the add/remove/convert
  inverses from the previous part) and 150 packaged steps, all green.

Still open on #139: **average** (it needs multi-anchor selection, which the editor does not have yet) and a
packaged step that drives the new menu entries.



## Anchor selection and arrow nudging (issue #139, second part)

- **An anchor can be picked.** Direct Selection records the anchor it grabs in «workspaceStore.activeAnchor»;
  the overlay draws that anchor filled in the brand rose, and the state is cleared when the tool, node, or
  selection stops being one path.
- **Arrow keys nudge the picked anchor**, not the object: one «setPathAnchors» command per press (1 unit, 10 with
  Shift), so undo is one entry. With no active anchor the arrows keep nudging the selection as before.
- **Evidence**: 312 unit tests (a pure «nudgedAnchor» test that handles stay relative) and **150 packaged steps**;
  the new step presses ArrowRight after dragging an anchor and asserts the anchor, not the object, moved.

Still open on #139: join, average, and the menu/shortcut entry for add/delete/convert.



## Phase 5.3, first part: anchor editing (issue #139, 2026-10-20)

A selected path can now be reshaped by its own points.

- **Anchor overlay** («AnchorOverlay.tsx»): squares for corner anchors, circles for smooth ones, a line
  with a square at each end for the handles, drawn only for a single selected path. Positions come from
  «doc/pathEdit.ts», the same local→scene maths the hit test uses.
- **Direct Selection edits before it selects**: a press within six screen pixels of a handle drags that
  handle (mirroring the other unless Alt is held), within six of an anchor moves the anchor, and anywhere
  else keeps the old behaviour. The whole drag is one «setPathAnchors» transaction and one undo entry.
- **Anchor commands**: «addPathAnchor» (splits a segment at t with De Casteljau, so the curve does not
  change shape), «removePathAnchor», and «convertPathAnchor» (corner clears handles; smooth derives mirrored
  handles from the neighbouring anchors). All three return a «setPathAnchors» inverse that restores the
  previous anchors exactly.
- **Evidence**: 8 new tests (scene↔local under rotation and scale, anchor and handle picking with tolerance,
  mirrored and Alt-broken handles, the three commands with their inverses, locked refusal) — **311/311** in
  the suite — and three packaged steps: selecting a path shows its anchors, dragging one reshapes it, and undo
  restores it. The packaged run is **149 steps**.

**Still open on #139:** join and average, the menu and shortcut entries for add/delete/convert, and arrow-key
nudging of a selected anchor. The issue stays open rather than claiming the slice finished.



## Phase 5.2: the Pen tool (issue #138, 2026-10-20)

A path can now be drawn by pointer, not only created by code.

- **«src/tools/pen.ts»**: a click places a corner anchor, a press-and-drag places a smooth one whose
  handles mirror the drag, clicking the first anchor (within eight scene units) closes the path, Enter
  finishes it open, and Escape abandons the draft. Nothing is written to the document until the path is
  finished, so a whole curve is **one undo entry** and an abandoned draft leaves no trace.
- **The preview** («PathPreview.tsx») draws the anchors, the smooth anchors' handles, and a rubber band
  from the last anchor to the pointer, using the same cubic segments the renderer records.
- **The palette and the bar**: the Pen keeps Illustrator's **P** key and its own slot, and the tool options
  bar explains the gesture instead of falling through to another tool's model.
- **The tool contract** gained «setPenDraft»/«commitPenPath» on the host and an optional «finish» on a tool,
  so Escape and Enter reach the state machine through the canvas rather than a store.
- **Evidence**: 8 new unit tests (click, drag handles, close, the close radius, Enter, Enter with one anchor,
  Escape, rubber band) — **303/303** in the suite — and two packaged steps: the Pen draws a three-anchor curve
  and finishes it with Enter, and Escape leaves the document untouched. The packaged run is **146 steps**.

Verified visually with the driven packaged app: the curve renders, is selected after committing, and
Properties reads «Kind path» with its frame and anchors.



## Phase 5.1: the Bézier path node and format v5 (issue #137, 2026-10-20)

The document can now hold a curve, and the file format says so.

- **«PathNode»**: anchors with in/out handles **relative to their point** (so moving an anchor moves its
  handles), open or closed, and a «nonzero»/«evenodd» fill rule. Anchors live in the node's local box; width and
  height come from the flattened curve, so the frame includes the handles' reach.
- **«src/geom/path.ts»**: cubic evaluation, an adaptive De Casteljau flattener with an explicit tolerance
  (0.25 units), path bounds, and point-to-polyline distance. Pure L0, used by hit testing and by the tests.
- **Format version 5**, with 1-4 still opening. No migration: an old file simply has no path nodes.
- **«setPathAnchors»** edits anchors, closure, and fill rule in one validated command with an exact inverse; a
  locked path is refused with «locked», a malformed anchor with «non-finite».
- **Hit testing**: a closed path is hit by its fill, any path by its stroke within half its width plus the
  three-pixel slack the other shapes use.
- **Renderer**: a path becomes a Skia «Path» with real «cubicTo» segments and the node's fill type.
- **Evidence**: 15 new tests (flattening within tolerance, bounds including curve reach, fill and stroke hits,
  normalisation, validation, the command's inverse, and a save/reopen round trip) — **295/295** in the suite —
  plus a new packaged step: the file report saves a curve, reopens it, and asserts its three anchors and its
  evenodd rule. The packaged run is now **144 steps** across seven reports, all green.

No UI yet: the Pen tool is 5.2 and anchor editing is 5.3, so the path exists in the model, the file, the
renderer, and hit testing before anything draws one by pointer.



## 0.4.1 ships the fixes (2026-10-20)

The 0.4.0 installer was built before #156 and #143 landed, so it still had the invisible-gradient bug. A patch
release, **0.4.1**, is the honest fix: same phase, new immutable tag, its own installer built from the commit
that contains the repairs. «docs/RELEASES.md» now opens with what the patch changed, and the README and site
name 0.4.1.



## The kit's leftover class constants are gone (issue #143, 2026-10-20)

Four files carried class constants that the component-kit conversion left declared but unused:
`SEGMENT_CLASS` and `ACTION_CLASS` in the tool options bar, `TITLE_CLASS`, `ITEM_CLASS`, and
`PANEL_CLASS` in the menu bar, `PANEL_CLASS` and `ITEM_CLASS` in the context menu, and `toggleClass`
in a layer row. They were dead code, not behaviour - but styling that lives in a panel instead of the
component is what the UI rule exists to stop, and an unread constant is what gets copied next time.
All are deleted, along with an unused `isLightColor` import in the colour panel. Typecheck, **280/280**
tests, and the build are clean; no behaviour changed.



## A gradient no longer hides the shape (issue #156, 2026-10-20)

Reproduced with a driven packaged app (draw a rectangle, open Properties, switch Linear gradient on): the
rectangle became an empty outline. Two independent defects were behind it.

1. **The bucket signature ignored gradients.** «signatureOf» in the renderer listed geometry and the solid fill
   but not «gradient», «blendMode», «cornerRadius», the point-based kind parameters, or the text metrics after a
   kind change. Switching a fill to a gradient therefore never re-recorded the picture, so the canvas kept drawing
   the stale one.
2. **Shader colours were passed with an out-of-range alpha.** CanvasKit's «Color(r, g, b, a)» returns RGB divided
   by 255 but leaves **alpha at 0-255**, while «MakeLinearGradient»/«MakeRadialGradient» want all four channels in
   0-1. Every stop therefore painted clamped - white on a white page - which reads as an invisible shape. Node
   probes confirmed it: the same shader painted a solid white rectangle instead of a gradient.

**The fix:** «src/render/shaders.ts» builds normalised «Float32Array» colours, and both gradient paint paths use
it; the signature moved to the pure «src/render/signature.ts» and now covers every pixel-affecting field. A
regression test renders nothing but asserts the contract: shader channels are in 0-1, and a gradient, blend mode,
corner radius, opacity, or text change alters the signature.

**Verified:** the driven packaged run now shows the blue-to-black gradient (before: empty outline); **280/280
tests**, layer check, build, and **143 packaged steps** across seven reports. The packaged run also exposed a
strict-float flake in the ellipse Shift assertion («width === height» differing by ~1e-13); it now uses a
sub-pixel tolerance.



## The release page is a download menu (2026-10-18)

- **Releases are normal releases, not GitHub pre-releases.** A pre-release is hidden from the repository sidebar,
  which is where someone looks for a download; "alpha" now lives in the title and the notes instead.
- **The notes are download-first.** A download badge that links straight at the installer asset, a paragraph on
  what the phase changed, then the install steps, the known limits, and the evidence inside collapsed details
  blocks - extra information underneath the download rather than a wall of text above it.
- **One asset: the installer.** The workflow uploads only «Vectr-<version>-Setup.exe»; GitHub's own source archives
  are generated by the platform and cannot be removed, and no blockmap or unpacked build is attached.
- **«v0.4.0» is republished in that form** - normal, latest, titled «Vectr: v0.4.0» - from the same immutable tag.



## Versioned pre-releases replace the moving tag (2026-10-18)

The rolling «alpha» tag was the wrong shape, and the owner was right to question it. A GitHub release is always
backed by a tag; the problem was that ours **moved**, which broke the promises a download makes.

- **One version per phase, «v0.<phase>.0».** The tag is created on the commit its installer was built from and is
  **never moved**. Re-running the workflow for an existing version edits notes or re-attaches a missing installer;
  it never recreates the tag.
- **Old installers stay downloadable.** A version exists to be reproducible; pruning a phase's build defeats it.
- **The workflow decides with facts**: a new version builds, an existing version without an installer builds, a
  manual «rebuild» builds, otherwise it only refreshes notes. It is triggered by changes to «docs/RELEASES.md»,
  «package.json», or the workflow itself.
- **The number agrees in three places**: «package.json» «0.4.0», the tag «v0.4.0», and the installer
  «Vectr-0.4.0-Setup.exe»; the README, the site, and the release title say the same number.
- **Migrated:** the «alpha» release and tag are deleted, and «v0.4.0» is created from the same commit with the
  same installer.



## A Windows installer, published with the release (2026-10-18)

- **`npm run package:win` builds `Vectr-0.4.0-Setup.exe`** (NSIS, x64, per-user, ~96 MB, unsigned) through
  electron-builder. The build config now carries the installer target and its options instead of the benchmark's
  `dir` target alone.
- **The alpha workflow builds and attaches it.** It runs on `windows-latest`, and it rebuilds the installer only
  when a merge changes `docs/RELEASES.md` - the phase-close signal - or when dispatched by hand. The release is
  now **edited** rather than deleted and recreated, so its assets survive a notes refresh, and exactly one
  `Setup.exe` is kept: older ones are pruned before the new one is uploaded.
- **The version scheme is `0.<phase>.0`**: `0.4.0` at the close of Phase 4, bumped with the notes at each phase.
- **The rule is in `AGENTS.md`**: at phase close, bump the version, update the notes (which rebuilds the
  installer), regenerate the screenshot with `npx electron . --screenshot=site/screenshot.png`, and update the
  site's feature list. The installer, the notes, the site, and `docs/PROGRESS.md` must agree before a phase closes.



## The rose palette, a fixed site, and a screenshot harness (2026-10-18)

- **The brand palette is applied and documented.** Charcoal `#1B1B1F` for the chrome, `#242428` for panels, rose-vale
  `#A94A4A` for buttons and selection, rose-light `#E07C7B` for links and focus, rose-deep `#8B3A3A` for hover and
  pressed states, off-white `#F3EEE8` for text. The six roles live in `src/styles.css` as `@theme` tokens, with
  `--color-accent-deep` and `--color-accent-light` added, and the canvas pasteboard now clears to the same charcoal.
  The rule is in `AGENTS.md`: a component uses token classes, never a hex.
- **The website is repaired.** `site/index.html` carried conflict markers from a stashed change; the owner's side is
  kept - their new layout, the brand SVG logo, the hero, the feature sections, the code sample, and the fonts - and
  the stale upstream head is dropped. The page structure is balanced again (one html, head, and body, each closed).
- **The site screenshot is current.** A development harness flag, `--screenshot=path`, renders the editor in a fresh
  profile and captures the window, so the image can be regenerated whenever the interface changes. The site image
  was stale and showed the old purple accent; it now shows the rose palette.
- **Two files had the wrong format.** `vectr.png` (root and site) were JPEG bytes with a `.png` extension, which
  some viewers refuse; both are true PNGs now.
- **A brand-value module** (`src/app/ui/brand.ts`) carries the six colours for the canvas overlays that cannot read
  CSS variables; the shape preview's stroke uses the rose-light token now instead of a stray violet.



## A contribution guide (2026-10-18)

`CONTRIBUTING.md` now exists at the root, where GitHub surfaces it when someone opens an issue or a pull request.
It covers the ways to contribute, the setup and the scripts (including the `ELECTRON_RUN_AS_NODE` caveat), the
branch and commit rules, the layer and component-kit rules in plain language, the six questions a pull request
owes, what counts as evidence (real hit testing, not events fired at the canvas), the documentation and release
gates, how to report a good bug, the style expectations, and the provenance rules - MIT for contributions, no
Adobe assets or source, no VectorCraft source or branding.

The README's Contributing section now points at the guide first and at `AGENTS.md` as the binding rulebook, and
the documentation index lists it.



## Public repository, live site, and a rolling alpha release (2026-10-18)

- **The repository is public.** GitHub Pages refused the private repository's plan; making it public was the
  owner's decision and it unblocked both the site and the release workflow.
- **The site is live at <https://lleoparden.github.io/vectr/>** - Pages is enabled with the workflow source and
  the first deployment returned HTTP 200.
- **A rolling alpha pre-release** now exists at the `alpha` tag, republished automatically on every merge to
  `main` from `docs/RELEASES.md` by `.github/workflows/alpha-release.yml`. The tag is the one tag allowed to
  move; it always points at `main`.
- **The rule is in `AGENTS.md`**: a phase is not closed until `docs/PROGRESS.md`, `docs/RELEASES.md`, and the
  site agree, and the phase's final slice carries the release-notes update.



## Repository hygiene, and Phase 5 planned (2026-10-18)

- **The README is rewritten** for where the product actually is: Phase 4 complete, the layer table, the
  component kit, the real commands and their current numbers, the roadmap as it stands, and a licence.
- **MIT licence added** (`LICENSE`, and `package.json` carries it), with a trademark note about Adobe and a
  statement that VectorCraft is behavioural reference only.
- **A project site** in `site/` (one static page, no build step, the logo included) published by
  `.github/workflows/pages.yml` on every change to `site/`. It links the source, roadmap, audit, and progress.
- **Branch cleanup**: 73 merged remote branches deleted; `origin` now carries `main` alone. Three local branches
  that are genuinely unmerged are kept.
- **Phase 5 planned and issued**: the epic is #6, and the six slices are #137 (path node and format v5), #138
  (pen), #139 (anchor editing), #140 (Pathfinder and Shape Builder), #141 (width profiles) and #142 (compound
  paths, offset, live shapes), each with a plan, boundaries, acceptance, evidence, and risks. `docs/PLAN.md` now
  carries that table.

**Sweep result before planning:** typecheck clean, 272/272 tests, layer check green, build clean, packaged run
143 steps. No leftover raw controls outside the kit, no TODOs or FIXMEs in source, and the only stale document
claims (the README's "Phase 1 complete", the catalog's Align/Transform panel note) are corrected in this change.



## UI component kit, final pass - zero hand-written controls outside the kit (2026-10-18, closes #133)

The last pass took the menus, the palette, the options bar, and the dialogs, and then tightened the standard to
"anything, anywhere".

- **`Menu`** is the menu kit: a surface, a row (label, chord, disabled, popup state, trailing element, ref, tab
  index, keyboard handler), a title with the underlined mnemonic, a separator, and the dialog backdrop. The menu
  bar, the panel flyouts, the palette flyouts, and the canvas context menu all compose it, and their keyboard
  navigation stayed exactly where it was.
- **`ToolSlot`** holds the palette's three controls: the square slot with its active state, the flyout corner, and
  the member row inside the flyout.
- **`SegmentButton`** is the options bar's chip, used by the shape switch, the toggles, and the action buttons.
- **The options bar's numeric fields are `NumberField`**, so the bar's shape parameters are scrub-able and accept
  arithmetic like every other number in the product; the Preferences interval joined it too.
- **The standards test now fails on any raw `<button>` or `type="number"` outside `components/`**, across the whole
  interface (the benchmark and smoke harnesses are excluded because they build their own minimal DOM).

**A regression the packaged run caught:** replacing the options bar's number inputs made two harness selectors
stale - they looked for `input[type="number"]` - so the polygon, star, arc, rounded-rectangle, line, and Type
steps failed with "the field was not rendered". The product was right and the test was looking for the old
control; the harness now finds `input[role="spinbutton"]`. Behaviour afterwards: **272/272 tests**, layer check on
116 files, clean typecheck and build, packaged run **143 steps across seven reports**.

**The cleanup is complete:** no panel, dialog, toolbar, palette, or menu hand-writes a button or a number input.
Issue #133 closes.



## UI component kit, second pass (2026-10-18, issue #133)

The first pass unified the button, the empty state, and the field primitives. This pass takes the rest of the
panels and the dock.

- **`RowControl`** is the one row-sized icon control: the Layers panel's locate pointer, disclosure triangle, eye,
  and lock were four spellings of it, differing only in which state attribute they expose (`pressed`,
  `expanded`, `accent`).
- **`ListItem`** is the one list-row button: a layer name and a named swatch are the same idea, so they share one
  component with a data map for the selectors that tests and drag handlers rely on.
- **`SwatchTile`** is the one colour tile: the Color panel's palette and the colour popover's swatches were the
  same control written twice, including the tick that picks a readable colour for it.
- **`Tab`** is the one panel tab, with selected and expanded states and the title that says what a click will do.
- **`Button`** absorbed the remaining odds and ends: the dock's collapse control, the status bar's zoom readout,
  the About and Preferences close buttons, the popover's Done, and the swatch remove button.
- **The standards test widened** to ten converted files - six panels and four shell files - and now requires every
  kit primitive to exist.

**Behaviour is unchanged, measured:** 271/271 tests, layer check on 113 files, clean typecheck and build, and the
packaged run **the same 143 steps across seven reports**, dialogs and layers panel included.

**What is left:** `src/app/shell/ToolOptionsBar.tsx (6) · src/app/shell/MenuBar.tsx (4) · src/app/shell/ToolPalette.tsx (3) · src/app/shell/PanelFlyout.tsx (2) · src/app/canvas/ContextMenu.tsx (1) · src/app/shell/CrashRecoveryDialog.tsx (1)` - 17 raw buttons across six files, and each is a concept the kit does not have
yet: menu titles and their items (`MenuButton` across MenuBar, PanelFlyout, ContextMenu), the palette's slot
(`ToolSlot`), the colour field's trigger, and the two full-screen dismiss backdrops, which are deliberately not
button-shaped controls. Issue #133 stays open with that list.



## UI component kit, first pass (2026-10-18, issue #133)

The owner's rule is in `AGENTS.md`: one component per concept, in `src/app/ui/components/`, with variants as
parameters, and a second raw `<button>` in a panel is a review finding.

- **The folder exists** and the field primitives moved into it (`components/fields.tsx`); every importer was
  updated, and a test fails if anyone imports the retired `ui/fields.tsx` again.
- **One button** (`components/Button.tsx`): variants `panel`, `primary`, `quiet`, `danger`, `icon`, `dialog`; sizes
  `xs`/`sm`/`md`; an optional icon, a pressed state, row alignment, a block mode, and pass-through `data` and
  `ref` so dialogs adopt it without losing the attributes their tests read. `PanelButton` is gone from the codebase.
- **One empty state** (`components/EmptyState.tsx`): the three duplicated "Nothing selected." paragraphs are one
  component now.
- **Converted in this pass**: the Properties panel's artboard buttons, page rows, gradient stop remove and add
  stop; the Align panel's eight buttons; the image relink/mask buttons; the Layers panel foot's three icon buttons;
  the Color panel's Add swatch; both dialogs' buttons, data attributes intact.
- **A standards test** (`tests/uiStandards.test.ts`) enforces the mechanical half: no imports of the old module,
  no duplicated button styling outside `components/`, no raw `<button>` in the four panels cleaned here, and the
  required primitives exist in the folder.

**Behaviour is unchanged, measured:** 271/271 tests (4 new standards checks), layer check on 111 files, clean
typecheck and build, and the packaged run **the same 143 steps across seven reports**.

**What is left, so it is not mistaken for done:** 30 raw `<button>` elements remain in twelve files. Most are
*different concepts* that need their own kit component rather than `Button`: menu titles and flyout items
(`MenuButton`), the palette slots (`ToolSlot`), panel tabs (`Tab`), the options bar's segments
(`SegmentedControl`), layer row controls and colour swatch rows (`ListItem`), eye/lock toggles (`IconToggle`), and
the dialogs' full-screen dismiss backdrop, which is deliberately not a button-shaped control. Issue #133 stays open
with that list as the next pass.



## The Zoom tool (2026-10-18, issue #131)

The sweep in the previous slice found Illustrator's Zoom tool missing entirely; it exists now.

- **`src/tools/zoom.ts`** is the state machine: a press records the pointer, three screen pixels of movement
  turn it into a framed zoom, and release decides. Click zooms in by two about the click, **Alt-click** zooms out
  by half, **drag** frames the rectangle, **double-click** returns to 100% about the click.
- **The palette pairs it with the Hand**, as Illustrator does: one slot, two members, H for the hand and **Z** for
  the zoom. The Hand keeps its place directly under the selection tools as the owner asked.
- **The cursor says which way it will go**: `zoom-in` normally and `zoom-out` while Alt is held, and the options
  bar states all four gestures.
- **The viewport arithmetic stayed in the host**: `zoomAt` reuses the wheel's `zoomAtPoint`, and `zoomToBox` fits
  the dragged rectangle with an eight percent margin and clamps to the zoom bounds.

**A chord change worth naming:** bare **Z** is now the Zoom tool, so the shortcut test that asserted "bare Z must
not fire" was wrong by the new map. It now asserts bare Z is the Zoom tool and Ctrl+Z is Undo - Illustrator's own
pairing, which was the point of the change.

**Behaviour, measured:** 267/267 tests (4 new: click in, Alt out, a framed drag, and a two-pixel move that must
still count as a click), layer check on 107 files, clean typecheck and build, and the packaged run now
**143 steps** with two new steps - Z activates the tool with its cursor and zooms in then out, and a dragged
zoom frames an area before a double-click returns to 100%.



## Phase 4.6 - number fields and Illustrator conventions the build was missing (2026-10-18, issue #130)

The owner asked for scrub-able number fields, one standardized input, the Hand under the selection tools, and a
sweep for other Illustrator conventions that were missing.

- **Number fields scrub.** Dragging horizontally on a value changes it two pixels per step; **Shift** makes the
  same drag ten times finer (twenty pixels per step). A plain click focuses and selects the value, so typing
  replaces it.
- **Arithmetic is accepted on commit.** "120+30", "(2+2)*10", "10/4" evaluate; anything else is refused and the
  old value restored. Arrow keys step (Shift takes ten steps), Enter commits, Escape reverts.
- **One component, everywhere.** `NumberField` is the only numeric input left: the gradient stop position and the
  CMYK swatch entries - the last two raw inputs - now use its new inline form. The arithmetic and the scrub
  arithmetic are pure functions in `ui/number.ts` and are tested.
- **The Hand sits directly under the selection tools**, as asked: the palette order is now select, hand, lasso,
  shape, type.
- **Two more Illustrator conventions were missing and are now in**: **Alt-drag duplicates** (the drag moves a
  copy, the original stays, one undo restores both) and **Shift+wheel pans horizontally** instead of zooming.

**A real bug fell out of the Alt-drag work.** `runPlan` committed its transaction even when it had *joined* an open
one, so duplicate-plus-move produced two undo entries. It now commits only the transaction it opened, with a
regression test that batches a nudge, another nudge, and a duplicate into one entry. The packaged run caught it:
"children 3 -> 4 -> 4, undo depth +2".

**Behaviour, measured:** 266/266 tests (5 new: three arithmetic/scrub cases in `tests/number.test.ts`, the
Alt-drag ordering in `tests/tools.test.ts`, and the transaction-ownership regression in
`tests/transactions.test.ts`), layer check on 105 files, clean typecheck and build, and the packaged run now
**143 steps** with five new steps - the scrub and its Shift variant, the arithmetic, the palette order, the
Shift+wheel pan, and Alt-drag with its single undo entry.



## Phase 4.5 - layer panel polish, and Phase 4 is complete (2026-10-18, issue #123)

- **The locate column** (`editing/locate.ts` + the row): a row that *contains* the selection shows a small
  accent pointer that selects it, and the document root is never a target because it has no row. The rule is
  pure and tested: ancestors of selected nodes, minus the selected themselves, minus the root.
- **Nested rows are previewed too.** The thumbnail pass now considers the first rows at any depth rather than the
  first top-level layers, and a row whose bucket is shared states the refusal in its tooltip instead of showing a
  picture that would be misleading.
- **Dragging a layer into a group already shipped** in issue #20 (`layerDrag.placementFor` puts the middle of a
  group row inside it, with before/after quarters and a live indicator). The panel's header comment claimed
  otherwise and was wrong; the audit repeated it. Both are corrected here rather than adding a second
  implementation of something that exists.

**Behaviour, measured:** 261/261 tests (2 new in `tests/locate.test.ts`: the ancestor rule including the root
exclusion, and unknown ids ignored), layer check on 105 files, clean typecheck and build, and the packaged run now
**138 steps** with two new steps - the locate pointer appearing on the containing group and selecting it, and a
nested row either drawing a preview or stating why it will not.

## Phase 4 complete

Five slices, all merged, all verified: the scale gesture became a tool (#125), rotation shipped and is rendered,
hit-tested, framed, gesture-driven and frame-aware when scaled (#126), the canvas gained hover outlines, per-tool
cursors and a live rotation readout (#127), Align and Transform got their Illustrator panels (#128), and the layer
panel gained its locate column and nested previews (#129).

The phase's exit criteria asked for a scripted interaction pass over every tool recorded in the packaged run: the
run now carries cursor checks per tool, hover, a real rotation drag with its readout, the hand and space borrow,
the wheel, real hit testing, the align button and the transform field, and the layer panel's locate pointer.



## Phase 4.4 - Align and Transform panels (2026-10-18, issue #122)

The commands and fields already existed; they now have the panels an Illustrator user reaches for.

- **An Arrange group** joins the dock (`workspaceStore`): Align and Transform as tabs, the Window menu offers both,
  and the dock, the menus, and the panel flyouts all read the same panel registry.
- **The Align panel** puts the six alignments and two distributions on buttons that run the **existing commands**
  and are disabled exactly when those commands cannot act. Its caption states the reference the commands actually
  use - the selection's own box - because there is no key object yet and a panel must not imply one.
- **The Transform panel** edits X, Y, W, H, and rotation live, on the same commands the Properties panel uses.
- **The rules are data**: `alignAvailability` (two unlocked objects to align, three to distribute) and
  `selectionTransform` (the shared box and common rotation) are pure and tested, so the panel's disabled states are
  the commands' own rules rather than a parallel guess.

**One defect found and fixed on the way:** panel buttons carried no accessible name - `PanelButton` dropped anything
it was not told about, so a button whose visible text is "left" had no label. It forwards `aria-label` now, which
is both what the packaged run needs and what a screen reader needed all along.

**Behaviour, measured:** 259/259 tests (2 new in `tests/panels.test.ts`: the availability rule including locked
objects, and the shared selection transform with a common and a disagreeing rotation), layer check on 98 files,
clean typecheck and build, and the packaged run now **136 steps** with three new steps - the Align panel aligns
through a real button click, its button disables exactly when the command would refuse, and the Transform panel
edits X live with one undo entry.



## Phase 4.3 - hover, cursors, and a live rotation readout (2026-10-18, issue #121)

The visible half of "feels good": the canvas now says what a click will do before it happens.

- **The cursor vocabulary is data** (`src/app/canvas/cursor.ts`): shape tools and the lasso draw with a
  crosshair, Type with an I-beam, the Hand with a grab, the arrows with the default pointer, and a drag overrides
  the tool cursor while it lasts (move, marquee, grabbing). Kept as a pure function so the packaged run can
  assert the mapping instead of describing it.
- **Hover outlines** (`HoverOverlay.tsx`): the object a click would select is outlined with the **same hit test
  the tools use**, so the outline and the selection cannot disagree; it follows the object's rotation and clears
  on pointer down or when the pointer leaves.
- **A live rotation readout**: the angle is shown while a rotation drag is in flight and cleared when it ends.
- **The rotation zone now checks the side it starts on**: a press just *inside* the frame near a corner is a
  scale, not a rotation - the divergence recorded in 4.2 is closed.

**Behaviour, measured:** 257/257 tests (2 new in `tests/cursor.test.ts`: every tool's cursor and the
drag overrides), layer check on 98 files, clean typecheck and build, and the packaged run now **133 steps** with
three new steps - each tool's cursor read from the live canvas, the hover outline appearing over an object and
clearing when the pointer leaves, and a real rotation drag showing its angle, clearing it, and turning the
object.

**A harness lesson, recorded:** the rotation step failed four times for a reason that was not the product - the
smoke helper captured the viewport in a closure *before* pinning it, so the synthetic press landed at the wrong
scene point. Converting with the pinned viewport fixed it. A packaged step that fails is worth debugging to
"which of the two is wrong" before touching the feature.



## Phase 4.2 - rotation (2026-10-18, issue #120)

Rotation is real: it renders, it hit-tests, it has a frame, a gesture, a number, and an undo entry.

- **The model**: `Transform.rotation` in degrees about the node's own box centre. It was already a validated
  field in format v4, so older files open unchanged with rotation 0 - no format bump.
- **The renderer** turns each shape about its own world centre before the translate and scale, so the same code
  works at any scale; the record signature includes rotation, so a rotated bucket re-records.
- **Hit testing** rotates the query point back into the node's frame, so a click lands where the object looks,
  and a rotated leaf's bounds are the box around its four rotated corners for marquee and lasso.
- **The frame turns with the object** (`SelectionOverlay` takes a rotation and rotates border and handles about
  the box centre), and the field is a live number in Properties.
- **The gesture**: a press just outside a corner (18 screen pixels) turns the selection about its centre,
  Illustrator's rotation zone; Shift snaps to 15 degree steps; the whole gesture is one undo entry and Escape
  cancels it.
- **Scaling is frame-aware**: the scale tool brings the pointer into the frame's own axes, so a rotated selection
  scales along its own sides rather than along the world axes.

**Recorded limits:** rotation lives on leaves - rotating a group rotates its leaves (rigidly, which is the visual
result) rather than storing a group-level rotation; a selection whose members disagree on rotation draws its frame
at 0 degrees; and marquee/lasso use the rotated bounding box, so a rotated click is exact while a rotated marquee
is conservative.

**Behaviour, measured:** 255/255 tests (5 new in `tests/rotation.test.ts`: turning about a centre, orbiting a
pivot, normalising angles, hit testing before and after a 90 degree turn, the scene carrying rotation, numeric
normalisation with one undo entry, and a non-finite rotation refused), layer check on 98 files, clean typecheck
and build, and the packaged run now **128 steps** with two new rotation steps passing - the object turns, the
scene agrees, a point that missed before the turn hits after it, and undo puts it back.



## Phase 4.1 - the scale gesture is a tool (2026-10-18, issue #119)

The last direct-manipulation path that lived in the canvas moved behind the tool layer.

- **`src/tools/transform.ts`** owns the gesture: it captures the selection's box and every original transform
  once, computes factors from the gesture's start (not compounded), applies each node's transform through the
  host, and ends or cancels the transaction. The canvas's three overlay callbacks are now three one-line
  adapters onto it, and `scaleRef` is gone.
- **The transform math moved down a layer.** `unionBounds` walks the document tree, so it now lives in
  `src/doc/transform.ts` (L1); the pure algebra - `scaleFactors`, `scaledTransform`, `handlePoints`,
  `anchoredEdge`, `nudgedTransform` - lives at L0 in `src/geom/transform.ts`. Without that split the new tool
  could not have used it without importing upward.
- **The handles stay where they are** (the DOM overlay), and that is deliberate: they are the input surface for
  this gesture, and Phase 4.3-4.4 may draw them on the canvas. The gesture, the state, and the math are in the
  tool either way.

**Behaviour frozen:** 250/250 tests (4 new in `tests/scaleTool.test.ts`: scaling from the gesture's start about
the opposite corner, an absolute not compounded move, Shift on a corner giving equal factors, Alt from centre
applying a transform, a drag that never started, and Escape cancelling instead of committing), layer check on 98
files, clean typecheck and build, and the packaged run **unchanged at 126 steps across seven reports**.



## Phase 3.5 - the architecture is recorded, and Phase 3 is complete (2026-10-18, issue #111)

- **`AGENTS.md` carries the review checklist**: every pull request answers six questions - which layer and which
  imports, which architecture rule and why it holds, which evidence is owed (including identical packaged results
  during a retrofit), which catalog row moves, what is deliberately left undone, and the residual doubt. A new
  user-visible action must be one registry entry reachable from menus, palette, and keyboard.
- **The canvas carries two gesture kinds, not six**: `move`, `marquee`, `lasso`, and `create` are gone from its
  union, and the lasso's sample cap moved into the lasso tool.
- **A cancelled pointer drops the gesture**: `onPointerCancel` calls the active tool's `cancel`, so a cancelled lasso
  cannot select and a cancelled drag cannot move - the doubt recorded in Phase 3.3 is closed.
- **Deliberately still outside a tool**: the scale handles, which Phase 4 rebuilds anyway (proportional handles,
  rotation); porting them now would mean porting them twice.

**Phase 3 exit criteria met:** the layer check runs in `npm test` and passes on 96 files; every tool is a state
machine; one command registry; every slice left the unit suite and the packaged run reporting the same results;
no document-format change. 246/246 tests, clean typecheck and build, packaged run **126 steps across seven
reports**.



## Phase 3.4 - one command registry (2026-10-18, issue #110)

A command's identity, its label, and its chord lived in three files; they live in one now.

- **`src/app/commands/registry.ts`** (L5) owns `ACTION_IDS`, `ACTION_LABELS`, and the `SHORTCUTS` table, and
  exposes `COMMANDS` (id, label, chord, whether it is Illustrator's default, and why when it is not),
  `labelFor`, and `chordFor`. It is data only - no React, no document - which is what lets it sit at the engine
  layer where both the interface and the action hub may read it.
- **`actions.ts`** keeps the implementation (`runEditorAction`) and now *re-exports* the ids and labels instead of
  defining them; `shortcuts.ts` keeps key handling and re-exports the chord table. Neither owns a copy.
- **The menus read their labels from the registry.** All 57 command items in `menuModel.ts` are built by a
  `command(id)` helper that calls `labelFor`, so a menu can no longer rename a command and disagree with the
  palette. Menu *placement* - which menu, which order, which separators - deliberately stays in `menuModel.ts`:
  it is layout, not identity, and Phase 3 freezes behaviour.
- **Five new tests** (`tests/commands.test.ts`) hold the table together: every id has a non-empty label and a
  `COMMANDS` record; every chord belongs to a real command and no chord is claimed by two commands; every
  divergence from Illustrator carries a note; every menu item's label equals the registry's and each command
  appears in the menus once; and Illustrator's tool wording is pinned.

**Behaviour frozen:** 246/246 unit tests, layer check on 96 files, clean typecheck and build, and the packaged run
reports the **same 126 steps across seven reports** - which is the check that matters here, because the menus now
print registry labels and the UI suite asserts those exact names.



## Phase 3.3 - every tool is a state machine (2026-10-18, issue #109)

The canvas now contains no gesture logic at all: it routes pointer input to a machine and supplies the host.

- **The lasso** (`tools/lasso.ts`) collects a freehand path (capped at 2,000 samples), decides nothing until
  release, and commits through the host - which applies the same rule as before: Shift merges with the selection,
  otherwise isolation filters the result.
- **All seven shape tools** (`tools/shapes.ts`) are one machine: the tool id decides the kind, Shift is read on
  every move so the preview updates live, and the host turns the drag into an object on release. **That includes
  the rounded rectangle and the arc**, which the first attempt missed.
- **The Type tool** (`tools/type.ts`) places a text object where the click landed and opens its editor; the canvas
  still prevents the default focus change so the editor cannot be blurred before the first keystroke.
- **The registry** (`tools/index.ts`) now holds all twelve tools the palette offers, and `isStateMachineTool`
  answers for every one of them, so nothing falls through to dead code.

**The packaged run caught a real regression, which is the point of it.** The first version registered five shape
tools and forgot `roundedRect` and `arc`: those tools became no-ops and the run reported *created star* for a
rounded-rectangle drag and *created line* for an arc drag. Registering the missing two restored all seven, and the
run went green again - 126 steps, unchanged. The lesson is recorded in DECISIONS: the registry must be checked
against the palette's tool list, not against the tools that happened to be ported.

**Behaviour frozen:** 241/241 unit tests (5 new: lasso path and release semantics, the cap and Escape, live Shift
in the shape preview, cancel leaving no object, Type placement), layer check on 95 files, clean typecheck and
build, and the packaged run's **same 126 steps across seven reports**.



## Phase 3.2 - Selection, Direct Selection, and the Hand are state machines (2026-10-18, issue #108)

The canvas stopped owning gestures. `src/tools/` now holds a tool contract and three machines.

- **The contract** (`tools/types.ts`): a tool receives a pointer position in **both** coordinate systems
  (scene units for hit testing and drawing, screen pixels for panning), the current selection, and an injected
  `ToolHost` with the dozen operations a tool may perform - hit test, select, toggle, begin/move/end/cancel a
  move, marquee preview and commit, viewport read and set. **Tools never touch the document**; the host does,
  which is what makes them testable without a canvas.
- **One machine, two arrows** (`tools/select.ts`): the black and white arrows are the same state machine with a
  `deep` flag, so a click, a shift-click, a drag, and a marquee behave identically for both - the difference is
  only which node the hit test resolves to.
- **The Hand** (`tools/hand.ts`) measures in screen pixels and sets an absolute pan from the pan it started at,
  because a scene-space delta would feed back on itself as the view moves.
- **The canvas is a host**: it routes pointer down/move/up to the active machine, supplies the host built from
  the same store calls the inline gestures used, and keeps the marquee preview through its existing overlay.

**Behaviour frozen:** 236/236 unit tests (8 new in `tests/tools.test.ts`: click selects and begins a move, shift
toggles, clicking an already-selected object does not deselect, an empty press starts a normalised marquee that
commits with the deep flag, Escape rolls a move back, the Hand pans by screen delta from its origin and stops on
release, and the registry exposes exactly the three machines). Typecheck, layer check (92 files), and build are
clean; the packaged run reports the **same 126 steps across seven reports** as before the port.



## Phase 3.1 - the layer rule, enforced (2026-10-18, issue #107)

The first slice of the realignment: the architecture stops being a document and becomes a check.

- **`scripts/check-layers.mjs`** assigns every source file one of the eight layers (L0 `src/geom/`, L1 `src/doc/`,
  L2 `src/ops/`, L3 `src/render/` and `src/file/`, L4 `src/tools/`, L5 `src/state/` and the engine-ish parts of
  `src/app/`, L6 the rest of the interface, L7 shells and harnesses) and fails when a runtime import points
  upward. **Type-only imports may cross layers**, because they vanish at compile time and exist precisely so a
  lower layer can name a shape it does not own.
- **`src/geom/` exists**: `shapeGeometry`, `color`, `cmyk`, and `viewport` (with `Viewport`, `ZOOM_STEPS`,
  `ZOOM_MIN`, `ZOOM_MAX`, and `FIT_PADDING` - the viewport's parameters belong with its math, not with the
  theme). `Cmyk` moved to `geom/types.ts` so L0 no longer depends on L1; `doc/types` re-exports it.
- **It found real violations on its first run** - `actions.ts` importing `ui/cmyk` and `canvas/viewportOps`, both
  interface-layer modules used by the engine layer - which is exactly why the check exists.
- **`npm test` runs it first**, so an upward import fails the suite before a single test runs.

**Behaviour frozen, as the phase requires:** 228/228 unit tests pass, typecheck and build are clean, and the
packaged run reports the **same 126 steps across seven reports** as before the refactor (smoke 39, file 20,
text 12, ui 27, path 9, memory 11, stress 8). The layer check reports 88 source files respecting the direction.
No document-format change; no user-visible change.



## Project replanned around the reference architecture (2026-10-18, owner-approved)

The owner judged the build "not good enough" in feel and proposed using VectorCraft as a guideline. Reading that
repository produced a better plan than either "keep going" or "fork it":

- **Its most valuable artefacts are documents, not code.** `docs/gaps.md` is a ranked work list against
  Illustrator with estimates, and **gap 1 is interaction fidelity (60-90 agent hours)** - exactly the felt
  problem. `docs/architecture.md` prescribes an L0-L7 layering enforced by a build check.
- **We adopt the architecture, not the source.** The layers, the import direction, tools as state machines, and
  one command registry become ours; no Rust is ported, and the no-copy rule stands.
- **A new Phase 3 retrofits what exists** - layer check, `src/tools/` state machines, command registry - with
  behaviour frozen: identical tests and packaged run, no format change.
- **The phases were resequenced**: 3 realignment, 4 interaction fidelity, 5 path model and booleans, 6 type,
  7 appearance and effects, 8 files/interoperability, 9 parity gate, 10 compiler, 11 MCP, 12 cloud, 13 distant.
  The compiler keeps its position after the parity gate rather than being used to skip it.

**Recorded in:** `docs/MASTER_PLAN.md` (rewritten), `docs/PARITY_ROADMAP.md` (new, approved),
`docs/PLAN.md` (Phase 3 checklist), `docs/DECISIONS.md`, and `AGENTS.md` (the layer rule). No product code
changed in this replan.



## Issue #70 — radial gradients, stop editing, gradient strokes, full blend set (2026-10-18)

- **Radial gradients** on the same definition as linear ones (centre + radius), switchable without losing
  stops.
- **A stop editor**: colour and position per stop, add up to eight, remove down to two, always ordered by
  offset.
- **Gradient on fill, stroke, or both** — a gradient stroke keeps its dashes, caps, joins, and alignment.
- **All sixteen standard blend modes**, including hue, saturation, colour, and luminosity, applied to fills
  **and strokes**.
- **Recorded as unsupported:** freeform gradients, patterns, mesh, and recolour, because they need vector
  geometry or a pattern/mesh model the document does not have.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **228/228** (4 new in
`tests/gradients2.test.ts`: radial needs a radius, unknown types and targets refused, stop add/move/remove
keeping two, the scene carrying the target, and all sixteen blend modes accepted with an unknown one
refused); packaged run **126 steps across seven reports**, `[vectr-ui]` **27/27** with a new step creating a
radial gradient with three stops, painting the stroke, and compositing with a non-separable blend mode.



## Issue #69 — stroke alignment and the colour system (2026-10-18)

- **Stroke alignment**: centre (default), inside, or outside, in the Properties stroke section. Inside and
  outside clip to the outline and draw at double width, so the visible half is on the requested side.
- **Named swatches with CMYK and spot definitions**: create from the selection's fill or from CMYK values,
  apply with one click, and remove without touching objects already filled with that colour. Swatches are
  document data, validate at the boundary, and survive save/reopen.
- **CMYK** is stored exactly as entered and converted to RGB for display by a documented plain arithmetic
  conversion (`ui/cmyk.ts`); there is no ICC profile yet, and the record says so. `spot` marks a named ink
  without claiming separations.
- **Width profiles are recorded as unsupported** rather than faked: they need stroke-to-outline geometry,
  which this build does not have.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **224/224** (5 new in
`tests/swatches.test.ts`: CMYK↔hex round trips, add/set/remove with exact inverses, save/reopen of swatches,
the boundary refusals including CMYK outside 0–100, applying a swatch and storing stroke alignment, and an
unsupported alignment refused); packaged run **125 steps across seven reports**, `[vectr-ui]` **26/26** with
three new steps — a CMYK swatch is created and listed, applying it fills the selection, and stroke alignment
is stored.



## Issue #67 completed — rulers, grid, and guides (2026-10-18)

- **Rulers** along the top and left in scene units, with labelled major ticks that re-step as you zoom, and
  a corner box, so a position on the page has a number.
- **Guides are document data.** Drag off a ruler to place one, drag the line to move it, double-click to
  remove it, or View ▸ Clear Guides to empty them. They save with the document and reopen with it, and
  **Smart Guides snap to them**.
- **Grid** drawn inside each page under the artwork — 10-unit lines with a stronger line every 100 —
  toggled with Ctrl+'.
- Shortcuts follow Illustrator: **Ctrl+R** rulers, **Ctrl+'** grid, **Ctrl+;** guides, **Ctrl+Alt+;** clear
  guides. All of it is view chrome except the guides themselves.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (4 new in
`tests/guides.test.ts`: add/move/remove with exact inverses, validation of duplicate ids, unknown axes and
non-finite positions, a save/reopen round trip, the guide as a snap target, and the action path through the
store); packaged run **122 steps across seven reports**, `[vectr-ui]` **23/23** with three new steps — a
guide is drawn beside the rulers, removing it takes it off the canvas, and the grid toggles.



## Fixed: the canvas was covered, so the wheel and the Hand tool did nothing (2026-10-18)

The owner reported that the Hand tool did nothing and the scroll wheel had stopped zooming. Both were
one bug: the artboard chrome overlay's root div had lost `pointer-events-none` when the Artboard tool was
added, so it covered the whole canvas and swallowed every real wheel event, click, and drag.

- **Fixed:** the overlay root is `pointer-events-none` again; only its own labels remain, which never take
  input.
- **The Artboard tool is removed**, as the owner asked: tool id, action, palette slot, Shift+O, canvas
  gesture, preview, resize handles, and the drag maths module with its tests. Pages are still created,
  resized, and named from the Properties panel, with labels on the canvas and an outline on the active
  page.
- **Why the packaged run missed it:** it dispatched wheel and pointer events straight at the `<canvas>`
  element, which bypasses hit testing. The run now asks `document.elementFromPoint` what is on top of the
  canvas and drives the wheel and the hand **through that element**, and it asserts the canvas is the
  topmost target. A synthetic event is only evidence when it arrives the way a user's does.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **215/215**; packaged run **119
steps across seven reports**, `[vectr-ui]` **20/20** including three new steps — nothing covers the canvas,
the wheel zooms (1.00 → 1.43), and the Hand drags the view through the real target (panX −120, panY −80) —
plus the Space borrow/release round trip.



## Hand tool — drag to move the camera (2026-10-18)

- **`H`** activates the Hand tool in its own palette slot with an original palm icon. Dragging the canvas
  moves the view in the opposite direction, the way grabbing a sheet of paper does; the cursor is a grab
  hand, and a closed one while dragging.
- **Holding Space borrows the hand in any tool** and releasing it gives the previous tool back, so a pan
  never costs you the tool you were working with. Space is swallowed while it would scroll the page, and it
  still types a space inside a text field.
- The drag reuses the same `pan` gesture the middle mouse button uses, so the viewport has one code path.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (palette and chord
assertions for the new slot); packaged run **119 steps across seven reports**, `[vectr-ui]` **20/20** with
two new steps: pressing `H` and dragging the real canvas moves `panX` by exactly the drag distance, and
holding Space reports the hand while held and the previous tool after release.



## Artboard tool with its shortcut (2026-10-18)

- **Shift+O** activates the Artboard tool, in its own palette slot with an original page icon.
- **Drag on the pasteboard** to make a page exactly where you drag: it keeps the dragged size and corner,
  becomes active, and is one undo entry.
- **Click a page** to make it active; **drag its right, bottom, or corner handle** to resize it. The whole
  resize is one undo entry, and only the three growable edges are offered because a page's placed corner is
  its anchor.
- A dragged rectangle smaller than the minimum is ignored rather than creating a 1×1 page.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (4 new in
`tests/artboardTool.test.ts`: normalised drag rectangles with the minimum, the three resize edges, dragging
creating an active page where it landed and undoing in one step, and a live resize drag as one entry);
packaged run with a new `[vectr-ui]` step that presses Shift+O and drags the real canvas, asserting the
preview element appears and a 300×200 page is created.



## Canvas pass — sized artboards on a grey pasteboard, with presets (2026-10-17)

The owner asked for artboards with sizes to choose from and a canvas that is a set sheet with grey around
it, not an infinite white board. This is that pass.

- **Grey pasteboard, white page.** The viewport now clears to the pasteboard grey; each page paints white
  with a soft shadow and a one-screen-pixel edge, so the sheet is visibly a fixed size.
- **Bug fixed: pages follow pan and zoom.** They were drawn before the viewport transform, so they sat
  still while the artwork moved — only invisible at the default view.
- **A size menu with real presets:** Default 1200 × 800, HD 1920 × 1080, Square 1080 × 1080, Story
  1080 × 1920, Portrait 1080 × 1350, A4 and Letter at 300 dpi, plus Custom for any typed size.
- **Page chrome:** every page shows its name and size above its top-left corner; the active page carries an
  accent outline. A new page copies the active page's size.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **215/215** (one new case: presets
are real sizes, an exact match names its preset, anything else is Custom); packaged run **115 steps across
seven reports**, `[vectr-ui]` **16/16** with two new steps — a preset resizes the page to 1920 × 1080 and
each page is labelled on the canvas.



## UI pass, second half — Appearance, Color, status bar, Control panel (2026-10-17)

The rest of the shell now matches the Properties rebuild.

- **Appearance** edits the selection's fill, stroke colour and weight, opacity, and blend mode live, using
  the same actions as Properties — a view of one appearance model, not a second one.
- **Color** opens with the same live colour control (wheel, hex, recents), then the named Vectr palette and
  the colours this document already uses, with the active colour marked by a pressed state and a check.
- **Status bar** rebuilt: the tool is named in words (Direct Selection, not `directSelect`), separation is
  visual, the saved/unsaved state has a dot, the zoom readout is clickable and prints its chord, and the
  **isolation chip is back** — a merge resolution had dropped it while leaving the variable behind.
- **Control panel** reads as chrome instead of text: labelled controls, readouts in chips with tabular
  numbers, and the tool switch as one segmented control.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **214/214**; packaged run **113
steps across seven reports**, `[vectr-ui]` **14/14** with two new steps — the Color panel lists its palette
and applying a swatch changes the fill, and the Appearance panel's opacity slider updates the object live.



## UI pass — live Properties, a real colour control, and a layout that stays put (2026-10-17)

The owner asked for a Properties panel that updates in real time, a colour control with more options, and a
UI that looks and behaves better. This is that pass.

- **Everything is live.** Typing a number, dragging the opacity slider, and turning the colour wheel all
  reach the document on the change itself — no blur required. The edit session is the undo unit: focusing a
  field opens a transaction and blurring closes it, so a wheel drag is still one step to undo.
- **A colour control with options.** The swatch opens a popover holding the platform **wheel**, a **hex**
  field that accepts `#abc`, `abcdef`, or `#abcdef`, the **document's own colours**, a fixed twelve-colour
  **palette**, and **recently used** colours. Swatches show a check on the active colour and stay readable
  via Rec. 709 luma.
- **Shared field primitives** (`ui/fields.tsx`): one height, radius, focus ring, and label column for every
  input, a switch for toggles, a slider for opacity, and consistent buttons — so the panel reads as one
  surface instead of a pile of inputs.
- **Layout fixed.** Sections with headers, a fixed label column, controls that shrink, and
  `overflow-x-hidden` on every panel body: Properties scrolls vertically only. Scrollbars, range thumbs,
  colour swatches, number spinners, and keyboard focus are styled once in `styles.css`.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **214/214** (5 new in
`tests/fields.test.ts`: hex forms, RGB/readability, the gradient-angle round trip, a live session as one
undo entry, and a focus that changes nothing recording no history); packaged run **111 steps across seven
reports**, `[vectr-ui]` 12/12 with three new steps — the colour popover opens with wheel/hex/swatches,
clicking a swatch applies it immediately, typing in a number field updates the object **before blur with
focus kept**, and the panel's `scrollWidth` never exceeds its `clientWidth`.



## Phase 2 — exit audit (2026-10-17)

Every slice of Phase 2 has shipped a pull request with its own branch, tests, typecheck, build, packaged
evidence, catalog update, and self-review. This audit checks the epic's exit criteria against what is
actually on `main`, and names the gaps instead of rounding them up.

### Slice by slice

| Slice | Issue | Merged | Verified |
| --- | --- | --- | --- |
| 2.1 selection modes | #64 | #75 | 156 tests · packaged 94 steps · lasso rule follow-up #76 |
| lasso encloses like Illustrator | #64 follow-up | #76 | 156 tests · unit cases for enclosed vs crossing |
| 2.2 transforms (move/scale) | #65 | #77 | 165 tests · packaged 101 steps · rotate/reflect/shear recorded as remaining |
| 2.3 align, distribute, clipboard | #66 | #78 | 173 tests · packaged 100 steps · packaged run caught two wrong assertions first |
| 2.4 artboards | #67 | #80 (contract #79) | 177 tests · packaged 102 steps · no artboard tool, rulers, grid, or guides yet |
| 2.5 snapping | #68 | #83 (contract #81) | 186 tests · packaged 105 steps · drags only |
| 2.6 paint (fill, weight, colour, opacity, caps, joins, dashes) | #69 | #82, #84, #85, #88, #91 | 206 tests at #91 · packaged 107 steps · stroke alignment and width profiles remain |
| 2.7 gradients and blend modes | #70 | #90, #92 | 209 tests · packaged 107 steps · linear two-stop gradients and six blend modes; radial, multi-stop editor, stroke blending remain |
| 2.8 isolation and clipping | #71 | #86, #89 (contract #87) | 200 tests at #89 · packaged 107 steps · one clip per shape, sampled curves |

### The epic's exit statement, honestly

Phase 2's stated exit is *"users can create polished layered vector artwork with standard tools"*. On
`main` today a user can: draw seven shape kinds; select objects, nested leaves, lasso-enclosed sets, and
drill into groups; move, scale, nudge, align, and distribute; copy, cut, and paste; work across multiple
artboards; snap to pages and objects with Smart Guides; edit fill, gradient, stroke weight, colour, caps,
joins, dashes, opacity, and blend mode; isolate a group; and clip a group to one of its objects — with
every edit one undo entry, saved and reopened byte-stably, at format version 4.

**That is substantially the exit, with five named gaps rather than silent ones:**

1. **No rotation, reflect, or shear.** `SEL-02` stays `building`: the scene builder carries no rotation and
   the hit test is axis-aligned, so those need a rotation slice (scene matrix, inverse-rotation hit test,
   rotated bounds and outline) before a control can be honest.
2. **No artboard tool, rulers, grid, or placeable guides.** `CAN-01` stays `building`; pages exist and are
   editable from Properties, but the precision-canvas surface is not there.
3. **Gradients are linear and two-stop in the UI.** `PAINT-03` stays `building`; the model accepts up to
   eight stops and the compiler will want them, but the panel offers start/end plus an angle.
4. **Blend modes apply to fills only**, and only six of them (`APP-01` `building`). Stroke and text blending
   need an isolation group.
5. **No swatch libraries, CMYK, or spot colours.** `PAINT-02` is still `planned`: colours are hex strings.

### Recorded limits a user can run into

- Marquee and lasso ignore clipping masks (a click does not): selecting by area can catch a clipped-away
  object, while clicking its hidden part selects nothing.
- One clip is in force per shape: an inner clipped group replaces an outer clip instead of intersecting.
- Clip curves are sampled (ellipse 64 points, four per rounded corner), and text/image clips use the box.
- A nested node inside a *scaled* group would scale in local units; nothing can create such a group yet.
- Snapshots and budgets are unchanged from Phase 1: 600 MiB idle, 1,200 MiB stress, Windows-only testing.

### Verification of the audit itself

Read from `main` at `5d0fffe` with `npm test` (**209/209**), `npm run typecheck`, and `npm run build` clean.
The packaged run each slice cited is the `electron . --smoke=stress` pass recorded in its pull request; the
most recent is **107 steps across seven reports**, `[vectr-smoke]` 39/39.




## Phase 2.1 — selection modes, lasso, and a live corner radius (2026-10-17, issue #64)

Phase 2 is under way. The owner's instruction was to start it, ship each issue as its own pull
request, and merge what has been reviewed properly. This is the first slice of the dependency order
in `docs/PLAN.md`; it needs none of the four open Phase 2 decisions.

**What now works**

- **Direct Selection (`A`)** selects the deepest leaf under the pointer, and its marquee selects
  leaves rather than whole groups. Selection (`V`) still returns the top-level object. The two share
  Illustrator's black/white arrow palette slot with a flyout.
- **Double-click nests one level at a time.** `hierarchySelection` walks the top-level-to-leaf chain
  and descends one step, so a second double-click reaches the child and a leaf stops. A double-click
  that lands on a text object still opens the inline editor.
- **Lasso (`Q`)** selects every visible, unlocked object its freehand path touches — corner inside
  the path, path vertex inside the object, or an edge crossing — with Shift adding to the selection.
  Its own palette slot, its own preview, and Illustrator's own key.
- **The corner radius is now editable on an existing rectangle.** `setCornerRadius` is a document
  command with an exact inverse; the Control panel's `Corners` field and a new Properties field edit
  it, both clamped to half the shorter side. A locked rectangle, a non-finite value, a negative one,
  and one past the clamp are all refused by the command with their own codes.

**Evidence**

- `npm run typecheck` clean, `npm run build` clean, `npm test` **156/156** (11 new in
  `tests/selection.test.ts`: polygon containment including a concave path, the lasso's touched-bounds
  rule with deep/collapsed/locked/hidden cases, hierarchy drilling at four depths, the radius command
  with every refusal and an exact inverse, the clamp-and-undo control path, the palette grouping, the
  two chords, and the radius field's presence/absence rules).
- Packaged `electron . --smoke=stress` on the production bundle, with `ELECTRON_RUN_AS_NODE` cleared:
  **94 steps across seven reports, all passing** — `[vectr-smoke]` 26/26 (five new: direct selection
  reaches a nested leaf, double-click drills one level, the lasso selects what its path touches,
  corner radius clamps as one entry, undo restores the previous radius), `[vectr-file]` 20/20 (new:
  reopen restores the edited corner radius 24), `[vectr-text]` 12/12, `[vectr-ui]` 8/8 (the palette
  slot assertion now expects four slots and the Lasso's `Q`), `[vectr-path]` 9/9, `[vectr-memory]`
  11/11, `[vectr-stress]` 8/8.
- The run also settles the environment question from the records correction: `npm run smoke` does
  work here once `ELECTRON_RUN_AS_NODE=1` is cleared; the earlier attempt was Electron running as
  Node, and a second attempt without that flag had simply not finished before it was sampled.

**Recorded limits** (also in `docs/DECISIONS.md` and `PATH-02`): no anchor-level selection or Group
Selection tool, no corner widget on the canvas, and the lasso's rule is the touched-bounds test
rather than Illustrator's enclosed-path test.

## Records corrected: stale Phase 1 statements, and no more divergence counting (2026-10-17, docs)

The owner asked for a read-through of the rules, plans, and progress records. Reading them against
the code found six statements that had drifted; this pass corrects the record only. No product
code, document format, command, or behavior changed.

1. **The UI-01 entry said the shell refinement was still unmerged** — "normal/high-DPI desktop
   inspection remains required before the slice is merged". It was merged as PR #63. The entry now
   records the merge, the checks that actually ran at the branch head, and the one check that did
   **not** run: the desktop visual pass PR #63 itself lists as unavailable.
2. **The "Known issues" block was Phase-1-era.** It claimed nothing was persisted, the layer tree
   was read-only, `cornerRadius` was modelled but not drawn, and the File menu was absent; all four
   had shipped. It is rewritten to the product's actual limits, split into what is not built yet,
   verification gaps, and accepted limits.
3. **`README.md` advertised 119 unit tests and a 37-step smoke run.** `npm test` is 145/145 as of
   this pass, and the hard-coded smoke step count is gone: it changes whenever a slice adds a step,
   and the README is not where that number is maintained.
4. **The catalog** listed `duplicate` as still planned on `SEL-03` although `object.duplicate` ships
   from four surfaces as one undo step, and recorded `Escape` as a deselect after the conformance
   pass made it a cancel key.
5. **`DOC-01` still said format version 2 was current.** `FORMAT_VERSION` is 3 after IMAGE-01 added
   the link mode, normalized crop, and mask reference; documents at v1, v2, and v3 all open.
6. **Divergence counts contradicted each other** — sixteen in `DECISIONS.md`, nineteen in the
   catalog, fourteen and eighteen in different parts of this file. Rather than compute a seventh
   number that would drift the same way, the catalog, this record, and the decision log now point
   at the per-slice lists in `docs/DECISIONS.md` as the authority.

**Verification.** `npm run typecheck`, `npm run build`, and `npm test` (**145/145**) all passed in
this session on this branch's tree. `npm run smoke` was
attempted and **did not complete**: `ELECTRON_RUN_AS_NODE=1` is set in this shell, so `electron .`
ran as plain Node, and with that cleared the app launched and rendered but had not finished the run
after several minutes here. No packaged evidence is claimed. The README now documents the
`ELECTRON_RUN_AS_NODE` trap and no longer quotes a step count.

## Autosave, crash recovery, preferences, and the memory budget (2026-10-14, owner spec)

The owner set the autosave rules, delegated the memory number, and approved the next capability
slices. This is the first of them (`feat/recovery-preferences`, issue #56).

**The rules, as implemented**

| Owner's rule | What it means here |
| --- | --- |
| "should save as .vectr folder in the user folder for recovery" | The snapshot is `userData/recovery.vectr/`: `manifest.json` + the content-addressed `assets/` + a `recovery.json` sidecar. Written with the same failure-safe write a normal save uses, outside any project. |
| "if vectr crashes it brings up the old file saying it closed in a wrong way" | An orderly quit writes a clean-exit marker; a crash cannot. At launch, a snapshot with no marker opens a dialog: "Vectr closed unexpectedly", the document's name, when the copy was taken, and Restore / Discard. Restoring reopens the document **at its own path**, so Save goes back to the user's file, and restores the revision the file matched so the recovered work is correctly dirty. |
| "auto save should only work when a file is already saved" | `shouldWriteSnapshot`: an interval snapshot needs a dirty document that already has a file. An untitled document is never autosaved. The close path is a different net — it fires as unsaved work is dropped, so it covers an untitled document too. |
| "the user can change the interval on the settings" | `settingsStore` persists `autosaveEnabled` and `autosaveIntervalMinutes` (1–60, default 10 minutes like Illustrator) in `localStorage`; Edit ▸ Preferences… (Ctrl+K) edits them; the timer follows the setting. |

**Why the folder matters, not just the shape of it:** the old snapshot held only the manifest, so a
crashed document with placed images would have come back with empty frames. The snapshot now carries
the bytes, and restoring refills the asset registry from the manifest's own references.

**The memory budget is decided (the owner delegated it).** Whole-app working set, all processes:
**600 MiB** for an idle editor (measured **369.1 MiB** with nothing open in this run; ~453 MiB in the
Phase 1 audit) and **1,200 MiB** for 1,000 shapes + 48 images (measured **703.5 MiB** peak, 0 decoded
images after close). Both are asserted in the packaged `[vectr-memory]` report, alongside "decoded
images back to 0 and registry empty after close". The reasoning and the two honest limits — budgets
apply to a fresh window and a single peak, and CanvasKit does not return its WASM/GPU memory promptly
(703.4 MiB after close in the same session) — are in `docs/DECISIONS.md`. **The idle budget was
originally asserted in the wrong place** (after a stress document, where it read 680 MiB and failed);
the run's own failure caught that, and it is now measured where "idle" means something.

**Evidence**

- **143/143 unit tests**, including a new `tests/autosave.test.ts`: the autosave rule (saved vs
  untitled, dirty, enabled, close-vs-interval), the interval range and clamping, settings persistence
  and foreign-data refusal, and the crash copy (it says it closed unexpectedly, names the document and
  the file, and admits an unusable timestamp rather than faking one). The recovery suite now proves a
  folder snapshot carries asset bytes, that what the manifest references is what comes back, and that
  a manifest without a sidecar, a corrupt sidecar, or a missing manifest all count as **no** snapshot.
- **`[vectr-file]` grew to 19 steps** with four new ones, all passing in the packaged app: the
  snapshot is a project folder carrying the document's assets; an unclean exit is reported as a crash
  *by name* (the dialog is real DOM, `data-crash-dialog`); restoring brings the work back **and keeps
  it attached to its file**; and an interval snapshot is refused for a document that has not been
  saved yet.
- **`[vectr-memory]` grew to 11 steps**: the idle budget, the stress budget, the bounded decoded-asset
  cache, and an explicit record of the post-close working set so the high-water mark is neither
  presented as idle behavior nor mistaken for a leak.
- Packaged totals: **87 steps across seven reports**, all passing.


## The inline text editor now grows as you type (2026-10-14, owner report)

"I told you the text box that appears when you click for the first time [should] expand when you
write more, as it's too small and nothing fits in it." Correct, and this is what was wrong: the
editor was sized from the node's **stored** box — the text's size at its last commit — so a new empty
object started at 32 px and stayed there, clipping everything after the first glyphs.

**Fixed** (`fix/text-editor-grows`, issue #54):

- `src/app/canvas/textEditorBox.ts` (new, pure, unit-tested): the sizing rule — measured size, a
  32 px × one-line minimum so an empty object is still clickable, 2 px for the border that sits inside
  the box, whole pixels.
- `TextEditor` takes a `measure` callback and re-measures on **every** keystroke with the same
  function the commit uses, so the box you type in is the box the canvas stores and draws.
- `wrap="off"` + `white-space: pre` + the node's font family: the canvas never wraps text, so the
  editor must not either.

**Evidence:** one new unit test (138 total, all passing) and five new packaged steps in
`[vectr-text]` (12 there now, 79 across the seven reports) that measure the real textarea's bounding
rect: the editor was **34 px** wide on the first click and **312 px** after a long line was typed,
grew **19 px → 36 px** tall when a second line was added, and the committed object stores the box the
editor had grown to (354×38 document units at that zoom).

Still a documented difference: the canvas underneath shows the previous box until you commit, because
a text edit must stay **one** undo step (issue #16) rather than issuing a command per keystroke.


## Shape tools complete, honest drag previews, and autosave/recovery answered (2026-10-14, owner request)

The owner reported that an ellipse drag previewed a rectangle, that Shift did nothing, and that
"line, polygon, star, arc, rounded corners they are all missing" from the phase table's PATH-01 row.
All three are closed, and the rest of the owner's list is answered below with its real status.

**What changed (issue #52, `feat/path-shapes`)**

- **The preview is now the shape.** `src/doc/shapeGeometry.ts` is the single source for every
  outline; the renderer builds its Skia path from it and the canvas builds the drag preview from the
  same points, so a preview can no longer disagree with what gets drawn. The old overlay was a
  bordered `<div>`, which is exactly why an ellipse looked like a rectangle.
- **Shift constrains** (`src/app/canvas/shapeDrag.ts`): square for rectangle/rounded rectangle/
  polygon/star, circle for ellipse/arc, 45° snap for a line, read on every move.
- **The missing shapes exist**: `line`, `polygon` (3–60 sides), `star` (3–60 tips + inner radius),
  `arc` (start, sweep, pie), and `rect.cornerRadius` is now **drawn** rather than only modelled. Each
  has its own tool in the shape slot, which now holds seven members behind one flyout (Rectangle `M`,
  Rounded Rectangle, Ellipse `L`, Polygon, Star, Line Segment `\`, Arc).
- **The options bar follows the member**: Corner radius, Sides, Points + Inner radius, Stroke weight,
  Start angle + Sweep + Pie — each setting what the next shape draws.
- **Format version 2** with `[1, 2]` supported: old files still open, no migration needed, and the
  validation boundary checks the new parameters (sides, tips, inner radius, sweep, corner radius,
  line corner) so a hand-edited file is refused with a reason.

**Evidence**

- **137/137 unit tests**, including a new `tests/shapes.test.ts` (geometry exactness, arc angle
  conventions, corner clamping, drag constraints and normalisation, creator parameters, boundary
  validation of all six shape kinds, scene parameters, marquee selection, a byte-identical v2 round
  trip, and one-entry undo of a created shape) plus a v1-manifest test proving old files still open.
- **New packaged report `[vectr-path]`, 9 steps**, driving the real palette, the real options bar, and
  real pointer drags: the flyout lists seven members; an ellipse drag previews an `<ellipse>` element
  and creates an ellipse; Shift draws a 137×137 circle; Polygon 8 sides; Star 7 points at 30% inner
  radius; Rounded Rectangle radius 24 reaching the scene; a Shift line segment snapping to a 45° step
  with the stroke weight set; a 180° pie arc.
- Packaged totals are now **74 steps across seven reports** (smoke 21, file 15, text 7, ui 7,
  path 9, memory 7, stress 8).
- The report caught a real defect on its first run: the shape switch in the options bar still
  hardcoded `rect`/`ellipse`, so picking Polygon/Star/Line/Arc activated Rectangle. Fixed, and now
  proven per member.

**The owner's question: "auto save and crash recovery — how are they?"**

They are implemented and evidenced. This is exactly what exists (`DOC-04`, issue #19):

| Behavior | Status |
| --- | --- |
| Rolling recovery snapshot while the document is dirty | **Yes** — every 30 s (`RECOVERY_INTERVAL_MS`), written only when `isDirty()` |
| Snapshot before the window unloads | **Yes** — `beforeunload` handler |
| Snapshot before unsaved work is discarded (close → discard, New, Open) | **Yes** — taken before the old document is dropped |
| Recovery data kept outside the project, so a failed save cannot corrupt it | **Yes** — `userData/recovery` |
| Checked at launch and offered in the File menu | **Yes** — `File > Recover Unsaved Work`, enabled only when a snapshot exists |
| Consumed once used | **Yes** — cleared after a successful recover or save |
| Proven end to end | **Yes** — `[vectr-file]` writes a snapshot, refreshes availability, recovers the unsaved rename, and asserts it clears |

Not yet built, stated plainly: an autosave that writes **into the open project** (Illustrator does not
do this either — its "Automatically Save Recovery Data" writes recovery data and Save stays manual),
a Preferences UI for the interval (30 s is a constant), and a visible "recovery available" badge
beyond the File menu item. If the owner wants an in-place autosave or a preferences control, that is a
small slice — it needs a decision on the interval and on whether writing into the user's file without
an explicit Save is acceptable.

**The rest of the owner's list, with its real status** (the phase table's own wording is quoted):

| ID | Expected at phase exit | Real status |
| --- | --- | --- |
| PERF-01 | verified, or blocked with recorded evidence | **Open, gate amended, not met.** CanvasKit recorded-picture measured; no candidate meets 33 ms on 10,000 loose primitives. The budget still needs an owner decision. |
| DOC-01 | verified | **building.** Model, ids, ordered tree, artboards, revision, and now format v2 are implemented and tested; `verified` needs the save/reopen + platform recording that `DOC-04`'s evidence partly supplies. |
| DOC-02 | verified | **building.** Tree, nesting, lock/hide with inheritance, drag reorder, group/ungroup, Arrange, duplicate, thumbnails. Missing: isolate mode, the target/locate column, nested thumbnails, layer-into-layer drag. |
| DOC-03 | verified | **building.** One validated command path, transactions, undo/redo with exact inverses, refusal codes. Nothing known is missing; it lacks the acceptance fixture that `verified` requires. |
| DOC-04 | verified, or partial with recorded limits | **building, close to partial.** Save/open/recover/save-as, asset portability, autosave snapshots, and crash recovery all work and are evidenced; missing an explicit limits statement and the in-place autosave question above. |
| PATH-01 | building (rectangle and ellipse) | **building, now the full list** — rectangle, ellipse, line, polygon, star, arc, and drawn rounded corners. Missing: spiral, grid, flare, and live corner reshaping. |
| SEL-01 | building (pointer and keyboard object selection) | **building.** Click, shift-click, marquee, select-all, Escape, inherited locks. Missing: direct selection, lasso, anchor-level selection. |
| SEL-03 | building (reorder, group, ungroup) | **building.** Reorder, group, ungroup, arrange, duplicate, new layer, locked-aware delete. Missing: **distribute, copy/paste, and global edit**. |
| TYPE-01 | building (plain point text) | **building.** Point text with exact-inverse commands, a measured box, alignment, size, colour. Missing: **area text, text on a path, threaded text**, and typography UI beyond the options bar. |
| IMAGE-01 | building (place, embed, link, relink, crop, masks) | **building.** PNG/JPEG Place and Place Linked, content-addressed embedded assets, external linked sources, missing-link placeholder/relink, non-destructive crop, and raster alpha masks with exact-inverse commands. Still missing: clipping masks, tracing, generic mask editing, and colour management. |

The honest summary: the phase table is accurate about what was expected, and PATH-01 was the only row
on the owner's list whose content was actually absent; the others are missing *parts* of rows already
marked `building`. The largest genuinely unbuilt items are area/threaded text, link/relink and masks,
distribute and copy/paste, isolate mode, and the PERF-01 budget decision — each needs an approved
slice, and none of them is a one-file change.

**Next, in the order I would take them** (each still wants the owner's approval before it starts):

1. `SEL-03`: copy/paste (Ctrl+C/X/V, with Illustrator's paste offset) and distribute.
2. `TYPE-01`: area text (a box that wraps), then threaded text between boxes.
3. `IMAGE-01`: link/relink (a link is already content-addressed, so relink is a swap) and a crop
   rectangle that clips an image.
4. `DOC-02`: isolate mode and the target/locate column, which the Layers panel still lacks.
5. `PERF-01`: the memory budget decision, which is the only Phase 1 item that cannot be closed by work.

## Tool options bar and the grouped shape tool (2026-10-14, owner request)

The owner asked for a small horizontal bar that changes with every tool, "like the one in
Illustrator", and for the rectangle and the ellipse to be one shape tool. Both are Illustrator
conventions, and both are now in the shell (`feat/tool-options-bar`, issue #50).

**What was built**

- `src/app/ui/toolOptions.ts` (new, pure): `TOOL_GROUPS` — the palette as three slots
  (Selection, Shape, Type) with Rectangle and Ellipse as two members of the shape slot — plus
  `displayToolFor` (the slot shows the member in use, or the one last picked),
  `hasSelectedText`, and `toolOptionsModel(tool, selection, document, defaults, canRun)`, which
  returns the bar's controls as data.
- `src/app/shell/ToolOptionsBar.tsx` (new): Illustrator's Control panel in Vectr's chrome, under
  the menu bar. Selection tool → X/Y/W/H readouts and the object commands the state allows; shape
  tool → the Rectangle/Ellipse switch, the next shape's fill, a Stroke readout; Type tool → size,
  horizontal alignment, colour, and a hint saying whether they apply to the selection or the next
  text object.
- `src/app/shell/ToolPalette.tsx`: rewritten around the groups, with the corner-triangle flyout
  (also on right-click) listing the members and their `M` / `L` keys.
- `workspaceStore.creationDefaults`: the shape the slot shows and the fill, size, alignment, and
  colour the tools draw with, so the bar's controls actually mean something.
- `setToolShapeMember`, `setToolShapeFill`, `setToolTextFill`, `setToolTextSize`,
  `setToolTextAlign` in `src/app/actions.ts`: each edits the selection when it can take the change
  (one undo entry, like any style or text edit) and otherwise sets what the next object uses.
  `tool.rect` / `tool.ellipse` route through `setToolShapeMember`, so the palette, the flyout, the
  bar's switch, and the keyboard shortcuts always leave the slot showing the same tool.
- `createRect` / `createEllipse` take the fill to draw with, and `CanvasView` reads the defaults
  when it creates a shape or a text object.

**Evidence**

- 129/129 unit tests pass, including three new cases: the group table and member memory, the bar's
  per-tool model (empty state, shape row, type row, selection row, gated commands), and that
  picking a member anywhere remembers it.
- New packaged report `[vectr-ui]`, 7/7 steps: the palette shows three slots with a shape flyout,
  clicking the Type slot changes the bar, the Type tool draws with size 42 / centre / `#7c6cf5`,
  the bar's switch activates the member it names, a drag draws one ellipse with the chosen fill, the
  Selection row reports X/Y/W/H and enables Duplicate, and the flyout switches members.
- Total packaged evidence is now **65 steps across six reports**.

**Two things the work exposed, both fixed**

1. `runEditorAction('tool.ellipse')` set the tool but not the remembered member, so picking Ellipse
   from the flyout and then switching tools made the shape slot fall back to Rectangle. Every tool
   entry point now goes through `setToolShapeMember`.
2. The new smoke report first failed because its synthetic drag used `pointerId: 2`;
   `setPointerCapture` rejects an id that is not an active pointer, so the gesture never started.
   A mouse is pointer id 1, and the harness now drags as one — the same class of lesson as the Type
   tool bug: a scripted event is only evidence when it goes through the browser's real path.

**Divergences** are recorded in `docs/DECISIONS.md` (read-only geometry readouts, no
Appearance/Align/Transform sections, no corner-radius control because the renderer does not draw
rounded corners, stroke as a readout, and a fixed quick-fill palette).


## Phase 1 — exit audit (2026-10-14, after the owner asked whether it is really done)

The owner asked for the epic's exit criteria to be checked one by one rather than taken on trust.
Each criterion below was verified against evidence produced on `main`, and the two shortfalls found
were closed in the same session (`fix/phase-1-exit-evidence`).

| Epic exit criterion | Verdict | Evidence |
| --- | --- | --- |
| A user can create, edit, save, reopen, and recover a layered document with rectangles, ellipses, groups, text, and **images** | **Met** | `[vectr-file]` 11/11 saves and reopens a document containing a nested group, text and a placed image, then resaves it byte-identically; images shipped as issue #17 (`IMAGE-01`) and are drawn from their asset in `[vectr-stress]` |
| Every visible edit is one bounded transaction, and no failed command leaves a partial mutation | **Met** | `[vectr-smoke]` asserts one-entry drag, group, text edit; `runPlan` rolls back a refused plan; the command path returns a code without mutating |
| Save/reopen preserves stable IDs, layer order, nesting, and asset bytes | **Met** | Round-trip fidelity test over every node kind; asset bytes verified by content hash on open; `[vectr-file]` resave is byte-identical |
| Canvas paint order equals layer-tree order at every moment | **Met** | `buildScene` walks the tree once; tests assert scene order equals tree order after grouping and arranging |
| The spike records total-process, JS, WASM, and GPU memory plus redraw, resize, **zoom**, replacement, and repeated load/unload, with an explicit verdict | **Met (verdict: amended, not met)** | `.ecc/benchmarks/phase-one/summary.json`: working set 817 MiB, private 995 MiB, **GPU 280 MiB**, `wasmBytes` 7.3 MB, `maxHeapBytes` per entry, scenarios `fixture`/`resize`/`replace`/`unload`, leak verdict "retained scene objects returned to zero". **Zoom was missing** and is now recorded in `[vectr-memory]`: 0.25× 7.6 ms · 1× 1.0 ms · 2× 0.6 ms · 4× 0.1 ms |
| Memory behavior on representative **and stress** documents is recorded | **Met, budget undefined** | Representative: 453.5 MiB (`[vectr-file]`). Stress: **792.6 MiB working set** with 1,000 shapes + 48 distinct images (157 KiB of PNG bytes, ~27 MiB decoded), 795.6 MiB after save, 799.8 MiB after reopen, 799.3 MiB after close with **0 decoded images held**. No owner-approved budget exists to test against (see below) |
| Catalog entries and `docs/PROGRESS.md` are updated in the same pull request as each behavior change | **Met** | Every slice PR carried its catalog and progress update |

**The two shortfalls, now closed:**

1. **Zoom had no recorded evidence** in any run, although the criterion names it. `[vectr-memory]`
   now draws the stress scene at four zoom levels and records each time.
2. **The decoded-asset cache was unbounded per asset id.** The epic's own architecture constraint
   says renderer caches must be "derived, bounded, and explicitly disposed", and a session that
   opened several documents would have accumulated their pixels. `EditorRenderer.retainAssets()`
   now releases every decoded image the current document does not need, the canvas calls it whenever
   the asset set changes, and `RenderStats.decodedAssets` makes the bound observable — the packaged
   run asserts it returns to 0 when the document is closed.

**One owner decision is still open, and it is not something I should invent: there is no approved
memory budget.** `docs/DECISIONS.md` records that "the exact budgets need owner approval in the
benchmark", and no approval is on file. The numbers above are therefore recorded against an
undefined target. Measured behavior worth deciding against:

- An empty editor with a small document sits at ~**453 MiB** whole-app working set.
- The stress document (1,000 shapes + 48 images) adds ~**340 MiB**, reaching ~**793 MiB**.
- Closing the document releases the decoded cache (48 → 0 images, registry empty) but the process
  working set does **not** fall back to the baseline within the measured window (~799 MiB): CanvasKit's
  WASM and GPU allocations are not returned to the operating system promptly. A fresh window starts
  clean, which is why this is recorded as a behavior to budget around rather than a leak — the
  leak check in the spike verdict passes, and retained scene objects return to zero.


## Phase 1 — complete

**Product statement, demonstrated on the packaged Windows build: a user can create, edit, save,
reopen, and recover a layered document.**

All six approved slices are merged to `main` — editable shapes (#18), layers and groups (#20),
plain text (#16), images (#17), durable local documents (#19) — on top of the renderer spike (#15,
optimized in #23) and the workspace shell (#28), with the aggregate-inverse command work (#34) that
makes a composed gesture one undo step and a UI conformance pass (#36).

Exit evidence, all produced in this session on `main`:

- `npm run typecheck` clean, `npm run build` clean, `npm test` **119/119**.
- `electron . --smoke=stress` on the production bundle passes **37/37** recorded steps across three
  reports:
  - `[vectr-smoke]` **18/18** — create, select, drag as one history entry, undo/redo, marquee, a
    rejected command, delete with selection pruning, group as one entry, undo-ungroups, text
    creation and one-entry editing, an invalid text style rejected, and a missing font retired.
  - `[vectr-file]` **11/11** — save, dirty-state clearing, an edit after save, reopen restoring the
    layer tree, geometry, text and the image, a byte-identical resave (3208 bytes), a clean
    reopened document, recovery snapshot written, recovery restoring unsaved work, recovery
    cleared, and a memory record of **453.5 MiB whole app** with one image asset.
  - `[vectr-stress]` **8/8** — a real PNG imported and drawn from its asset, undo/redo of the
    placement, an unavailable font reported rather than silently drawn, and **1,004 shapes in 16
    buckets at render p95 1.0–1.3 ms over 60 frames** against the 33 ms interaction target.

Exit criteria from the epic, with where each is proven:

| Criterion | Evidence |
| --- | --- |
| One authoritative versioned document with stable ids and an ordered tree | `DOC-01`; 119 tests; manifest round trip |
| One validated, serializable, undoable command path for every mutation | `DOC-03`; every rejection has a code; `batch`/transaction history |
| Bounded transactional undo/redo, a drag or text edit as one entry | `DOC-03`; the smoke's one-entry steps |
| Layer list, multi-selection, reorder, group/ungroup, nesting, paint order | `DOC-02`/`SEL-03`; the smoke's group steps; paint-order tests |
| Plain text with content, position, size, color, multiline, missing-font behavior | `TYPE-01`; the substitution report in the smoke |
| Images into content-addressed assets that join selection, movement, ordering, history | `IMAGE-01`; the smoke's import/undo/redo/draw steps |
| New/open/save/save-as, manifest plus asset directory, validation, dirty state, failure-safe writes | `DOC-04`; the `[vectr-file]` report and the file tests |
| Crash recovery offered explicitly, discarding the only lossy path | `DOC-04`; one rolling snapshot, tested |
| No JSON-embedded base64 assets and no whole-document undo snapshots | Asserted by test; history stores inverses |
| Memory recorded for a stress document after save, reopen, and close | `[vectr-memory]` 6/6: 792.6 MiB stress working set, 799.8 MiB after reopen, 799.3 MiB after close with 0 decoded images held — see the exit audit above |

Recorded gaps and limitations, so Phase 2 starts from an honest baseline:

- **Platform coverage is Windows only.** macOS and Linux build and launch are still unverified, which
  is why the catalog entries stay `building` rather than `verified`.
- **No GUI automation.** Drag, the inline text editor's overlay, the native dialogs, and the window
  close guard are verified by their pure logic, by the store-level steps, and by construction — not
  by driving the real window.
- Documented divergences from Illustrator remain (`docs/DECISIONS.md`), including read-only
  geometry/stroke fields, no rulers/guides/workspaces, no isolation mode, no duplicate/copy-paste,
  no vector clipping masks or image tracing, no area text or character styles, and Layers thumbnails.
- One editor window and one document at a time; no tabs or multiple documents.
- The recovery snapshot keeps one rolling copy with no merge, so a crash after a long unsaved
  session can lose the state from before that session's last snapshot.
- **The renderer gate is not fully closed.** `PERF-01` stays open with the recorded numbers: the
  frozen 1,000-shape stress document renders at p95 1.0–1.3 ms, but the #25 comparison's
  **10,000 loose primitives** case still misses the 33 ms target at 89.8 ms for CanvasKit
  (and 125.6 ms for the Vello candidate). That is a Phase 2 decision with revisit triggers
  (wasm threads with COOP/COEP, a retained-scene renderer, or a different runtime), not something
  this phase resolved.

Phase 2 inherits a versioned document with stable ids, a single validated command path, a measured
renderer, a working layer tree, and a project format the compiler can read.

## Done

- Documentation-only repository setup.
- Agent rules, planning record, decision log, and GitHub templates prepared.
- Stack-neutral agent roles, hooks, and planning/tracing workflows prepared.
- Agent-first delivery, branch naming, and progress-tracking policies recorded.
- Private GitHub repository created and configured as `origin`; the initial
  governance and planning branches were pushed. Later planning changes are
  currently local and unpushed.
- Master delivery plan revised: core reconstruction first; compiler next; MCP,
  cloud services, and proposal extensions afterward.
- Core architecture constraints for future MCP and built-in-agent support
  recorded before implementation begins.
- IDE work explicitly deferred beyond core parity, compiler, known extras, and
  future owner-selected expansion.
- Mandatory catalog and progress-update rules recorded for every capability
  change and handoff.
- Phase 0 direction approved pending a bounded renderer/memory benchmark:
  Electron + React + TypeScript, Windows-first testing, early macOS/Linux
  launch checks, renderer-independent document/command model, and TSX/Tailwind
  compiler contract.
- Memory efficiency elevated to a product requirement and future release gate.
- Repository stays private until the main Illustrator/compiler project is
  complete; no visibility change is authorized before then.
- Independent architecture review conditionally supports Electron, subject to
  the renderer/memory benchmark; no benchmark measurement or platform launch
  has been completed.
- Parity catalog v1 created with stable capability IDs, status definitions,
  minimum acceptance behavior, compiler support states, and the first proposed
  implementation slice.
- Phase 0 planning, catalog, and the benchmark harness were consolidated into
  `main`; Phase 0 itself remains open until the blocked benchmark produces
  evidence for the Electron/SVG decision.
- Benchmark harness started on `chore/renderer-memory-benchmark`: source test
  and UI production build pass. An initial Electron Builder runtime-packaging
  stall was repaired before the packaged Windows evidence run.
- Packaging was repaired and five packaged Windows synthetic-renderer runs
  completed. They show full-document SVG misses the stress interaction target;
  they do not verify real edited-document save/reopen, undo/redo, or recovery.
- Tauri comparison setup reached Rust, WebView2, Vite, and Cargo dependency
  compilation. It cannot yet produce an executable because the benchmark
  machine has no MSVC `link.exe`; two approved Build Tools installation attempts
  exited without registering Build Tools or installing that linker.
- Phase 0 platform decision completed after independent review: Electron +
  React + TypeScript + Tailwind + Vite is the development baseline; the
  full-document SVG renderer is rejected. CanvasKit/Skia is the next renderer
  candidate and must pass a bounded measured spike before editor work.
- Agent completion rule added: owner review/testing happens only after agents
  complete the approved outcome and their planned validation.
- Issue and pull-request workflow adopted (PR #21): every phase owns an epic
  issue created up front (#1–#14), sub-issues are generated when a phase starts,
  agents choose the phase's pull-request strategy, and the owner reviews, tests,
  and decides every merge. Phase 1 sub-issues #15–#20 are linked to epic #3.
- Tailwind installed as approved; `npm run typecheck` added; the Phase 0 harness
  identity is scheduled to move to the Vectr app identity in slice 2.
- Phase 1 slice 1 delivered (issue #15, branch `feat/canvaskit-renderer-spike`):
  frozen document-shaped fixtures for primitives, text, images, and nested groups
  at empty/representative/stress sizes; a WebGL CanvasKit renderer with retained
  objects, shared content-addressed fixture assets, and explicit disposal; a
  defined interaction methodology; and five packaged runs recorded in
  `.ecc/benchmarks/phase-one/`.
- Bundled Inter (SIL OFL 1.1, license included) because `canvaskit-wasm@0.42`
  exposes only `FontMgr.FromData` and no system font manager.
- Renderer spike verdict: **FAIL** — worst stress interaction p95 99.9 ms against
  the retained 33 ms target, with draw submission alone at 74.6 ms. Leak check
  passed (retained paths/images/paragraphs returned to zero after 10
  build/draw/release cycles); peak whole-app working set 817 MiB, private bytes
  995 MiB, GPU process 280 MiB across four processes. Full numbers and the gate
  definition are in `docs/PARITY_CATALOG.md` ("Renderer evidence (PERF-01)").
- Phase 1 slice 1b delivered (issue #23, branch `enhance/renderer-picture-replay`):
  a recorded-picture draw path (at most 16 Skia pictures over buckets of
  consecutive top-level roots), per-bucket invalidation for edits, cached paints
  with batch eviction, an edit scenario in the suite, per-mode verdicts, and a
  `--directory=`/`--contents=` runner for scoped evidence runs and quick checks.
  Renderer diagnostics now forward to stdout so a failed or hung run is visible.
- Optimization verdict: still **FAIL**, but the worst stress interaction dropped
  from 99.9 ms to 82.2 ms across five packaged runs. Nested groups at 10,000
  leaves now pass (34.8 → 21.4 ms), text at 1,000 nodes 32.2 → 12.4 ms, images
  3.6 → 2.5 ms, 1,000 primitives 7.5 → 7.3 ms. Text at 10,000 nodes is marginal
  (35.0 ms); 10,000 loose primitives remain the failing case. The remaining cost
  is GPU-side per-draw overhead across roughly 20,000 anti-aliased path draws per
  frame, not JS-to-WASM work. Edit cost (re-record one bucket): 1–7 ms at 1,000
  nodes, 22 ms at 10,000 text nodes, 54–61 ms at 10,000 loose primitives. Leak
  check passed in both modes; peak whole-app working set 861 MiB across four
  processes.
- The workflow and renderer stack merged into `main`: #21 (workflow), #22 (slice 1,
  `8c8f72c`), #24 (slice 1b, `325508e`), #26 (slice 1c comparison, `601c32e`), and
  #27 (small-vs-big merge policy plus mandatory self-review, `c0613de`).
- Phase 1 slice 2 delivered (issue #18, PR #30, branch `feat/document-command-core`):
  versioned document model with structural sharing (`src/doc/types.ts`,
  `document.ts`), stable rejection codes (`validate.ts`), one validated command
  path with inverse commands (`commands.ts`), bounded history with single-entry
  drag transactions (`history.ts`), pure hit testing (`hitTest.ts`), a
  paint-order scene builder (`src/render/scene.ts`), the editor renderer on the
  accepted recorded-picture path with per-bucket invalidation
  (`src/render/EditorRenderer.ts`), the editor store with one `dispatch` entry
  point (`src/state/documentStore.ts`), and the editor shell (toolbar, canvas with
  rect/ellipse tools, marquee, drag transactions, zoom/pan, layer list, shortcuts).
- The app identity is now `vectr` / `Vectr` / `com.vectr.app`, the benchmark
  runner targets `Vectr.exe`, and the Phase 1 benchmark harness stays reachable
  with `?benchmark` inside the same app.
- Slice 2 evidence: `electron . --smoke=stress` passes all nine command-path steps
  and measures 1,001 shapes in 16 recorded buckets at **render p95 1.10 ms** over
  60 frames (scene build 4.4 ms), with 48 unit tests passing and clean typecheck
  and build.
- Bugs found and fixed while building the slice: `replaceNode` never matched the
  document root (root-level inserts silently did nothing); `History` used a
  TypeScript parameter property that Node strip-only mode rejects; a locked group
  did not lock its subtree in hit testing; and a PowerShell rewrite of
  `package.json` added a UTF-8 BOM that broke the Vite build.
- Phase 1 slice 2b, the UI shell alignment (issue #28, PR #33, branch
  `feat/ui-shell-alignment`, stacked on #18): the shell is now a modern Illustrator
  rather than a placeholder — menu bar with Illustrator's menu structure
  (`src/app/MenuBar.tsx`, `menuModel.ts`), docked left tool palette with V/M/L and
  original icons (`ToolPalette.tsx`, `icons.tsx`), right panel dock with collapsible
  tabbed groups (`src/app/panels/PanelDock.tsx`), Layers panel with disclosure, eye,
  lock, and a reserved thumbnail slot (`panels/LayersPanel.tsx`), read-only
  Properties, Appearance, and Color panels, status bar, theme tokens
  (`src/styles.css` `@theme` plus `src/app/theme.ts`), one action table shared by
  menus, palette, and keyboard (`src/app/actions.ts`), an Illustrator-default
  shortcut map (`src/app/shortcuts.ts`), pure viewport arithmetic
  (`src/app/viewportOps.ts`), and workspace state split out of the document store
  (`src/state/workspaceStore.ts`) so layout changes stop waking document subscribers.
- Slice 2b evidence: `electron . --smoke=stress` passes all nine command-path steps on
  the new shell and measures 1,001 shapes in 16 recorded buckets at **render p95
  1.10 ms** over 60 frames (scene build 3.5 ms), WebGL; 64 unit tests pass (16 new
  shell tests) with clean typecheck and build.
- Slice 2b bug found and fixed by the new tests: Hide/Lock over several selected nodes
  first shared one transaction, and a transaction keeps only the first inverse, so
  undo restored one layer and left the others hidden. Flag changes now record one
  entry per node, and the aggregate-inverse fix is logged as a follow-up instead of
  changing the command model inside a UI slice.
- Phase 1 slice 2c, the aggregate inverse (issue #34, branch `feat/aggregate-inverse`):
  a transaction may contain many commands and undo/redo as one history entry. New
  `batch` command variant with an atomic fold and an inverse of the step inverses in
  reverse order (`src/doc/commands.ts`), `transactionEntry()` choosing plain, compact,
  or aggregate entries with `peekUndo()`/`peekRedo()` for the Edit menu and tests
  (`src/doc/history.ts`), and multi-object Hide/Lock back to one transaction
  (`src/app/actions.ts`) so they are one undo step as they are in Illustrator.
- Slice 2c evidence: `electron . --smoke=stress` passes 9/9 command-path steps with the
  drag still one entry and 1,001 shapes in 16 buckets at render p95 1.00 ms over 60
  frames (scene build 3.5 ms); 74 unit tests pass (10 new aggregate-inverse tests);
  clean typecheck and build.
- UI conformance pass (branch `enhance/ui-conformance`), after the owner's direction that the
  shell was drifting from Illustrator: Electron's default application menu is removed so the
  window has one menu bar instead of two, Alt+letter opens menus by mnemonic with the letter
  underlined in the title, Escape cancels instead of deselecting (Deselect stays
  Ctrl+Shift+A), panel groups gained Illustrator's flyout menu (the Layers flyout runs the
  object commands), the tool palette's invented corner letter and the status bar's revision
  counter are gone, and panel tabs are sentence case. Sixteen divergences remain live, all of
  them features Vectr does not have yet rather than styling chosen differently.
- Phase 1 slice 3, layers, groups, and ordering (issue #20, branch `feat/layers-groups`,
  PR #37): Group, Ungroup, the four Arrange commands, and Layers-panel drags are plans
  composed from `insertNodes`/`moveNode`/`removeNodes` (`src/app/arrange.ts`,
  `src/app/layerDrag.ts`), so no document command was added and each gesture is one undo step
  through the #34 aggregate inverse. The Layers panel became interactive (drag reorder and
  drop-into-group with Illustrator's before/inside/after targets, Shift range selection,
  double-click/F2 rename, Delete, arrow-key navigation) and both the canvas and a layer row
  gained Illustrator's right-click object menu (`src/app/ContextMenu.tsx`,
  `contextMenus.ts`). Object and Type menus gained a real submenu (Object > Arrange). The
  deferred `locked` validation code now exists and is inherited from ancestors, so a locked
  layer refuses transform, style, move, delete, and drops into it; `isLocked` replaces the
  `invalid-parent` wart recorded in #18.
- Phase 1 slice 4, plain text (issue #16, branch `feat/plain-text`, PR #38): `TextNode` is a
  fourth node kind with content, a stored measured box, font family, size, alignment, and
  leading (`src/doc/types.ts`, `document.ts`), reached through two new commands (`setText`,
  `setTextStyle`) with exact inverses and validation, plus `estimateTextSize` as the pure
  fallback measurement. The renderer loads the bundled Inter face once
  (`Typeface.MakeTypefaceFromData`), caches one Skia font per family/size, measures lines from
  glyph advances, draws multiline text with alignment, and reports any unavailable family as a
  substitution instead of failing silently (`[vectr-font]` on the console,
  `RenderStats.substitutedFonts` in the canvas notice, a warning row in Properties, and a
  packaged smoke step). The Type tool (T) places and edits text in place through a real labelled
  textarea; double-clicking a text object edits it; the Type menu (align L/C/R, size up/down),
  the Properties font-size field, and clickable Color swatches that apply a fill to shapes and
  text all ship with it.
- Phase 1 slice 5, images (issue #17, branch `feat/images`, PR #39): an `ImageNode` holds only
  a content-addressed `assetId` and its box; the bytes live in a runtime asset registry
  (`src/state/assetRegistry.ts`) keyed by `sha256-<hex>`, and the document carries an `AssetRef`
  in its existing `assets` list. Import rules (PNG/JPEG, ≤ 20 MiB, ≤ 40 MP, ≤ 512 assets) run
  before anything is decoded or dispatched and report a reason through a new
  `documentStore.reportError`. `placeImage` inserts the node and registers the asset in one
  undoable step whose inverse removes both as a batch (and leaves a shared asset alone);
  `addAsset`/`removeAsset` cover the other direction and `removeAsset` refuses an asset an image
  still uses. The scene carries the asset id, the renderer decodes once per asset, draws with
  `drawImageRect`, and reports an asset it never received through `RenderStats.missingAssets`.
  `File > Place…` (Ctrl+Shift+P) opens the platform dialog through the preload bridge — the main
  process reads the file — and dropping image files on the canvas places them too.
- Slice 5 evidence: `electron . --smoke=stress` passes **25/25** steps, including `image
  imported` (8×8 pixels, 89 bytes, content key `sha256-ab57fee…`), `image undo removes node and
  asset`, `image redo restores both`, and `image drawn from its asset`, with 1,004 shapes at
  render p95 1.30 ms; 107 unit tests pass (10 new) with clean typecheck and build.
- Bug fix, owner-reported: **the Type tool did nothing.** A real mouse-down ran the browser's default
  focus change after the canvas handler, blurring the inline text editor the same click had just
  opened; its blur committed empty text and the empty-object rule discarded it. Fixed at the source
  (`preventDefault` on the canvas pointer-down for the Text tool) plus a one-shot stray-blur recovery
  in the editor. The gap that let this ship: the text tests covered commands and saving but never the
  interaction, and a first DOM-level test passed misleadingly because `dispatchEvent` does not run
  browser default actions. A packaged `[vectr-text]` report now drives the real canvas, blurs the
  editor the way a real click does, and proves typing works. Evidence: 126 unit tests and 58 packaged
  steps across five reports.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/layers-thumbnails`): Layers rows now
  show **live thumbnails** rendered by the real renderer from its recorded picture (no approximation,
  so a preview cannot disagree with the canvas). Deliberate limits, each asserted in the packaged run:
  top-level layers only, the first 12 rows, and a refusal when a bucket holds several roots rather
  than a preview that would show a layer's neighbours. Evidence: 51 packaged smoke steps across four
  reports, including `layer thumbnail renders a real preview` (144 bytes of PNG), `the thumbnail
  decodes as a 28×28 image`, and `a chunked bucket refuses a misleading thumbnail`.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/layers-panel-actions`): the Layers
  panel gained the foot Illustrator has — New Layer, Duplicate Selection, and Delete Selection —
  reachable from the panel foot, the Layers flyout, and the row context menu. `duplicateSubtree`
  deep-copies with fresh ids while sharing content-addressed image assets, and delete now uses one
  shared locked-aware policy everywhere. Thumbnails followed in their own branch (see the entry above). Evidence: 126 unit tests (5 new) and 48
  packaged smoke steps across four reports.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/unsaved-changes-dialog`): the
  unsaved-changes warning is now Vectr's own modal instead of a native operating-system message box
  (`src/app/shell/UnsavedChangesDialog.tsx` with the copy in `src/app/files/unsavedPrompt.ts`,
  `aria-modal`, focus on Save, Tab kept inside, Escape cancels, buttons disabled while saving), and
  the same dialog now guards **New** and **Open**, which previously discarded unsaved work without
  asking — a real data-loss bug. Cancelling a save keeps the prompt open; discarding on close still
  writes the recovery snapshot first. Evidence: 121 unit tests (2 new) and 45 packaged smoke steps
  across four reports, including two new steps proving the guard raises the prompt and keeps the work.
- Phase 1 slice 6, durable local documents (issue #19, branch `feat/durable-documents`, PR #40):
  the project format (`src/file/format.ts`, `serialize.ts`, `validate.ts`, `atomicWrite.ts`,
  `recovery.ts`) — a `<name>.vectr/` directory with a canonical, byte-stable `manifest.json`, a
  separate `metadata.json`, and content-addressed `assets/<key>.<ext>` files, with no base64 in
  the manifest. `serializeDocument`/`deserializeDocument` are pure and round-trip exactly;
  `verifyAssets` checks presence, byte length, and content hash on open; version, foreign-file,
  JSON, and document-validation failures are refused with a code and never a partial load; saves
  write assets first and rename the manifest into place, so an interrupted save leaves the
  previous project intact, and prune unreferenced assets. New, Open, Save, Save As, and Recover
  Unsaved Work ship with Illustrator's chords, a dirty marker, status-bar state, and a native
  close guard; recovery is one rolling snapshot (30 s while dirty and before unload, no merge,
  newest wins, cleared on save).
- Slice 6 evidence: the packaged `[vectr-file]` run passes **11/11** steps on the real
  filesystem — `save writes a project`, `saving clears the dirty state`, `an edit after save is
  dirty`, `reopen restores the layer tree`, `reopen restores geometry, text, and the image`,
  `a reopened document resaves byte-identically` (3208 bytes), `reopened document is clean`,
  `recovery snapshot is written`, `recovery restores the unsaved work`, `recovery clears after it
  is consumed`, and `memory recorded after save and reopen` (**453.5 MiB** whole app with one image
  asset); 119 unit tests pass (12 new) with clean typecheck and build.
- Repository structure cleanup, on the owner's request (PRs #43 and the `chore/src-app-structure`
  follow-up): the proposal page and the wordmark moved out of the root into `docs/`, generated logs
  were deleted, scratch (`.ecc/tmp/`, `.ecc/issues/`, `tools` build output) is ignored, the missing
  root `README.md` and a `docs/README.md` index were added, an `npm run smoke` script exposes the
  evidence run, and `src/app/` was regrouped by role into `shell/`, `canvas/`, `menus/`, `panels/`,
  `editing/`, `files/`, and `ui/` with the benchmark window moved to `src/bench/`. Nothing was
  renamed and no behavior changed: 99 import specifiers rewritten, identical bundle hash, 119/119
  tests, and 37/37 packaged smoke steps. The audit and the layout decision are in `docs/PLAN.md`
  and `docs/DECISIONS.md`.

## Next

- **Phase 1 is complete** (see the section at the top of this file). Phase 2 now has an ECC-derived,
  dependency-ordered planning set: issues #64-#71 under epic #5 and the proposed plan in
  `docs/PLAN.md`. They are not agent-ready: multi-artboard coordinates, clipboard scope, RGB paint
  scope/initial blend modes, and vector clipping representation need owner decisions before any
  implementation starts. The one carry-over decision is the renderer: `PERF-01` stays open for the
  10,000-loose-primitives case recorded in issue #25.

### Older next-step notes, kept for context

- **Renderer gate amended by measurement (issue #25).** A candidate comparison ran
  end to end with criteria frozen before measurement, five packaged runs per
  candidate, on the same fixtures and protocol:
  - CanvasKit recorded-picture: 1,000 live layers 5.7 ms (pass), 10,000-leaf nested
    groups 19.2 ms (pass), 10,000 loose primitives 89.8 ms (**fail**); peak working
    set 861 MiB with a 271 MiB GPU process.
  - `vello_cpu` 0.3.0 built for wasm32 with SIMD128 (VectorCraft's rasterizer):
    1,000 live layers 8.3 ms (pass), 10,000-leaf groups 39.3 ms (fail), 10,000 loose
    primitives 125.6 ms (**fail**); peak working set 727 MiB; leak-clean.
  - VectorCraft's own native bench on this machine: 37.2 ms for 20,000 simpler
    shapes at 2880×1800 with worker threads (their README claims ~27 ms).
  - Not measured, not claimed: resvg-wasm/tiny-skia and CanvasKit WebGPU.
  - Outcome: no measured candidate meets 33 ms on 10,000 loose always-visible
    primitives, so the gate is **amended, not met**; CanvasKit recorded-picture is
    accepted with published limits and `PERF-01` stays open with revisit triggers.
    Evidence: `.ecc/benchmarks/renderer-comparison/`.

### Superseded next-step notes (everything listed here shipped during Phase 1)

- **Owner action: review and merge the aggregate-inverse pull request** (issue #34):
  a transaction may now contain many commands and undo/redo as one entry, and
  multi-object Hide/Lock are one undo step again. Classified big: it changes the
  command/undo model. Merged already: #21, #22, #24, #26, #27, #29, #31, #32, #30
  (slice 2), #33 (UI shell alignment).
- The UI shell alignment is merged (issue #28, PR #33), so the menu bar, tool palette,
  panel dock, theme tokens, and Illustrator-default shortcut map are the shell Phase 2
  builds into. `UI-01` stays `building` until save/reopen and platform coverage exist
  (#19) and the eighteen live divergences shrink.
- After #34: Phase 1 continues in order: #20 (layers and groups: interactive tree,
  reorder, group/ungroup, rename — composed edits are now one undo step), #16 (plain
  text), #17 (images), #19 (durable local documents, which also retires the missing
  File menu).
- If #34 is declined, the fallback is the #28 behavior: one history entry per node for
  multi-object flag changes, which is correct but diverges from Illustrator.
- **UI direction recorded and enforced (PRs #29 and #31).** Vectr's interface is a
  modern Illustrator (`AGENTS.md`, Product identity; `docs/DECISIONS.md`, 2026-10-14;
  catalog `UI-01`). Interface work must state its Illustrator mapping in its issue and
  pull request, divergence needs a recorded reason, and Adobe or VectorCraft assets,
  screenshots, or branding are never used.
- Issue #28 owns the shell alignment (menu bar, left tool palette, right panel dock,
  theme tokens, Illustrator-default shortcuts) and must land before Phase 2 adds
  tools, so no tool is built twice. Issue #20 must build the Illustrator-style Layers
  panel, docked in the same layout, with per-row visibility and lock.
- After #18 merges, Phase 1 continues in order: #20 (layers and groups), #16 (plain
  text), #17 (images), #19 (durable local documents) — one branch and one pull
  request each, with the UI mapping recorded for the slices that have an interface.
- `PERF-01` revisit triggers: wasm threads with COOP/COEP isolation, Phase 4
  profiling with culling and retained regions on realistic documents, or an
  owner-approved revision of the 10,000-loose-primitive limit.

## Known issues

The shipped product's current limits. Each is either a capability Vectr does not have yet or a
verification gap; none is a silent failure.

**Not built yet**

- Rulers, guides, grids, snapping, Smart Guides, and multiple artboards (`CAN-01`, `CAN-02`;
  Phase 2).
- Direct selection, lasso, anchor-level editing, and pen/Bézier paths (`SEL-01`, `PATH-02`).
- Object transforms — move, scale, rotate, reflect, shear, and numeric X/Y/W/H editing — plus
  align and distribute (`SEL-02`, `SEL-03`). The clipboard is absent: Ctrl+C / Ctrl+X / Ctrl+V
  and Ctrl+D are unbound, so copy, cut, paste, and Illustrator's paste offset do not exist.
  Duplicate does exist — the Layers panel foot, its flyout, the canvas and row context menus, and
  the Control panel's Selection row — but with no Object-menu item and no chord, since
  Illustrator's Ctrl+D is Transform Again.
- Appearance beyond a fill and the Line tool's stroke weight: stroke alignment, caps, joins,
  dashes, opacity, blend modes, gradients, and named swatches (`PAINT-01`–`PAINT-03`,
  `APP-01`). Properties and Appearance therefore report geometry and stroke as read-only values
  rather than offering controls that would change nothing.
- Isolation mode, vector clipping masks, compound paths, and Pathfinder-style booleans
  (`DOC-02`, `APP-02`, `PATH-04`, `BOOL-01`).
- Area text, text on a path, threaded text, and character/paragraph styles (`TYPE-01`–`TYPE-03`).
- Compiled React/Tailwind output itself: `COMP-01` and `COMP-02` are deferred until the core
  parity gate, although the document model is already the compiler's intended input.

**Verification gaps**

- No external GUI automation harness. Interaction evidence comes from `npm run smoke`, which
  drives the real DOM with scripted pointer and key events; native dialogs, true OS-level input,
  and the window close guard are covered by their pure logic and by construction rather than by
  driving the window.
- Platform coverage is Windows only. macOS and Linux build and launch are unverified, which is
  why catalog rows stay `building` rather than `verified`.
- No knowledge graph exists (`graphify-out/graph.json` is absent), so graph-first source
  exploration is unavailable until one is generated.
- The deferred Tauri comparison still cannot build on this machine (no MSVC linker). It is
  non-blocking and its temporary harness sits outside the repository.

**Accepted limits, recorded so they are not mistaken for defects**

- `PERF-01` is amended, not met: the frozen 1,000-shape document renders at p95 1.0–1.3 ms, but
  10,000 loose always-visible primitives run 82–90 ms against the 33 ms gate. Revisit triggers
  are recorded in `docs/PARITY_CATALOG.md`.
- CanvasKit does not return its WASM and GPU allocations promptly, so a session that closes a
  large document sits at its high-water mark until the window restarts. The recorded budgets
  (600 MiB idle, 1,200 MiB stress) are asserted in the packaged `[vectr-memory]` report, and the
  decoded-image cache is bounded and returns to 0 after close.
- Recovery keeps one rolling snapshot with no merge, so a crash after a long unsaved session can
  lose state from before that session's last snapshot.
- One editor window and one document at a time; no tabs.
- Deliberate Illustrator divergences are listed in `docs/DECISIONS.md`, one list per slice that
  added one. The record deliberately does not assert a running total: the counts stated here and
  in the catalog drifted every time a slice closed or opened a difference, so they now point at
  the lists instead of restating a number.
- `.ecc/tmp/*` scratch files and `.ecc/issues/*.md` (issue bodies used for creation) are
  untracked working files.

## UI-01 modern Illustrator shell refinement (2026-10-16, issue #62)

**Merged** as PR [#63](https://github.com/lleoparden/vectr/pull/63) (merge commit `7d849ed`).
The slice gave the existing editor a clearer modern-Illustrator hierarchy — layered chrome,
restrained hover/active/focus states, a quiet tool rail, and visibly separated dock tabs — without
changing the fixed shell geometry or any command behavior, and put a visible **Place image** /
**Link** pair in the Control panel that delegates to the existing embed and linked image flows
instead of pretending images are a persistent drawing tool.

**Evidence at the branch head:** `npm run typecheck`, `npm run build`, `npm test` (145/145), and
`npm run smoke` including the packaged UI steps for both image controls, plus `git diff --check`.

**Recorded verification gap:** normal- and high-DPI Windows desktop visual inspection was **not**
performed — the available UI-automation environment exposed no native desktop window to inspect.
The merge rested on the packaged smoke evidence, and a visual pass at the minimum supported desktop
width (contrast, and the new control pair not clipping) is still outstanding. It is recorded on the
pull request as well, so it is not mistaken for a completed check.

## Phase 7.1: stacked fills, first version (2026-11-29)

- **A shape can carry a fill stack** (`Style.fills`, format v16): one to eight solid layers painted bottom-to-top with
  per-layer opacity and blend, replacing the single `fill` when present. Appearance lists the layers with colour
  controls, a Remove button per layer, and Add fill layer; one undo entry per change.
- **Rendering and cache:** each layer paints with its own opacity and blend, and the bucket signature carries the
  stack so edits repaint (the shadow/blur lesson applied).
- **Evidence:** 398 unit tests (stack round trip and inverse, empty stack and out-of-range opacity refused) and
  **174 packaged steps**, including a second fill layer through Object > Add Fill Layer.
- **Declared limits:** fills only (no stacked strokes yet), solid layers only (no per-layer gradients), no reorder
  or drag, and the stack replaces the base fill rather than composing with it.

## Phase 7.3: glow, the third appearance effect (2026-11-29)

- **Glow** lands in `Style.effects` (format v15): radius 0-100, colour, opacity 0-1, validated by the command and the
  document validator, editable in Appearance, and available as Object > Glow. It stacks with the shadow and blur in
  the same list; each toggle is one undo entry.
- **Rendering:** a glow is a blurred silhouette of the shape painted in the glow colour under the object, using
  Skia's blur filter; the paint is cached by radius/colour/opacity like the other effect paints.
- **Evidence:** 396 unit tests (glow stored with colour and opacity, out-of-range opacity/radius refused, combined
  effects validate) and **173 packaged steps**, including a toggled glow. A rendered proof confirms the halo is
  visible.
- **Declared limits:** vector shapes only; one glow per object, no spread/knockout controls, no glow on text/images,
  and effect paint caches remain unbudgeted.

## Phase 7.3: blur, the second appearance effect (2026-11-20)

- **Blur** joins the shadow in `Style.effects` (format v14): radius 0-100, validated by the command and the
  document validator, editable in Appearance, and available as Object > Blur. It stacks with a shadow in the same
  effect list; each toggle is one undo entry.
- **Rendering wraps the shape in a filtered layer:** fill and stroke are drawn inside a `saveLayer` whose image
  filter is Skia's blur, so the object blurs without blurring the shadow. Blur paints are cached by radius for the
  same lifetime reason as the shadow filters.
- **Evidence:** 395 unit tests (shadow + blur stored together, out-of-range radius refused, both effects validate)
  and **172 packaged steps**, including a toggled blur. A rendered proof confirms the edges are actually soft.
- **Declared limits:** blur applies to vector shapes only (like the shadow), is a single Gaussian radius per object,
  and the filter cache is not budget-evicted; glow is not built yet.

## Phase 7.1 started: the first appearance effect, a drop shadow (2026-11-17)

- **Effects are document data now** (`Style.effects`, format v13): a drop shadow carries x/y offset, blur, colour,
  and opacity; the command `setEffects` validates it (max eight, finite, 0-500 blur, 0-1 opacity) and inverts
  exactly. Effects are supported on vector shapes in this slice; text and images are refused rather than silently
  ignored.
- **Rendered with Skia's ImageFilter**: the shadow is drawn under the shape, with the shadow's opacity folded into
  its RGBA. Two renderer bugs surfaced on the way: the bucket signature did not include effects (so the cached
  picture never repainted - the same class of bug as the old gradient one), and deleting the filter after recording
  rendered nothing. Filters are now cached by parameter key so they outlive the recording.
- **Appearance panel**: an Effects section with a Drop shadow toggle plus X/Y/blur/opacity/colour controls, and
  Object > Drop Shadow in the menu. Every edit is one undo entry for the selection.
- **Evidence:** 394 unit tests (command round trip and inverse; refusals for text, groups, out-of-range blur and
  opacity) and **171 packaged steps**, including a toggled shadow that round-trips. A rendered proof confirmed the
  shadow is visible, not merely stored.
- **Declared limits:** one effect type (drop shadow) and one effect per toggle on vector shapes only; shadows do not
  expand selection/marquee bounds; filter paints are cached per parameter combination rather than evicted by budget.

## Phase 6 closed with 0.6.0 (2026-11-17)

- **Shipped in Phase 6:** point text (alignment keeps the insertion anchor; ink-height bounds), area text (authored
  frame, word wrapping, clipped overflow), text on a path (centred glyphs with tangent rotation), threaded text with
  **live reflow**, vertical type (upright stack), Create Outlines (own TrueType reader), and the Resolve Missing
  Fonts workflow. Format moved from v7 to **v12** across those slices, each field optional so older files open.
- **Declared exception:** **character/paragraph style presets are not built.** Per-range character styles need a
  rich-text run model (runs in the document, run-aware rendering and editing, run-scoped commands), which is a
  phase-sized slice of its own rather than a preset table. Text styling stays per object, and the catalog says so.
- **Also outside this phase:** tab stops (Illustrator's scripting API cannot set them in 27.3.1 - recorded in the
  oracle fixtures), vertical punctuation/tate-chu-yoko/bidi, and editing overlays that follow path text or vertical
  carets.
- **Evidence at close:** 392 unit tests, **170 packaged steps**, and a verify:artifact contract that now includes
  every Phase 6 command id and field, so 0.6.0's receipt proves the phase is actually in the installer.

## Phase 6.8: the missing-font substitute workflow (2026-11-17)

- **Detection is real now:** `src/doc/missingFonts.ts` walks the tree (groups included), compares text families
  with the faces the app ships case-insensitively, and returns unique families plus the affected text objects. The
  renderer's substitution warning and this dialog therefore agree about what is missing.
- **Type > Resolve Missing Fonts...** opens a dialog listing the families and substituting them with the bundled
  face in **one undo entry**. The menu item is only enabled when something is actually missing, and the dialog
  reports the families explicitly rather than rewriting typography silently.
- **Evidence:** 392 unit tests (unique/sorted/case-insensitive detection, nested groups, an all-Inter document, a
  caller-supplied available list) and **170 packaged steps**, including a Comic Sans MS object resolved through the
  dialog and undone.
- **Declared limits:** Inter is the only face, so substitution always lands on Inter with no per-family choice; the
  dialog lists families rather than per-object counts; and it does not open automatically when a file is loaded.

## Phase 6.4 upgrade: live thread reflow (2026-11-17)

- **Threads are a chain now.** Thread Text records a link on every frame (heads get `threadStory` + `threadNextId`,
  continuations get `threadHeadId` + their own next), so the whole chain reflows from one head. Format v12; the
  fields are optional so older files still open.
- **Editing a head edits the story and reflows every frame** in the same undo entry: the inline editor shows the
  story, `setTextThread` updates it, and the reflow recomputes each slice with the head's typography. Editing a
  continuation changes only its slice (declared), and Type > Reflow Thread recomputes on demand.
- **Evidence:** 389 unit tests (chain links and their inverse, last frame without a next, refusal of a continuation
  without a head and of a head carrying a head id) and **169 packaged steps**, including a 12-line story reflowing
  into 3 + 6 visible lines across two frames.
- **Declared limits:** no unlink UI; continuation edits are local until the next reflow; fonts/leading come from the
  head for capacity and wrapping; lines past the last frame remain hidden.

## Phase 6.9: Create Outlines, with our own TrueType reader (2026-10-25)

- **Type > Create Outlines (Ctrl+Shift+O)** replaces selected text with a compound path of its glyph outlines, using
  the text's fill and baked scene-space geometry (rotation and scale are applied to the outline itself). One batch,
  one undo entry.
- **Why a parser:** CanvasKit exposes glyph metrics, IDs, and bounds but no glyph outlines (Font/Typeface/Paragraph
  all checked). `src/geom/ttf.ts` reads the bundled Inter face directly: table directory, format 4/12 cmap,
  loca/glyf (simple and composite glyphs), hmtx advances, and ascender; quadratic runs become cubic handles via the
  2/3 control conversion.
- **Evidence:** 387 unit tests (font parses with a cmap/ascender/glyphs, glyph contours convert to finite anchors,
  Inter's S carries curve handles where its A is straight, advances scale with size and text) and **168 packaged
  steps**, including a 48 pt "Ab" that becomes a path with recorded anchor/subpath counts.
- **Declared limits:** outlines use the font's **default variation master** (no weight/width axes), ignore kerning,
  only handle horizontal text (vertical and path text are skipped), and are no longer editable as text.

## Phase 6.7: vertical type, first version (2026-10-23)

- **Vertical Type** (Type menu) toggles selected point text between horizontal and vertical, one undo entry for the
  selection. Characters stack downward one font size per row, each line becomes a new column, and the box becomes
  columns wide and longest-column tall - matching the recording of Illustrator's vertical box (24x341 for a short
  string at 24 pt, growing downward).
- **Area and path frames keep their authored box**; only auto-sized point text is re-measured.
- **Format v11:** `orientation` is optional, so v1-v10 open unchanged.
- **Evidence:** 384 unit tests (column box maths, the toggle command and its inverse, area frames keeping their box)
  and **167 packaged steps**, including a point text that turns vertical and grows taller than it is wide.
- **Declared limits:** Latin glyphs are stacked **upright**, not rotated 90 degrees as Illustrator does for some
  scripts; there is no vertical punctuation, tate-chu-yoko, or per-column alignment, and the editing overlay stays
  a rectangle rather than a vertical caret.

## Phase 6.4: threaded text, first version (2026-10-23)

- **Thread Text** (Type menu) links selected area frames and distributes the story's lines across them once: the
  head keeps the whole `threadStory` plus `threadNextId`, and each frame stores the slice it displays. Capacities use
  Illustrator's frame rule (height / leading, rounded up); lines past the last frame stay in the story but are not
  displayed. One command, one undo entry, exact inverse.
- **Pure distribution:** `src/doc/textThread.ts` (capacity and line slicing) is tested without a canvas; the action
  supplies the measured wrapping via the renderer, so the same wrap rule as area text applies.
- **Format v10:** `threadStory`/`threadNextId` are optional, so v1-v9 open unchanged.
- **Evidence:** 381 unit tests (capacity rounding, distribution dropping display overflow, link command and inverse,
  refusals for non-area/self links) and **166 packaged steps**, including a long story that fills a 3-line frame and
  overflows into the second.
- **Declared limits:** threading is **one-shot** - editing a frame afterwards does not reflow the others, only the
  first-to-second link is recorded (extra selected frames are display targets), there is no overflow marker or unlink
  UI, and the story is not edited through the overlay as a whole yet.

## Phase 6.3: text on a path (2026-10-23)

- **Clicking a filled path with the Type tool starts text on it.** The text is centred along the path, each glyph is
  placed at its arc distance and rotated by the tangent, and the text node's box is the path's bounds. The path
  geometry is **copied into the text node** (`textPath`, format v9) so the text object travels with its shape; a
  later edit to the original path is not linked yet, which is declared rather than implied.
- **Layout is pure:** `src/doc/textOnPath.ts` walks a flattened polyline (measure per character, centred start,
  wrap-around only when the path is closed) and returns glyph placements; the renderer draws each glyph rotated.
  Unit tests cover a straight path (90/100/110 on a 200 path), a vertical tangent, and a closed square's corners.
- **The box is fixed**, like area text: content and style edits keep the path bounds; validation rejects a text path
  with fewer than two anchors or a non-finite one.
- **Also fixed while here:** the validator crashed on a missing `transform` instead of returning a failure; it now
  returns `false`, so a malformed file is refused cleanly.
- **Evidence:** 377 unit tests and **165 packaged steps**, including a Type-tool click on a filled path that creates
  a 160-wide path-text object.
- **Declared limits:** centred only (no start offset, side, or alignment controls), the path is copied not linked, and
  the editing overlay is the path's rectangular bounds rather than glyph positions.

## Phase 6.2: area text (2026-10-23)

- **Area text is a real text type now.** `TextNode.textType: 'area'` (optional, format v8) is an authored frame:
  content wraps inside its width at word boundaries (long words break by character) and lines past the frame
  height are clipped instead of growing the box, which is Illustrator's behaviour. Content and style edits keep
  the authored box; only the drag that creates it says how big it is.
- **The Type tool does both gestures**: a click places point text, a drag draws an area frame (marquee preview
  while dragging) and opens the editor inside it. The frame is fixed at creation, like Illustrator's.
- **Wrapping is pure and tested:** `src/doc/textWrap.ts` takes a measure callback, so the rule is testable without
  a canvas; the renderer supplies the real font metrics and clips drawing to the frame.
- **Evidence:** 373 unit tests (wrap at spaces, long-word breaks, paragraph breaks, area frame preservation through
  `setText` and `setTextStyle`, the Illustrator area fixture's 14-line capacity with the partially clipped line) and
  **164 packaged steps**, including a drag with the Type tool creating a 150x120 frame.
- **Declared limits:** no inset, no column/row counts, no threading between frames, and no overflow indicator; the
  frame cannot be resized by its handles yet (that is a live-shape style resize, not content). Format v8 is optional
  so v1-v7 files open unchanged.

## Phase 6.1, second piece: the text box is the ink box (2026-10-23)

- **Point-text bounds now follow Illustrator's model**: ascent + descent for the first line and the leading for
  each extra line, instead of `lines x lineHeight`. The renderer measures the font and returns that height; the
  pre-render estimate uses one font size for the first line so a new text object already looks right.
- **Checks:** the estimate test now pins 10 + 12 = 22 for two 10 pt lines with a 12 pt leading (single line 10),
  and the packaged run is unchanged at **163 steps** (369 unit tests).
- **Still open, explicitly:** the insertion anchor remains the box's top-left rather than Illustrator's baseline.
  Converting it would change the meaning of `transform.y`, hit testing, the Transform panel, and the text tool's
  placement, so it is a deliberate follow-up rather than a half-done change.

## Phase 6.1, first piece: alignment keeps the insertion anchor (2026-10-23)

- **Alignment now moves the point-text box around a fixed anchor**, which is what Illustrator does: a
  probe (`point-text-align.json`) shows left/centre/right bounds all sharing x=200 at 24 pt and only the box
  moving (200..375, 112.5..287.5, 25..200). `setTextStyle` derives the anchor from the *old* alignment and places
  the new box so it stays put; the inverse carries an explicit `x`, so undo restores the exact position, not just
  the alignment.
- **The fixture is part of the test set:** `tests/textAlign.test.ts` covers left → centre → right → left and the
  inverse; the packaged run adds one step asserting the anchor is unchanged after centre alignment (**163 steps**).
- **Not claimed yet:** the insertion anchor is still the box's top-left, not Illustrator's baseline; the box
  height still uses `lines x lineHeight` rather than ascent+descent+(n-1)·leading. Those are the remaining 6.1
  items, recorded rather than implied.

## Eight Illustrator probes recorded (2026-10-23)

- **Oracle coverage:** point text, area text, text on a path, threading, styles, tabs, vertical type,
  missing fonts, and text-to-outline now have committed fixtures recorded on **Illustrator 27.3.1**;
  `tests/illustratorFixtures.test.ts` reads them (now **367 tests**) and the suite still needs no Illustrator.
- **Behaviour pinned:** leading 1.2 x size; area frame stays 200x200 with 14 visible lines; threading links via
  `nextFrame` and per-frame `contents` returns only that frame's visible text; `createOutline()` turns two glyphs
  into 4 paths in 1 group; `TextOrientation.VERTICAL` is settable and turns a 130x26 box into 24x341.
- **Absences recorded, not invented:** `firstBaselineOffset`, `overflows`, and `textPath.startOffset/side/orientation`
  are not exposed in this scripting version; setting an absent font throws `No such element`; tab stops cannot be
  added or assigned (the collection has no `add`, assignment rejects the enum), so tabs stay documentation + observation.
- **Runner hardened:** a COM exception becomes a failed probe with kill-and-retry rather than aborting the run; the
  first styles probe hung 180 s applying a style to a range and was narrowed and re-recorded.

## The Illustrator oracle has a runner and its first fixture (2026-10-23)

- **`scripts/illustrator/run-probe.ps1`** drives the installed Illustrator through its own COM
  automation, records `app.name`/`app.version` with every result, and enforces a 180 s timeout with one
  kill-and-retry. It reads only the probe script and writes one JSON fixture; it never reads Adobe binaries.
- **First probe, point text (6.1):** 12/18/24 pt recorded on **Illustrator 27.3.1** in Myriad Pro. Leading is
  exactly **1.2 x size**, width grows with size, position is the anchor. The fixture is committed at
  `tests/fixtures/illustrator/point-text.json` and `tests/illustratorFixtures.test.ts` reads it, so the unit
  suite needs no Illustrator. Points are kept as points and converted at 4/3 px in the test, never implicitly.
- **Two engine facts recorded:** ExtendScript has no JSON object (probes return delimited strings), and
  PowerShell 5.1's `Set-Content -Encoding utf8` writes a BOM that breaks JSON.parse - the runner now writes
  BOM-less UTF-8.
- **Still open:** the Adobe EULA automation/competitive-use read, and the remaining eight probes in the
  Phase 6 checklist (area text, text on a path, threading, styles, tabs/justify, vertical type, missing fonts,
  text-to-outline).

## Phase 6 evidence checklist (2026-10-23)

- **`docs/PHASE6_REA_CHECKLIST.md`** sorts every Phase 6 capability into artifact evidence, oracle needed, or
  documented-only before any probe exists. Nine items need behaviour (point/area text metrics, text on a path,
  threading, style precedence, tabs/justify, vertical progression, missing-font substitution, text-to-outline),
  one is editing interaction (documented + observed, explicitly no fixture), and one is the artifact contract.
- **Probe discipline is stated up front:** pin Illustrator's version in every fixture, convert points to CSS pixels
  explicitly, one probe per question, timeouts with kill-and-retry, committed JSON fixtures that the unit suite
  reads without Illustrator, and stated tolerances (0.5 pt bounds, 0.1 pt anchors, 1% of font size for text).
- **Legal flag kept visible:** the oracle is black-box observation; the Adobe EULA's automation/competitive-use terms
  still need a read before the oracle becomes a permanent fixture source.

## The artifact check became a script (2026-10-23)

- **`npm run verify:artifact`** reads the ASAR with no new dependency, asserts the ASAR's version equals
  `package.json` (failing loudly on stale staging), hashes the whole ASAR and the renderer bundle, and checks a
  per-phase contract of command/tool ids plus symbols that must be **absent before** a fix version. Receipts go to
  `docs/evidence/artifact-<version>.json`.
- **First receipts:** `artifact-0.5.1.json` passes on a freshly staged build (33 checks). The installed 0.5.0 fails
  the version check and correctly reports `hitTestAll` as absent-before-0.5.1 - the two cases the script exists for.
- **Scope stated:** the ASAR hash pins the app payload, not the NSIS container; and the default path prefers the
  fresh staging over an installed copy, which may deliberately lag.

## First REA pass: artifact verification, and the Illustrator boundary (2026-10-23)

- **REA cannot observe Illustrator on this host.** Its native UI and native-code providers are macOS-only
  (`Native macOS utilities require macOS`, checked 6.4.0 and 6.5.0), and no Ghidra/IDA/Hopper is installed for
  static work. Illustrator is therefore a **behaviour oracle through its own scripting and observation**, not an
  REA target; Adobe binaries are not decompiled. The full record is in `docs/REA.md`.
- **REA did catch a real verification gap.** A first artifact scan found none of the Phase 5 symbols because
  `release/win-unpacked` was stale at **0.4.0**. Reading the installed app instead showed **0.5.0**, with every
  Phase 5 command id present but **without `hitTestAll`** - i.e. without the 0.5.1 Shape Builder fix, exactly as
  the version implies.
- **The reusable pass is recorded:** read the version from the asar, extract the renderer bundle, hash it, assert
  the phase's required ids, then use the packaged smoke for behaviour. Artifact identity now has a receipt instead
  of an assumption.

## Phase 5 tool fixes and UI pass (owner report, 2026-10-23)

- **Shape Builder now sees overlaps.** The tool asked the host for the *topmost* hit at each sample, so a drag
  that crossed two shapes from one side collected only one and then replaced it with an identical path - which
  reads as nothing happening. The host gained «hitTestAll», and the tool collects **every** fill-bearing shape
  under each sample. A click on an overlap now merges just the clicked face and leaves the untouched faces as
  their own paths (three paths from two rectangles), because the region test also accepts a point *inside* the
  face rather than only near its vertices.
- **Live Paint paints with the current fill.** It used the creation default, which on a fresh document is the same
  rose as the shapes themselves, so painting looked dead. The bucket now takes a single selected object's fill
  (falling back to the creation default), and on a lone shape it **recolours that shape** instead of stacking an
  identical path on top.
- **The Phase 5 icons were clipped.** Pen, Shape Builder, Live Paint, and Width were drawn on a 24-unit grid while
  the icon component's viewBox is 16, so strokes ran off the edge and Width read as a bare vertical line. All four
  are redrawn inside 16 units with simpler forms, and the palette now follows Illustrator's order with Hand at the
  foot. The active slot's shadow lost its leftover purple for the rose accent.
- **Status bar and options bar caught up:** Pen, Shape Builder, Live Paint, and Width print their names instead of
  camelCase ids, and each has an options-bar hint describing its gesture and its limits.
- **Evidence**: 356 unit tests (including a click collecting both shapes under one point) and **162 packaged
  steps**; new packaged steps click an overlap and assert three faces, and repaint a lone rose rectangle with a
  contrasting bucket fill.

## The Width tool, and Phase 5 closed (issue #141)

- **Shift+W is the Width tool.** Press on a stroked path, drag away from the nearest anchor to widen it, toward it
  to narrow; the multiplier clamps to 0.05-4, the host opens a transaction on press, and the whole drag is **one undo
  entry**. The tool edits the **nearest anchor** rather than a free point on the curve - that is the declared limit.
- **Seventeen tools** now sit in the palette, the Width tool included, with its own icon, cursor, shortcut, and
  options entry. The palette, shortcut, and state-machine tests all moved with it.
- **Evidence**: 355 unit tests (the drag widens the nearest anchor to the cap, cancel aborts, the palette and
  shortcut expectations) and **160 packaged steps**; the new step clicks the Width slot, drags away from an anchor on
  a stroked path in the packaged app, asserts the profile widened while the other anchors stayed at 1, and undoes.
- With width profiles and their tool in place, **Phase 5 is complete in scope** and closes with **0.5.0**; the
  declared limits (per-anchor profiles, flattened profile curves, no profiled alignment/dashes) remain in the
  catalog.


## Width profiles, first version (issue #141)

- **A stroke can vary along its path.** `Stroke.widthProfile` is one multiplier per path anchor; the renderer builds
  an outline from the flattened anchors and the interpolated widths and fills it with the stroke colour, so a taper
  is geometry rather than a brush. Closed paths become an even-odd outer/inner ring.
- **Object ▸ Path ▸ Width Profile** offers **Uniform, Taper Start, Taper End, and Bulge**; each is one
  `setWidthProfile` command with an exact inverse, and the menu greys out unless a single stroked path is selected.
- **Hit testing follows the band**: the hit test interpolates the width along each segment, so a tapered stroke is
  thin to click where it is thin. Unit tests pin both ends.
- **Format v7**: the field is optional, so v1-v6 files open unchanged and an older build refuses v7 rather than
  drawing a uniform stroke.
- **Evidence**: 353 unit tests (trapezoid area 1500 for a 1→2 taper, command values/inverse/refusal, thin and wide
  hit bands) and **159 packaged steps**; the new step applies Bulge to a three-anchor path in the packaged app,
  asserts one multiplier per anchor with the middle at 1, and undoes.
- **Declared limits:** **there is no Width tool** yet - profiles come from presets, not from dragging widths on the
  canvas; curves are flattened for the outline, and stroke alignment (inside/outside) and dashes are not applied
  to a profiled stroke. Those are the remaining #141 items.

## Live shape reshaping (issue #142, final verb)

- **A single parametric shape reshapes instead of scaling.** Dragging a selection handle on one rectangle,
  ellipse, polygon, star, arc, or line now changes its **width and height** (and position) through a new
  «resizeNode» command: the transform's scale stays 1, so stroke weight, dashes, and corner radius are not
  stretched, and the shape is still a live rectangle rather than a scaled one.
- **Rotated or pre-scaled nodes keep the old transform scale.** The frame maths for rotation lives in the scale
  path, and mixing the two would have made a rotated shape jump; that boundary is deliberate and recorded.
- **One undo entry per drag**, because the gesture already runs in a transaction; the command's inverse restores
  width, height, and position exactly.
- **Evidence**: 350 unit tests (the command's values and inverse, refusal of groups and non-positive sizes, the
  tool picking reshape for a live rectangle and falling back to scale for a rotated one) and **158 packaged steps**
  with the existing scale and rotation evidence still green.

**Declared limits:** reshape applies to unrotated, unscaled parametric shapes; corner-radius live widgets remain the
Properties/options field rather than a canvas handle; a compound path's own stroke still outlines only its first
contour. With that, **Phase 5.6 is complete in scope** and #142 closes.



## The stress report is gone (owner request, 2026-10-21)

- **The 1,000-shape stress report no longer runs at the end of the packaged suite.** «runEditorStress» and its call
  in the smoke harness were removed, so the run now logs **six reports (158 steps)** instead of seven: smoke, file,
  text, UI, path, and memory.
- **Memory coverage is unchanged:** the memory report still builds a 1,000-shape document with images, saves,
  reopens and closes it, and checks the 1,200 MiB budget - what was removed is the separate zoom/interaction stress
  pass that ran after it.
- The harness comment now says the stress case was removed on request rather than leaving a dangling flag meaning
  nothing.



## The Offset Path dialog (issue #142)

- **Offset Path now asks for its distance**, the way Illustrator does: a small modal with a number field, an
  Offset button, and Cancel/Escape. The command already took the distance, so the dialog is the only new surface;
  the smoke step drives it end to end - set 20, click Offset, and the copy comes out 140 wide from a 100 square.
- **The dialog's field keeps a draft** so a half-typed number is not clamped mid-keystroke, and Apply runs the
  existing one-undo copy. `applyOffsetPath` is the seam between the dialog and the command.
- **Evidence**: 346 unit tests unchanged and **166 packaged steps**; the offset step now asserts the dialog opens,
  sets a distance through the field, applies, and checks both the copy's size and that the original survived.

With that, **#142 is down to live shape reshaping** (and outlining a compound's own stroke, which the ring code
still reads one contour for).



## Offset Path (issue #142)

- **Object ▸ Path ▸ Offset Path** copies each selected shape's outline at a **fixed 10-unit** distance, leaving the
  original in place and selecting the copies. It goes through the batch command path, so the copies are one undo
  entry.
- **Direction is normalised:** a positive distance grows a closed contour whatever its winding. The first attempt
  offset inward for a clockwise square, which the area test caught (6400 instead of 14400); «offsetRing» now reads
  the contour's signed area and flips the sign itself.
- **Evidence**: 346 unit tests (a line offsets perpendicular by 10; a 100-square offsets to 14400 outward and 6400
  inward) and **166 packaged steps**; the new step offsets a 100×100 rectangle in the packaged app, asserts the copy
  is 120 wide and the original survives, then undoes.
- **Declared limit:** the distance is fixed rather than prompted - Illustrator opens an Offset Path dialog. A
  numeric dialog is the next step here, and the command already takes the distance as a parameter, so only the
  prompt is missing.

Still open on #142: the Offset Path dialog, live shape reshaping, and outlining a compound's own stroke.



## Outline Stroke for closed shapes, as compound rings (issue #142)

- The stroke of a closed shape is a **ring**, so outlining it produces a **compound path**: an outer
  contour and an inner one, drawn with the even-odd rule. «geom/offset.strokeRing» builds both by offsetting the
  closed contour to each side, and it swaps them if the contour's winding made the signs come out backwards -
  the area test caught exactly that.
- **Hit testing follows the hole:** clicking the interior of a 10-wide outlined rectangle misses, clicking the
  band hits. The packaged run proves both, in the app.
- **Evidence**: 344 unit tests (a 100×100 square with a 10-unit stroke gives a ring of area 4000, outer larger
  than inner, degenerate contours refused) and **165 packaged steps**; the two new steps outline a closed
  rectangle in the packaged app, assert the compound ring, and check the hole is not clickable while the band is.

**Still open on #142:** offset path, live shape reshaping, and Outline Stroke on a compound's stroke (the ring
code reads one contour, which a compound would need to extend).



## Compound-aware booleans (issue #142 depth)

- **Compound paths are real operands now.** The curved boolean builder adds every contour of a compound path, and
  it carries the node's fill rule into Skia (an even-odd path for holes). The result is grouped again: contours that
  sit inside a larger one become its holes, so a boolean on a ring comes back as a ring, not as two filled paths.
- **Nesting probes centroids, not first vertices.** A hole's first vertex lies on its own boundary, and a ray cast
  from a boundary point is ambiguous; the centroid is unambiguously inside. That change is why the packaged
  intersect stopped producing a single contour.
- **Evidence**: 342 unit tests (a compound path survives an intersect with its hole, areas within 1% and 2%; the
  nesting helper puts a hole in its container and keeps disjoint contours apart) and **163 packaged steps**; the
  new step intersects a compound made in the app with a cover rectangle and asserts the result is still a compound,
  then releases it back to two paths.

Remaining on #142: **offset path**, **live shape reshaping**, and Outline Stroke for closed shapes (which now has
the compound output it needs but still refuses them).



## Compound paths, and format v6 (issue #142)

- **A path can hold several closed contours.** «PathNode.subpaths» is an optional list; the renderer builds every
  contour into one Skia path, so with the even-odd rule the inner contours are holes. Hit testing counts parity for
  evenodd and any covering contour for nonzero, so a click inside a hole misses and a click on the ring hits.
- **Make / Release Compound Path** on Illustrator's chords (Ctrl+8, Ctrl+Alt+8): Make turns the selected leaves
  into one path (their outlines become contours, so a curve's flattening applies), Release gives each contour its
  own path. Both are one undoable batch, and the menu items grey out when the selection cannot use them.
- **Format v6**: «subpaths» is optional, so v1-v5 files open unchanged; the version list is now 1-6 in both the
  document validator and the serializer.
- **Evidence**: 340 unit tests (a compound validates, format is 6, a click in the hole misses while the ring hits,
  an invalid contour is refused, contours survive a clone) and **162 packaged steps**; the new steps make a
  compound from two nested rectangles in the packaged app, assert one path with two contours, check the hole is not
  clickable, release back to two paths, and undo.

**Declared limits:** compound contours are flattened when made from non-path shapes (their outlines are polygons),
and booleans, Live Paint, and Outline Stroke still look only at the first contour; making those contour-aware is the
next depth item. Offset path and live shape reshaping remain open on #142.



## Outline Stroke (issue #142, second verb)

- **Object ▸ Path ▸ Outline Stroke** turns an open shape's stroke into a filled path: the polyline is offset to
  both sides with mitered corners and flat caps, the outline is closed, and the shape is replaced in one undoable
  batch. The outline keeps the stroke's colour as its fill.
- **Availability does not lie:** the action is enabled only when the selection contains an open shape with a
  positive stroke width, so the menu greys out where it would do nothing.
- **Declared limits:** **open paths only.** A closed path's stroke is a ring, which needs a hole; compound paths
  are not built yet, so outlining a closed shape is refused rather than filling the wrong region. Round and square
  caps are not modelled (flat caps), and curves are flattened by the caller before offsetting.
- **Evidence**: 336 unit tests (a straight line becomes a 1000-area rectangle, an L-shaped stroke covers both legs,
  duplicate points collapse, zero width returns nothing) and **159 packaged steps**; the new step inserts an open
  stroked path, outlines it in the packaged app, asserts the filled outline exists with the stroke's colour and the
  original is gone, and undoes.

Still open on #142: compound paths, offset path, live shape reshaping.



## Live Paint Bucket (issue #140, finished in scope)

- **The fifteenth tool** on Illustrator's **K**: clicking inside an arrangement fills exactly the region under
  the pointer with the current creation fill, as its own editable path on top, while the shapes underneath stay
  untouched. The regions come from the Divide engine, so the bucket paints the same faces the panel's Divide
  produces.
- **Declared limits:** only the bucket ships - painting **edges** and a live-paint *group* are not built, and each
  painted region becomes a separate path rather than a member of one live-paint group. Faces are polygonal because
  Divide is. These are recorded in the catalog rather than implied away.
- **Evidence**: 333 unit tests (the tool hands the scene point to the host; the touch/region helpers) and
  **158 packaged steps**; the new step draws two overlapping rectangles, presses **K**, clicks the overlap, and
  asserts exactly one painted path exists while both originals survive - then undoes.

With that, every capability named in Phase 5.4 exists in some form: the four boolean modes (curve-preserving),
Divide, the Pathfinder panel, region-based Shape Builder, and the Live Paint bucket. What remains is depth, not
existence, and it is listed in the catalog.



## Region-based Shape Builder (issue #140, sixth part)

- **The drag now selects regions, not whole shapes.** The crossed objects are divided into their faces by the same
  engine as **Divide**, the faces the drag path comes within six screen pixels of are collected, and:
  - without Alt they are **united into one path**, with every untouched face left as its own path;
  - with Alt the touched faces are **removed**, and the rest survives.
- The tool records the drag path (scene points, de-duplicated) and converts the tolerance from screen pixels
  through the zoom, so the gesture means the same thing at any magnification.
- **Evidence**: 332 unit tests (a face is touched within tolerance and not outside it; centroid; single-shape
  regions are allowed and cancel leaves nothing) and **157 packaged steps**; the packaged Shape Builder step now
  runs through the region pipeline - divide, touch, union - and still replaces two rectangles with one path.
- **Honest gap:** the "untouched faces survive as separate paths" branch has unit coverage for the touch test but
  **no packaged step**; the attempt to drive it in the app landed outside the shapes because the panel had changed
  the canvas layout, and rather than keep a flaky step the packaged evidence was kept to the branch that is
  reliable. Recorded here and in the catalog.

Still open on #140: Live Paint. Region segmentation is drag-path based (a swept area), not Illustrator's exact
per-region click model, and its faces are polygonal because they come from Divide.



## Simplify (issue #142 area, first path cleanup verb)

- **Object ▸ Path ▸ Simplify** replaces a path's anchors with a Ramer-Douglas-Peucker simplification of its
  flattened outline, at a one-unit tolerance. Corners that carry real shape survive; sampled points that lie on a
  line between their neighbours do not. One command, one undo entry, and the previous anchors come back exactly.
- **Honest note:** simplify runs on the *open* polyline, because RDP has no closing segment. A coarsely drawn
  polygon (a 12-gon) keeps all its corners - correctly, they are not redundant - while a densely sampled curve
  loses its sampled points, which is the case the verb exists for.
- **Evidence**: 331 unit tests (collinear points collapse, a real corner survives, the command reduces a 72-point
  circle and its inverse restores the count) and **157 packaged steps**; the new step inserts a 60-point circle,
  simplifies it in the packaged app, asserts the anchor count fell, and undoes.

Still open from Phase 5: Live Paint and Shape Builder region segmentation (#140), width profiles (#141), and
compound paths, offset, outline stroke, live shapes (#142).



## Curve-preserving booleans (issue #140, fifth part)

- **Unite, Intersect, Subtract, and Exclude keep their curves.** The renderer now builds each selected shape as a
  scene-space Skia path with real cubics (paths from their anchors and handles, ellipses as four cubics, rounded
  rectangles as arcs, polygons and stars as lines), combines them with path ops, and reads the result back through
  «toCmds» as anchors with handles. «booleanShapesCurved» is the same seam Pathfinder already used, so the action
  did not grow a second code path.
- **Divide stays flattened on purpose**: it needs a finite set of polygons to trim, and its faces are a
  topological split rather than an outline. That is stated in its own note.
- **Evidence**: 328 unit tests — two circles of radius 50 overlapping by half intersect to 3070.9 against an
  analytic 3070.9 (within 1%), the union matches the analytic 12637, and the result contains nonzero handles,
  proving the curves survived — and **156 packaged steps**; the new step unites two ellipses in the packaged app
  and asserts the result path carries smooth handles.

Still open on #140: Live Paint and Shape Builder region segmentation.



## Divide (issue #140, fourth part)

- **Divide** splits the selected shapes into non-overlapping faces: each new shape is intersected with every
  face already produced, the covered part of that face is trimmed away, and what remains of the new shape is
  added. Slivers below a hundredth of a square unit are dropped so an axis-aligned curve does not become a layer.
- Reachable from **Object ▸ Pathfinder** and as a fifth button in the **Pathfinder panel**.
- **Evidence**: 327 unit tests — two half-overlapping squares divide into faces of 2500, 7500, and 7500, whose sum
  is the union's 17500 exactly — and **155 packaged steps**; the new step selects the two rectangles in the
  packaged app, clicks Divide, gets three paths, and undoes back to two. The first divide run returned
  2500/7500/10000, which is how the overwrite bug in the face list was caught.
- **Declaration:** results are flattened like the other modes (rounded corners at eight steps, ellipses at 64
  points, curves at 0.25 units), and Divide is pairwise over the selection rather than a Live Paint model.

Still open on #140: Live Paint, Shape Builder region segmentation, and curve-preserving results.



## Shape Builder (issue #140, third part)

- **A fourteenth tool** on Illustrator's **Shift+M**: drag across objects and they are combined with the tool
  itself (Alt subtracts the crossed objects from the rest). The drag samples the hit test every four screen
  pixels, so a thin shape cannot slip between samples, and the marquee shows what the gesture is covering.
- **Same boolean core as Pathfinder**: the gathered ids go through «pathfinderOn», so the result is one path per
  subject, one undo entry, and the same declared flattening limits.
- **Declared limit:** this is a drag-based Shape Builder, not Illustrator's region segmentation - it merges what
  you drag across rather than detecting separately clickable regions. Recorded in the catalog.
- **Evidence**: 326 unit tests (a drag across two objects unites, Alt subtracts, one object does nothing, a
  repeated shape is collected once, cancel clears) and **154 packaged steps**; the new step selects the tool
  from the palette, drags across two rectangles, and asserts one path replaced both.

Still open on #140: Divide/Live Paint, region segmentation, and curve-preserving results.



## The Pathfinder panel (issue #140, second part)

- **A real panel**, docked with Align and Transform and reachable from the Window menu: Unite, Intersect,
  Subtract, and Exclude as buttons with their rules as tooltips. The buttons are disabled below two selected
  objects, because the commands refuse that case too.
- **Evidence**: 322 unit tests unchanged, and **153 packaged steps**; the pathfinder step now opens the panel,
  asserts its Unite button is enabled, clicks it, and then checks the single 150×150 path and the undo back to
  two rectangles. The first run of that step failed with "panel missing", which is how the missing «case
  'pathfinder'» in the dock switch was caught - the panel registered but the body did not render.

Still open on #140: Shape Builder, Divide, and curve-preserving boolean results.



## Pathfinder: unite, intersect, subtract, exclude (issue #140, first part)

- **Skia's own path ops do the clipping** («src/render/boolean.ts»), so a union cannot disagree with what the
  renderer draws. Inputs are the selected shapes' outlines flattened to polygons at the document tolerance
  (rectangles keep their rounded corners sampled at eight steps, ellipses at 64 points, curve paths at 0.25
  units); the result is read back with «toCmds» as scene-space polygons. **Results are polygonal**, and that
  limitation is stated rather than hidden — curves are sampled, not preserved.
- **Exclude is built from two differences and a union** because CanvasKit's XOR returned the full areas in a
  probe; the area tests caught it (20000 instead of 15000) before it shipped.
- **One command path**: the action computes polygons in the renderer, then dispatches one «batch» of
  insertNodes plus removeNodes, so a Pathfinder result is one undo entry and the originals come back exactly.
- **Object ▸ Pathfinder** exposes Unite, Intersect, Subtract, and Exclude.
- **Evidence**: 322 unit tests — a Node CanvasKit test asserts the area of every mode on two squares overlapping
  by half (17500 / 2500 / 7500 / 15000), disjoint subpaths, single-input passthrough, plus the polygon primitives
  (shoelace area, winding, curved-path area within 1%) — and **152 packaged steps**; the new step unites two
  rectangles into one 150×150 path and undoes back to both originals.

Still open on #140: the **Pathfinder panel** (the menu is the only UI entry), Shape Builder, and preserving
curves instead of flattening them.



## Multi-anchor selection and Average close Phase 5.3 (issue #139, 2026-10-20)

- **Shift-click picks more than one anchor.** «workspaceStore.anchorSelection» holds the set, the overlay fills
  every picked anchor, and clearing happens whenever the tool, node, or selection stops being one path.
- **Arrow nudging moves the whole picked set**, one «setPathAnchors» command per press.
- **Average** («averagePathAnchors») moves the picked anchors to their mean point in one undoable command,
  refuses fewer than two, and leaves the rest of the curve alone. It is reachable from **Object ▸ Path**.
- **Add / Delete / Convert now act on the set**: delete removes every picked anchor the path can lose, convert
  changes all of them, in one undo entry each.
- **Evidence**: 315 unit tests (multi-anchor nudge, the average command's mean and inverse, refusal of a single
  anchor) and 150 packaged steps.

Phase 5.3 is complete: paths can be drawn, reshaped, joined, and their anchors selected, nudged, added,
deleted, converted, and averaged.



## Join, and the Object Path menu (issue #139, third part)

- **Join Paths** («joinPaths»): two selected top-level open paths merge at their nearest endpoints, the second
  path's anchors converted into the first's local box (rotation and scale included), the joining endpoints
  becoming one anchor. One undo entry restores both paths and the first path's anchors exactly.
- **Object ▸ Path** now exposes Add Anchor Point, Delete Anchor Point, Convert to Smooth, Convert to Corner, and
  Join Paths (Ctrl+J), all acting on the anchor the white arrow picked. This closes the "dead verbs" gap: the
  commands are reachable from the menu, the display, and the keyboard, not only from tests.
- **Evidence**: 314 unit tests (join merges and inverts; join refuses closed paths; the add/remove/convert
  inverses from the previous part) and 150 packaged steps, all green.

Still open on #139: **average** (it needs multi-anchor selection, which the editor does not have yet) and a
packaged step that drives the new menu entries.



## Anchor selection and arrow nudging (issue #139, second part)

- **An anchor can be picked.** Direct Selection records the anchor it grabs in «workspaceStore.activeAnchor»;
  the overlay draws that anchor filled in the brand rose, and the state is cleared when the tool, node, or
  selection stops being one path.
- **Arrow keys nudge the picked anchor**, not the object: one «setPathAnchors» command per press (1 unit, 10 with
  Shift), so undo is one entry. With no active anchor the arrows keep nudging the selection as before.
- **Evidence**: 312 unit tests (a pure «nudgedAnchor» test that handles stay relative) and **150 packaged steps**;
  the new step presses ArrowRight after dragging an anchor and asserts the anchor, not the object, moved.

Still open on #139: join, average, and the menu/shortcut entry for add/delete/convert.



## Phase 5.3, first part: anchor editing (issue #139, 2026-10-20)

A selected path can now be reshaped by its own points.

- **Anchor overlay** («AnchorOverlay.tsx»): squares for corner anchors, circles for smooth ones, a line
  with a square at each end for the handles, drawn only for a single selected path. Positions come from
  «doc/pathEdit.ts», the same local→scene maths the hit test uses.
- **Direct Selection edits before it selects**: a press within six screen pixels of a handle drags that
  handle (mirroring the other unless Alt is held), within six of an anchor moves the anchor, and anywhere
  else keeps the old behaviour. The whole drag is one «setPathAnchors» transaction and one undo entry.
- **Anchor commands**: «addPathAnchor» (splits a segment at t with De Casteljau, so the curve does not
  change shape), «removePathAnchor», and «convertPathAnchor» (corner clears handles; smooth derives mirrored
  handles from the neighbouring anchors). All three return a «setPathAnchors» inverse that restores the
  previous anchors exactly.
- **Evidence**: 8 new tests (scene↔local under rotation and scale, anchor and handle picking with tolerance,
  mirrored and Alt-broken handles, the three commands with their inverses, locked refusal) — **311/311** in
  the suite — and three packaged steps: selecting a path shows its anchors, dragging one reshapes it, and undo
  restores it. The packaged run is **149 steps**.

**Still open on #139:** join and average, the menu and shortcut entries for add/delete/convert, and arrow-key
nudging of a selected anchor. The issue stays open rather than claiming the slice finished.



## Phase 5.2: the Pen tool (issue #138, 2026-10-20)

A path can now be drawn by pointer, not only created by code.

- **«src/tools/pen.ts»**: a click places a corner anchor, a press-and-drag places a smooth one whose
  handles mirror the drag, clicking the first anchor (within eight scene units) closes the path, Enter
  finishes it open, and Escape abandons the draft. Nothing is written to the document until the path is
  finished, so a whole curve is **one undo entry** and an abandoned draft leaves no trace.
- **The preview** («PathPreview.tsx») draws the anchors, the smooth anchors' handles, and a rubber band
  from the last anchor to the pointer, using the same cubic segments the renderer records.
- **The palette and the bar**: the Pen keeps Illustrator's **P** key and its own slot, and the tool options
  bar explains the gesture instead of falling through to another tool's model.
- **The tool contract** gained «setPenDraft»/«commitPenPath» on the host and an optional «finish» on a tool,
  so Escape and Enter reach the state machine through the canvas rather than a store.
- **Evidence**: 8 new unit tests (click, drag handles, close, the close radius, Enter, Enter with one anchor,
  Escape, rubber band) — **303/303** in the suite — and two packaged steps: the Pen draws a three-anchor curve
  and finishes it with Enter, and Escape leaves the document untouched. The packaged run is **146 steps**.

Verified visually with the driven packaged app: the curve renders, is selected after committing, and
Properties reads «Kind path» with its frame and anchors.



## Phase 5.1: the Bézier path node and format v5 (issue #137, 2026-10-20)

The document can now hold a curve, and the file format says so.

- **«PathNode»**: anchors with in/out handles **relative to their point** (so moving an anchor moves its
  handles), open or closed, and a «nonzero»/«evenodd» fill rule. Anchors live in the node's local box; width and
  height come from the flattened curve, so the frame includes the handles' reach.
- **«src/geom/path.ts»**: cubic evaluation, an adaptive De Casteljau flattener with an explicit tolerance
  (0.25 units), path bounds, and point-to-polyline distance. Pure L0, used by hit testing and by the tests.
- **Format version 5**, with 1-4 still opening. No migration: an old file simply has no path nodes.
- **«setPathAnchors»** edits anchors, closure, and fill rule in one validated command with an exact inverse; a
  locked path is refused with «locked», a malformed anchor with «non-finite».
- **Hit testing**: a closed path is hit by its fill, any path by its stroke within half its width plus the
  three-pixel slack the other shapes use.
- **Renderer**: a path becomes a Skia «Path» with real «cubicTo» segments and the node's fill type.
- **Evidence**: 15 new tests (flattening within tolerance, bounds including curve reach, fill and stroke hits,
  normalisation, validation, the command's inverse, and a save/reopen round trip) — **295/295** in the suite —
  plus a new packaged step: the file report saves a curve, reopens it, and asserts its three anchors and its
  evenodd rule. The packaged run is now **144 steps** across seven reports, all green.

No UI yet: the Pen tool is 5.2 and anchor editing is 5.3, so the path exists in the model, the file, the
renderer, and hit testing before anything draws one by pointer.



## 0.4.1 ships the fixes (2026-10-20)

The 0.4.0 installer was built before #156 and #143 landed, so it still had the invisible-gradient bug. A patch
release, **0.4.1**, is the honest fix: same phase, new immutable tag, its own installer built from the commit
that contains the repairs. «docs/RELEASES.md» now opens with what the patch changed, and the README and site
name 0.4.1.



## The kit's leftover class constants are gone (issue #143, 2026-10-20)

Four files carried class constants that the component-kit conversion left declared but unused:
`SEGMENT_CLASS` and `ACTION_CLASS` in the tool options bar, `TITLE_CLASS`, `ITEM_CLASS`, and
`PANEL_CLASS` in the menu bar, `PANEL_CLASS` and `ITEM_CLASS` in the context menu, and `toggleClass`
in a layer row. They were dead code, not behaviour - but styling that lives in a panel instead of the
component is what the UI rule exists to stop, and an unread constant is what gets copied next time.
All are deleted, along with an unused `isLightColor` import in the colour panel. Typecheck, **280/280**
tests, and the build are clean; no behaviour changed.



## A gradient no longer hides the shape (issue #156, 2026-10-20)

Reproduced with a driven packaged app (draw a rectangle, open Properties, switch Linear gradient on): the
rectangle became an empty outline. Two independent defects were behind it.

1. **The bucket signature ignored gradients.** «signatureOf» in the renderer listed geometry and the solid fill
   but not «gradient», «blendMode», «cornerRadius», the point-based kind parameters, or the text metrics after a
   kind change. Switching a fill to a gradient therefore never re-recorded the picture, so the canvas kept drawing
   the stale one.
2. **Shader colours were passed with an out-of-range alpha.** CanvasKit's «Color(r, g, b, a)» returns RGB divided
   by 255 but leaves **alpha at 0-255**, while «MakeLinearGradient»/«MakeRadialGradient» want all four channels in
   0-1. Every stop therefore painted clamped - white on a white page - which reads as an invisible shape. Node
   probes confirmed it: the same shader painted a solid white rectangle instead of a gradient.

**The fix:** «src/render/shaders.ts» builds normalised «Float32Array» colours, and both gradient paint paths use
it; the signature moved to the pure «src/render/signature.ts» and now covers every pixel-affecting field. A
regression test renders nothing but asserts the contract: shader channels are in 0-1, and a gradient, blend mode,
corner radius, opacity, or text change alters the signature.

**Verified:** the driven packaged run now shows the blue-to-black gradient (before: empty outline); **280/280
tests**, layer check, build, and **143 packaged steps** across seven reports. The packaged run also exposed a
strict-float flake in the ellipse Shift assertion («width === height» differing by ~1e-13); it now uses a
sub-pixel tolerance.



## The release page is a download menu (2026-10-18)

- **Releases are normal releases, not GitHub pre-releases.** A pre-release is hidden from the repository sidebar,
  which is where someone looks for a download; "alpha" now lives in the title and the notes instead.
- **The notes are download-first.** A download badge that links straight at the installer asset, a paragraph on
  what the phase changed, then the install steps, the known limits, and the evidence inside collapsed details
  blocks - extra information underneath the download rather than a wall of text above it.
- **One asset: the installer.** The workflow uploads only «Vectr-<version>-Setup.exe»; GitHub's own source archives
  are generated by the platform and cannot be removed, and no blockmap or unpacked build is attached.
- **«v0.4.0» is republished in that form** - normal, latest, titled «Vectr: v0.4.0» - from the same immutable tag.



## Versioned pre-releases replace the moving tag (2026-10-18)

The rolling «alpha» tag was the wrong shape, and the owner was right to question it. A GitHub release is always
backed by a tag; the problem was that ours **moved**, which broke the promises a download makes.

- **One version per phase, «v0.<phase>.0».** The tag is created on the commit its installer was built from and is
  **never moved**. Re-running the workflow for an existing version edits notes or re-attaches a missing installer;
  it never recreates the tag.
- **Old installers stay downloadable.** A version exists to be reproducible; pruning a phase's build defeats it.
- **The workflow decides with facts**: a new version builds, an existing version without an installer builds, a
  manual «rebuild» builds, otherwise it only refreshes notes. It is triggered by changes to «docs/RELEASES.md»,
  «package.json», or the workflow itself.
- **The number agrees in three places**: «package.json» «0.4.0», the tag «v0.4.0», and the installer
  «Vectr-0.4.0-Setup.exe»; the README, the site, and the release title say the same number.
- **Migrated:** the «alpha» release and tag are deleted, and «v0.4.0» is created from the same commit with the
  same installer.



## A Windows installer, published with the release (2026-10-18)

- **`npm run package:win` builds `Vectr-0.4.0-Setup.exe`** (NSIS, x64, per-user, ~96 MB, unsigned) through
  electron-builder. The build config now carries the installer target and its options instead of the benchmark's
  `dir` target alone.
- **The alpha workflow builds and attaches it.** It runs on `windows-latest`, and it rebuilds the installer only
  when a merge changes `docs/RELEASES.md` - the phase-close signal - or when dispatched by hand. The release is
  now **edited** rather than deleted and recreated, so its assets survive a notes refresh, and exactly one
  `Setup.exe` is kept: older ones are pruned before the new one is uploaded.
- **The version scheme is `0.<phase>.0`**: `0.4.0` at the close of Phase 4, bumped with the notes at each phase.
- **The rule is in `AGENTS.md`**: at phase close, bump the version, update the notes (which rebuilds the
  installer), regenerate the screenshot with `npx electron . --screenshot=site/screenshot.png`, and update the
  site's feature list. The installer, the notes, the site, and `docs/PROGRESS.md` must agree before a phase closes.



## The rose palette, a fixed site, and a screenshot harness (2026-10-18)

- **The brand palette is applied and documented.** Charcoal `#1B1B1F` for the chrome, `#242428` for panels, rose-vale
  `#A94A4A` for buttons and selection, rose-light `#E07C7B` for links and focus, rose-deep `#8B3A3A` for hover and
  pressed states, off-white `#F3EEE8` for text. The six roles live in `src/styles.css` as `@theme` tokens, with
  `--color-accent-deep` and `--color-accent-light` added, and the canvas pasteboard now clears to the same charcoal.
  The rule is in `AGENTS.md`: a component uses token classes, never a hex.
- **The website is repaired.** `site/index.html` carried conflict markers from a stashed change; the owner's side is
  kept - their new layout, the brand SVG logo, the hero, the feature sections, the code sample, and the fonts - and
  the stale upstream head is dropped. The page structure is balanced again (one html, head, and body, each closed).
- **The site screenshot is current.** A development harness flag, `--screenshot=path`, renders the editor in a fresh
  profile and captures the window, so the image can be regenerated whenever the interface changes. The site image
  was stale and showed the old purple accent; it now shows the rose palette.
- **Two files had the wrong format.** `vectr.png` (root and site) were JPEG bytes with a `.png` extension, which
  some viewers refuse; both are true PNGs now.
- **A brand-value module** (`src/app/ui/brand.ts`) carries the six colours for the canvas overlays that cannot read
  CSS variables; the shape preview's stroke uses the rose-light token now instead of a stray violet.



## A contribution guide (2026-10-18)

`CONTRIBUTING.md` now exists at the root, where GitHub surfaces it when someone opens an issue or a pull request.
It covers the ways to contribute, the setup and the scripts (including the `ELECTRON_RUN_AS_NODE` caveat), the
branch and commit rules, the layer and component-kit rules in plain language, the six questions a pull request
owes, what counts as evidence (real hit testing, not events fired at the canvas), the documentation and release
gates, how to report a good bug, the style expectations, and the provenance rules - MIT for contributions, no
Adobe assets or source, no VectorCraft source or branding.

The README's Contributing section now points at the guide first and at `AGENTS.md` as the binding rulebook, and
the documentation index lists it.



## Public repository, live site, and a rolling alpha release (2026-10-18)

- **The repository is public.** GitHub Pages refused the private repository's plan; making it public was the
  owner's decision and it unblocked both the site and the release workflow.
- **The site is live at <https://lleoparden.github.io/vectr/>** - Pages is enabled with the workflow source and
  the first deployment returned HTTP 200.
- **A rolling alpha pre-release** now exists at the `alpha` tag, republished automatically on every merge to
  `main` from `docs/RELEASES.md` by `.github/workflows/alpha-release.yml`. The tag is the one tag allowed to
  move; it always points at `main`.
- **The rule is in `AGENTS.md`**: a phase is not closed until `docs/PROGRESS.md`, `docs/RELEASES.md`, and the
  site agree, and the phase's final slice carries the release-notes update.



## Repository hygiene, and Phase 5 planned (2026-10-18)

- **The README is rewritten** for where the product actually is: Phase 4 complete, the layer table, the
  component kit, the real commands and their current numbers, the roadmap as it stands, and a licence.
- **MIT licence added** (`LICENSE`, and `package.json` carries it), with a trademark note about Adobe and a
  statement that VectorCraft is behavioural reference only.
- **A project site** in `site/` (one static page, no build step, the logo included) published by
  `.github/workflows/pages.yml` on every change to `site/`. It links the source, roadmap, audit, and progress.
- **Branch cleanup**: 73 merged remote branches deleted; `origin` now carries `main` alone. Three local branches
  that are genuinely unmerged are kept.
- **Phase 5 planned and issued**: the epic is #6, and the six slices are #137 (path node and format v5), #138
  (pen), #139 (anchor editing), #140 (Pathfinder and Shape Builder), #141 (width profiles) and #142 (compound
  paths, offset, live shapes), each with a plan, boundaries, acceptance, evidence, and risks. `docs/PLAN.md` now
  carries that table.

**Sweep result before planning:** typecheck clean, 272/272 tests, layer check green, build clean, packaged run
143 steps. No leftover raw controls outside the kit, no TODOs or FIXMEs in source, and the only stale document
claims (the README's "Phase 1 complete", the catalog's Align/Transform panel note) are corrected in this change.



## UI component kit, final pass - zero hand-written controls outside the kit (2026-10-18, closes #133)

The last pass took the menus, the palette, the options bar, and the dialogs, and then tightened the standard to
"anything, anywhere".

- **`Menu`** is the menu kit: a surface, a row (label, chord, disabled, popup state, trailing element, ref, tab
  index, keyboard handler), a title with the underlined mnemonic, a separator, and the dialog backdrop. The menu
  bar, the panel flyouts, the palette flyouts, and the canvas context menu all compose it, and their keyboard
  navigation stayed exactly where it was.
- **`ToolSlot`** holds the palette's three controls: the square slot with its active state, the flyout corner, and
  the member row inside the flyout.
- **`SegmentButton`** is the options bar's chip, used by the shape switch, the toggles, and the action buttons.
- **The options bar's numeric fields are `NumberField`**, so the bar's shape parameters are scrub-able and accept
  arithmetic like every other number in the product; the Preferences interval joined it too.
- **The standards test now fails on any raw `<button>` or `type="number"` outside `components/`**, across the whole
  interface (the benchmark and smoke harnesses are excluded because they build their own minimal DOM).

**A regression the packaged run caught:** replacing the options bar's number inputs made two harness selectors
stale - they looked for `input[type="number"]` - so the polygon, star, arc, rounded-rectangle, line, and Type
steps failed with "the field was not rendered". The product was right and the test was looking for the old
control; the harness now finds `input[role="spinbutton"]`. Behaviour afterwards: **272/272 tests**, layer check on
116 files, clean typecheck and build, packaged run **143 steps across seven reports**.

**The cleanup is complete:** no panel, dialog, toolbar, palette, or menu hand-writes a button or a number input.
Issue #133 closes.



## UI component kit, second pass (2026-10-18, issue #133)

The first pass unified the button, the empty state, and the field primitives. This pass takes the rest of the
panels and the dock.

- **`RowControl`** is the one row-sized icon control: the Layers panel's locate pointer, disclosure triangle, eye,
  and lock were four spellings of it, differing only in which state attribute they expose (`pressed`,
  `expanded`, `accent`).
- **`ListItem`** is the one list-row button: a layer name and a named swatch are the same idea, so they share one
  component with a data map for the selectors that tests and drag handlers rely on.
- **`SwatchTile`** is the one colour tile: the Color panel's palette and the colour popover's swatches were the
  same control written twice, including the tick that picks a readable colour for it.
- **`Tab`** is the one panel tab, with selected and expanded states and the title that says what a click will do.
- **`Button`** absorbed the remaining odds and ends: the dock's collapse control, the status bar's zoom readout,
  the About and Preferences close buttons, the popover's Done, and the swatch remove button.
- **The standards test widened** to ten converted files - six panels and four shell files - and now requires every
  kit primitive to exist.

**Behaviour is unchanged, measured:** 271/271 tests, layer check on 113 files, clean typecheck and build, and the
packaged run **the same 143 steps across seven reports**, dialogs and layers panel included.

**What is left:** `src/app/shell/ToolOptionsBar.tsx (6) · src/app/shell/MenuBar.tsx (4) · src/app/shell/ToolPalette.tsx (3) · src/app/shell/PanelFlyout.tsx (2) · src/app/canvas/ContextMenu.tsx (1) · src/app/shell/CrashRecoveryDialog.tsx (1)` - 17 raw buttons across six files, and each is a concept the kit does not have
yet: menu titles and their items (`MenuButton` across MenuBar, PanelFlyout, ContextMenu), the palette's slot
(`ToolSlot`), the colour field's trigger, and the two full-screen dismiss backdrops, which are deliberately not
button-shaped controls. Issue #133 stays open with that list.



## UI component kit, first pass (2026-10-18, issue #133)

The owner's rule is in `AGENTS.md`: one component per concept, in `src/app/ui/components/`, with variants as
parameters, and a second raw `<button>` in a panel is a review finding.

- **The folder exists** and the field primitives moved into it (`components/fields.tsx`); every importer was
  updated, and a test fails if anyone imports the retired `ui/fields.tsx` again.
- **One button** (`components/Button.tsx`): variants `panel`, `primary`, `quiet`, `danger`, `icon`, `dialog`; sizes
  `xs`/`sm`/`md`; an optional icon, a pressed state, row alignment, a block mode, and pass-through `data` and
  `ref` so dialogs adopt it without losing the attributes their tests read. `PanelButton` is gone from the codebase.
- **One empty state** (`components/EmptyState.tsx`): the three duplicated "Nothing selected." paragraphs are one
  component now.
- **Converted in this pass**: the Properties panel's artboard buttons, page rows, gradient stop remove and add
  stop; the Align panel's eight buttons; the image relink/mask buttons; the Layers panel foot's three icon buttons;
  the Color panel's Add swatch; both dialogs' buttons, data attributes intact.
- **A standards test** (`tests/uiStandards.test.ts`) enforces the mechanical half: no imports of the old module,
  no duplicated button styling outside `components/`, no raw `<button>` in the four panels cleaned here, and the
  required primitives exist in the folder.

**Behaviour is unchanged, measured:** 271/271 tests (4 new standards checks), layer check on 111 files, clean
typecheck and build, and the packaged run **the same 143 steps across seven reports**.

**What is left, so it is not mistaken for done:** 30 raw `<button>` elements remain in twelve files. Most are
*different concepts* that need their own kit component rather than `Button`: menu titles and flyout items
(`MenuButton`), the palette slots (`ToolSlot`), panel tabs (`Tab`), the options bar's segments
(`SegmentedControl`), layer row controls and colour swatch rows (`ListItem`), eye/lock toggles (`IconToggle`), and
the dialogs' full-screen dismiss backdrop, which is deliberately not a button-shaped control. Issue #133 stays open
with that list as the next pass.



## The Zoom tool (2026-10-18, issue #131)

The sweep in the previous slice found Illustrator's Zoom tool missing entirely; it exists now.

- **`src/tools/zoom.ts`** is the state machine: a press records the pointer, three screen pixels of movement
  turn it into a framed zoom, and release decides. Click zooms in by two about the click, **Alt-click** zooms out
  by half, **drag** frames the rectangle, **double-click** returns to 100% about the click.
- **The palette pairs it with the Hand**, as Illustrator does: one slot, two members, H for the hand and **Z** for
  the zoom. The Hand keeps its place directly under the selection tools as the owner asked.
- **The cursor says which way it will go**: `zoom-in` normally and `zoom-out` while Alt is held, and the options
  bar states all four gestures.
- **The viewport arithmetic stayed in the host**: `zoomAt` reuses the wheel's `zoomAtPoint`, and `zoomToBox` fits
  the dragged rectangle with an eight percent margin and clamps to the zoom bounds.

**A chord change worth naming:** bare **Z** is now the Zoom tool, so the shortcut test that asserted "bare Z must
not fire" was wrong by the new map. It now asserts bare Z is the Zoom tool and Ctrl+Z is Undo - Illustrator's own
pairing, which was the point of the change.

**Behaviour, measured:** 267/267 tests (4 new: click in, Alt out, a framed drag, and a two-pixel move that must
still count as a click), layer check on 107 files, clean typecheck and build, and the packaged run now
**143 steps** with two new steps - Z activates the tool with its cursor and zooms in then out, and a dragged
zoom frames an area before a double-click returns to 100%.



## Phase 4.6 - number fields and Illustrator conventions the build was missing (2026-10-18, issue #130)

The owner asked for scrub-able number fields, one standardized input, the Hand under the selection tools, and a
sweep for other Illustrator conventions that were missing.

- **Number fields scrub.** Dragging horizontally on a value changes it two pixels per step; **Shift** makes the
  same drag ten times finer (twenty pixels per step). A plain click focuses and selects the value, so typing
  replaces it.
- **Arithmetic is accepted on commit.** "120+30", "(2+2)*10", "10/4" evaluate; anything else is refused and the
  old value restored. Arrow keys step (Shift takes ten steps), Enter commits, Escape reverts.
- **One component, everywhere.** `NumberField` is the only numeric input left: the gradient stop position and the
  CMYK swatch entries - the last two raw inputs - now use its new inline form. The arithmetic and the scrub
  arithmetic are pure functions in `ui/number.ts` and are tested.
- **The Hand sits directly under the selection tools**, as asked: the palette order is now select, hand, lasso,
  shape, type.
- **Two more Illustrator conventions were missing and are now in**: **Alt-drag duplicates** (the drag moves a
  copy, the original stays, one undo restores both) and **Shift+wheel pans horizontally** instead of zooming.

**A real bug fell out of the Alt-drag work.** `runPlan` committed its transaction even when it had *joined* an open
one, so duplicate-plus-move produced two undo entries. It now commits only the transaction it opened, with a
regression test that batches a nudge, another nudge, and a duplicate into one entry. The packaged run caught it:
"children 3 -> 4 -> 4, undo depth +2".

**Behaviour, measured:** 266/266 tests (5 new: three arithmetic/scrub cases in `tests/number.test.ts`, the
Alt-drag ordering in `tests/tools.test.ts`, and the transaction-ownership regression in
`tests/transactions.test.ts`), layer check on 105 files, clean typecheck and build, and the packaged run now
**143 steps** with five new steps - the scrub and its Shift variant, the arithmetic, the palette order, the
Shift+wheel pan, and Alt-drag with its single undo entry.



## Phase 4.5 - layer panel polish, and Phase 4 is complete (2026-10-18, issue #123)

- **The locate column** (`editing/locate.ts` + the row): a row that *contains* the selection shows a small
  accent pointer that selects it, and the document root is never a target because it has no row. The rule is
  pure and tested: ancestors of selected nodes, minus the selected themselves, minus the root.
- **Nested rows are previewed too.** The thumbnail pass now considers the first rows at any depth rather than the
  first top-level layers, and a row whose bucket is shared states the refusal in its tooltip instead of showing a
  picture that would be misleading.
- **Dragging a layer into a group already shipped** in issue #20 (`layerDrag.placementFor` puts the middle of a
  group row inside it, with before/after quarters and a live indicator). The panel's header comment claimed
  otherwise and was wrong; the audit repeated it. Both are corrected here rather than adding a second
  implementation of something that exists.

**Behaviour, measured:** 261/261 tests (2 new in `tests/locate.test.ts`: the ancestor rule including the root
exclusion, and unknown ids ignored), layer check on 105 files, clean typecheck and build, and the packaged run now
**138 steps** with two new steps - the locate pointer appearing on the containing group and selecting it, and a
nested row either drawing a preview or stating why it will not.

## Phase 4 complete

Five slices, all merged, all verified: the scale gesture became a tool (#125), rotation shipped and is rendered,
hit-tested, framed, gesture-driven and frame-aware when scaled (#126), the canvas gained hover outlines, per-tool
cursors and a live rotation readout (#127), Align and Transform got their Illustrator panels (#128), and the layer
panel gained its locate column and nested previews (#129).

The phase's exit criteria asked for a scripted interaction pass over every tool recorded in the packaged run: the
run now carries cursor checks per tool, hover, a real rotation drag with its readout, the hand and space borrow,
the wheel, real hit testing, the align button and the transform field, and the layer panel's locate pointer.



## Phase 4.4 - Align and Transform panels (2026-10-18, issue #122)

The commands and fields already existed; they now have the panels an Illustrator user reaches for.

- **An Arrange group** joins the dock (`workspaceStore`): Align and Transform as tabs, the Window menu offers both,
  and the dock, the menus, and the panel flyouts all read the same panel registry.
- **The Align panel** puts the six alignments and two distributions on buttons that run the **existing commands**
  and are disabled exactly when those commands cannot act. Its caption states the reference the commands actually
  use - the selection's own box - because there is no key object yet and a panel must not imply one.
- **The Transform panel** edits X, Y, W, H, and rotation live, on the same commands the Properties panel uses.
- **The rules are data**: `alignAvailability` (two unlocked objects to align, three to distribute) and
  `selectionTransform` (the shared box and common rotation) are pure and tested, so the panel's disabled states are
  the commands' own rules rather than a parallel guess.

**One defect found and fixed on the way:** panel buttons carried no accessible name - `PanelButton` dropped anything
it was not told about, so a button whose visible text is "left" had no label. It forwards `aria-label` now, which
is both what the packaged run needs and what a screen reader needed all along.

**Behaviour, measured:** 259/259 tests (2 new in `tests/panels.test.ts`: the availability rule including locked
objects, and the shared selection transform with a common and a disagreeing rotation), layer check on 98 files,
clean typecheck and build, and the packaged run now **136 steps** with three new steps - the Align panel aligns
through a real button click, its button disables exactly when the command would refuse, and the Transform panel
edits X live with one undo entry.



## Phase 4.3 - hover, cursors, and a live rotation readout (2026-10-18, issue #121)

The visible half of "feels good": the canvas now says what a click will do before it happens.

- **The cursor vocabulary is data** (`src/app/canvas/cursor.ts`): shape tools and the lasso draw with a
  crosshair, Type with an I-beam, the Hand with a grab, the arrows with the default pointer, and a drag overrides
  the tool cursor while it lasts (move, marquee, grabbing). Kept as a pure function so the packaged run can
  assert the mapping instead of describing it.
- **Hover outlines** (`HoverOverlay.tsx`): the object a click would select is outlined with the **same hit test
  the tools use**, so the outline and the selection cannot disagree; it follows the object's rotation and clears
  on pointer down or when the pointer leaves.
- **A live rotation readout**: the angle is shown while a rotation drag is in flight and cleared when it ends.
- **The rotation zone now checks the side it starts on**: a press just *inside* the frame near a corner is a
  scale, not a rotation - the divergence recorded in 4.2 is closed.

**Behaviour, measured:** 257/257 tests (2 new in `tests/cursor.test.ts`: every tool's cursor and the
drag overrides), layer check on 98 files, clean typecheck and build, and the packaged run now **133 steps** with
three new steps - each tool's cursor read from the live canvas, the hover outline appearing over an object and
clearing when the pointer leaves, and a real rotation drag showing its angle, clearing it, and turning the
object.

**A harness lesson, recorded:** the rotation step failed four times for a reason that was not the product - the
smoke helper captured the viewport in a closure *before* pinning it, so the synthetic press landed at the wrong
scene point. Converting with the pinned viewport fixed it. A packaged step that fails is worth debugging to
"which of the two is wrong" before touching the feature.



## Phase 4.2 - rotation (2026-10-18, issue #120)

Rotation is real: it renders, it hit-tests, it has a frame, a gesture, a number, and an undo entry.

- **The model**: `Transform.rotation` in degrees about the node's own box centre. It was already a validated
  field in format v4, so older files open unchanged with rotation 0 - no format bump.
- **The renderer** turns each shape about its own world centre before the translate and scale, so the same code
  works at any scale; the record signature includes rotation, so a rotated bucket re-records.
- **Hit testing** rotates the query point back into the node's frame, so a click lands where the object looks,
  and a rotated leaf's bounds are the box around its four rotated corners for marquee and lasso.
- **The frame turns with the object** (`SelectionOverlay` takes a rotation and rotates border and handles about
  the box centre), and the field is a live number in Properties.
- **The gesture**: a press just outside a corner (18 screen pixels) turns the selection about its centre,
  Illustrator's rotation zone; Shift snaps to 15 degree steps; the whole gesture is one undo entry and Escape
  cancels it.
- **Scaling is frame-aware**: the scale tool brings the pointer into the frame's own axes, so a rotated selection
  scales along its own sides rather than along the world axes.

**Recorded limits:** rotation lives on leaves - rotating a group rotates its leaves (rigidly, which is the visual
result) rather than storing a group-level rotation; a selection whose members disagree on rotation draws its frame
at 0 degrees; and marquee/lasso use the rotated bounding box, so a rotated click is exact while a rotated marquee
is conservative.

**Behaviour, measured:** 255/255 tests (5 new in `tests/rotation.test.ts`: turning about a centre, orbiting a
pivot, normalising angles, hit testing before and after a 90 degree turn, the scene carrying rotation, numeric
normalisation with one undo entry, and a non-finite rotation refused), layer check on 98 files, clean typecheck
and build, and the packaged run now **128 steps** with two new rotation steps passing - the object turns, the
scene agrees, a point that missed before the turn hits after it, and undo puts it back.



## Phase 4.1 - the scale gesture is a tool (2026-10-18, issue #119)

The last direct-manipulation path that lived in the canvas moved behind the tool layer.

- **`src/tools/transform.ts`** owns the gesture: it captures the selection's box and every original transform
  once, computes factors from the gesture's start (not compounded), applies each node's transform through the
  host, and ends or cancels the transaction. The canvas's three overlay callbacks are now three one-line
  adapters onto it, and `scaleRef` is gone.
- **The transform math moved down a layer.** `unionBounds` walks the document tree, so it now lives in
  `src/doc/transform.ts` (L1); the pure algebra - `scaleFactors`, `scaledTransform`, `handlePoints`,
  `anchoredEdge`, `nudgedTransform` - lives at L0 in `src/geom/transform.ts`. Without that split the new tool
  could not have used it without importing upward.
- **The handles stay where they are** (the DOM overlay), and that is deliberate: they are the input surface for
  this gesture, and Phase 4.3-4.4 may draw them on the canvas. The gesture, the state, and the math are in the
  tool either way.

**Behaviour frozen:** 250/250 tests (4 new in `tests/scaleTool.test.ts`: scaling from the gesture's start about
the opposite corner, an absolute not compounded move, Shift on a corner giving equal factors, Alt from centre
applying a transform, a drag that never started, and Escape cancelling instead of committing), layer check on 98
files, clean typecheck and build, and the packaged run **unchanged at 126 steps across seven reports**.



## Phase 3.5 - the architecture is recorded, and Phase 3 is complete (2026-10-18, issue #111)

- **`AGENTS.md` carries the review checklist**: every pull request answers six questions - which layer and which
  imports, which architecture rule and why it holds, which evidence is owed (including identical packaged results
  during a retrofit), which catalog row moves, what is deliberately left undone, and the residual doubt. A new
  user-visible action must be one registry entry reachable from menus, palette, and keyboard.
- **The canvas carries two gesture kinds, not six**: `move`, `marquee`, `lasso`, and `create` are gone from its
  union, and the lasso's sample cap moved into the lasso tool.
- **A cancelled pointer drops the gesture**: `onPointerCancel` calls the active tool's `cancel`, so a cancelled lasso
  cannot select and a cancelled drag cannot move - the doubt recorded in Phase 3.3 is closed.
- **Deliberately still outside a tool**: the scale handles, which Phase 4 rebuilds anyway (proportional handles,
  rotation); porting them now would mean porting them twice.

**Phase 3 exit criteria met:** the layer check runs in `npm test` and passes on 96 files; every tool is a state
machine; one command registry; every slice left the unit suite and the packaged run reporting the same results;
no document-format change. 246/246 tests, clean typecheck and build, packaged run **126 steps across seven
reports**.



## Phase 3.4 - one command registry (2026-10-18, issue #110)

A command's identity, its label, and its chord lived in three files; they live in one now.

- **`src/app/commands/registry.ts`** (L5) owns `ACTION_IDS`, `ACTION_LABELS`, and the `SHORTCUTS` table, and
  exposes `COMMANDS` (id, label, chord, whether it is Illustrator's default, and why when it is not),
  `labelFor`, and `chordFor`. It is data only - no React, no document - which is what lets it sit at the engine
  layer where both the interface and the action hub may read it.
- **`actions.ts`** keeps the implementation (`runEditorAction`) and now *re-exports* the ids and labels instead of
  defining them; `shortcuts.ts` keeps key handling and re-exports the chord table. Neither owns a copy.
- **The menus read their labels from the registry.** All 57 command items in `menuModel.ts` are built by a
  `command(id)` helper that calls `labelFor`, so a menu can no longer rename a command and disagree with the
  palette. Menu *placement* - which menu, which order, which separators - deliberately stays in `menuModel.ts`:
  it is layout, not identity, and Phase 3 freezes behaviour.
- **Five new tests** (`tests/commands.test.ts`) hold the table together: every id has a non-empty label and a
  `COMMANDS` record; every chord belongs to a real command and no chord is claimed by two commands; every
  divergence from Illustrator carries a note; every menu item's label equals the registry's and each command
  appears in the menus once; and Illustrator's tool wording is pinned.

**Behaviour frozen:** 246/246 unit tests, layer check on 96 files, clean typecheck and build, and the packaged run
reports the **same 126 steps across seven reports** - which is the check that matters here, because the menus now
print registry labels and the UI suite asserts those exact names.



## Phase 3.3 - every tool is a state machine (2026-10-18, issue #109)

The canvas now contains no gesture logic at all: it routes pointer input to a machine and supplies the host.

- **The lasso** (`tools/lasso.ts`) collects a freehand path (capped at 2,000 samples), decides nothing until
  release, and commits through the host - which applies the same rule as before: Shift merges with the selection,
  otherwise isolation filters the result.
- **All seven shape tools** (`tools/shapes.ts`) are one machine: the tool id decides the kind, Shift is read on
  every move so the preview updates live, and the host turns the drag into an object on release. **That includes
  the rounded rectangle and the arc**, which the first attempt missed.
- **The Type tool** (`tools/type.ts`) places a text object where the click landed and opens its editor; the canvas
  still prevents the default focus change so the editor cannot be blurred before the first keystroke.
- **The registry** (`tools/index.ts`) now holds all twelve tools the palette offers, and `isStateMachineTool`
  answers for every one of them, so nothing falls through to dead code.

**The packaged run caught a real regression, which is the point of it.** The first version registered five shape
tools and forgot `roundedRect` and `arc`: those tools became no-ops and the run reported *created star* for a
rounded-rectangle drag and *created line* for an arc drag. Registering the missing two restored all seven, and the
run went green again - 126 steps, unchanged. The lesson is recorded in DECISIONS: the registry must be checked
against the palette's tool list, not against the tools that happened to be ported.

**Behaviour frozen:** 241/241 unit tests (5 new: lasso path and release semantics, the cap and Escape, live Shift
in the shape preview, cancel leaving no object, Type placement), layer check on 95 files, clean typecheck and
build, and the packaged run's **same 126 steps across seven reports**.



## Phase 3.2 - Selection, Direct Selection, and the Hand are state machines (2026-10-18, issue #108)

The canvas stopped owning gestures. `src/tools/` now holds a tool contract and three machines.

- **The contract** (`tools/types.ts`): a tool receives a pointer position in **both** coordinate systems
  (scene units for hit testing and drawing, screen pixels for panning), the current selection, and an injected
  `ToolHost` with the dozen operations a tool may perform - hit test, select, toggle, begin/move/end/cancel a
  move, marquee preview and commit, viewport read and set. **Tools never touch the document**; the host does,
  which is what makes them testable without a canvas.
- **One machine, two arrows** (`tools/select.ts`): the black and white arrows are the same state machine with a
  `deep` flag, so a click, a shift-click, a drag, and a marquee behave identically for both - the difference is
  only which node the hit test resolves to.
- **The Hand** (`tools/hand.ts`) measures in screen pixels and sets an absolute pan from the pan it started at,
  because a scene-space delta would feed back on itself as the view moves.
- **The canvas is a host**: it routes pointer down/move/up to the active machine, supplies the host built from
  the same store calls the inline gestures used, and keeps the marquee preview through its existing overlay.

**Behaviour frozen:** 236/236 unit tests (8 new in `tests/tools.test.ts`: click selects and begins a move, shift
toggles, clicking an already-selected object does not deselect, an empty press starts a normalised marquee that
commits with the deep flag, Escape rolls a move back, the Hand pans by screen delta from its origin and stops on
release, and the registry exposes exactly the three machines). Typecheck, layer check (92 files), and build are
clean; the packaged run reports the **same 126 steps across seven reports** as before the port.



## Phase 3.1 - the layer rule, enforced (2026-10-18, issue #107)

The first slice of the realignment: the architecture stops being a document and becomes a check.

- **`scripts/check-layers.mjs`** assigns every source file one of the eight layers (L0 `src/geom/`, L1 `src/doc/`,
  L2 `src/ops/`, L3 `src/render/` and `src/file/`, L4 `src/tools/`, L5 `src/state/` and the engine-ish parts of
  `src/app/`, L6 the rest of the interface, L7 shells and harnesses) and fails when a runtime import points
  upward. **Type-only imports may cross layers**, because they vanish at compile time and exist precisely so a
  lower layer can name a shape it does not own.
- **`src/geom/` exists**: `shapeGeometry`, `color`, `cmyk`, and `viewport` (with `Viewport`, `ZOOM_STEPS`,
  `ZOOM_MIN`, `ZOOM_MAX`, and `FIT_PADDING` - the viewport's parameters belong with its math, not with the
  theme). `Cmyk` moved to `geom/types.ts` so L0 no longer depends on L1; `doc/types` re-exports it.
- **It found real violations on its first run** - `actions.ts` importing `ui/cmyk` and `canvas/viewportOps`, both
  interface-layer modules used by the engine layer - which is exactly why the check exists.
- **`npm test` runs it first**, so an upward import fails the suite before a single test runs.

**Behaviour frozen, as the phase requires:** 228/228 unit tests pass, typecheck and build are clean, and the
packaged run reports the **same 126 steps across seven reports** as before the refactor (smoke 39, file 20,
text 12, ui 27, path 9, memory 11, stress 8). The layer check reports 88 source files respecting the direction.
No document-format change; no user-visible change.



## Project replanned around the reference architecture (2026-10-18, owner-approved)

The owner judged the build "not good enough" in feel and proposed using VectorCraft as a guideline. Reading that
repository produced a better plan than either "keep going" or "fork it":

- **Its most valuable artefacts are documents, not code.** `docs/gaps.md` is a ranked work list against
  Illustrator with estimates, and **gap 1 is interaction fidelity (60-90 agent hours)** - exactly the felt
  problem. `docs/architecture.md` prescribes an L0-L7 layering enforced by a build check.
- **We adopt the architecture, not the source.** The layers, the import direction, tools as state machines, and
  one command registry become ours; no Rust is ported, and the no-copy rule stands.
- **A new Phase 3 retrofits what exists** - layer check, `src/tools/` state machines, command registry - with
  behaviour frozen: identical tests and packaged run, no format change.
- **The phases were resequenced**: 3 realignment, 4 interaction fidelity, 5 path model and booleans, 6 type,
  7 appearance and effects, 8 files/interoperability, 9 parity gate, 10 compiler, 11 MCP, 12 cloud, 13 distant.
  The compiler keeps its position after the parity gate rather than being used to skip it.

**Recorded in:** `docs/MASTER_PLAN.md` (rewritten), `docs/PARITY_ROADMAP.md` (new, approved),
`docs/PLAN.md` (Phase 3 checklist), `docs/DECISIONS.md`, and `AGENTS.md` (the layer rule). No product code
changed in this replan.



## Issue #70 — radial gradients, stop editing, gradient strokes, full blend set (2026-10-18)

- **Radial gradients** on the same definition as linear ones (centre + radius), switchable without losing
  stops.
- **A stop editor**: colour and position per stop, add up to eight, remove down to two, always ordered by
  offset.
- **Gradient on fill, stroke, or both** — a gradient stroke keeps its dashes, caps, joins, and alignment.
- **All sixteen standard blend modes**, including hue, saturation, colour, and luminosity, applied to fills
  **and strokes**.
- **Recorded as unsupported:** freeform gradients, patterns, mesh, and recolour, because they need vector
  geometry or a pattern/mesh model the document does not have.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **228/228** (4 new in
`tests/gradients2.test.ts`: radial needs a radius, unknown types and targets refused, stop add/move/remove
keeping two, the scene carrying the target, and all sixteen blend modes accepted with an unknown one
refused); packaged run **126 steps across seven reports**, `[vectr-ui]` **27/27** with a new step creating a
radial gradient with three stops, painting the stroke, and compositing with a non-separable blend mode.



## Issue #69 — stroke alignment and the colour system (2026-10-18)

- **Stroke alignment**: centre (default), inside, or outside, in the Properties stroke section. Inside and
  outside clip to the outline and draw at double width, so the visible half is on the requested side.
- **Named swatches with CMYK and spot definitions**: create from the selection's fill or from CMYK values,
  apply with one click, and remove without touching objects already filled with that colour. Swatches are
  document data, validate at the boundary, and survive save/reopen.
- **CMYK** is stored exactly as entered and converted to RGB for display by a documented plain arithmetic
  conversion (`ui/cmyk.ts`); there is no ICC profile yet, and the record says so. `spot` marks a named ink
  without claiming separations.
- **Width profiles are recorded as unsupported** rather than faked: they need stroke-to-outline geometry,
  which this build does not have.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **224/224** (5 new in
`tests/swatches.test.ts`: CMYK↔hex round trips, add/set/remove with exact inverses, save/reopen of swatches,
the boundary refusals including CMYK outside 0–100, applying a swatch and storing stroke alignment, and an
unsupported alignment refused); packaged run **125 steps across seven reports**, `[vectr-ui]` **26/26** with
three new steps — a CMYK swatch is created and listed, applying it fills the selection, and stroke alignment
is stored.



## Issue #67 completed — rulers, grid, and guides (2026-10-18)

- **Rulers** along the top and left in scene units, with labelled major ticks that re-step as you zoom, and
  a corner box, so a position on the page has a number.
- **Guides are document data.** Drag off a ruler to place one, drag the line to move it, double-click to
  remove it, or View ▸ Clear Guides to empty them. They save with the document and reopen with it, and
  **Smart Guides snap to them**.
- **Grid** drawn inside each page under the artwork — 10-unit lines with a stronger line every 100 —
  toggled with Ctrl+'.
- Shortcuts follow Illustrator: **Ctrl+R** rulers, **Ctrl+'** grid, **Ctrl+;** guides, **Ctrl+Alt+;** clear
  guides. All of it is view chrome except the guides themselves.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (4 new in
`tests/guides.test.ts`: add/move/remove with exact inverses, validation of duplicate ids, unknown axes and
non-finite positions, a save/reopen round trip, the guide as a snap target, and the action path through the
store); packaged run **122 steps across seven reports**, `[vectr-ui]` **23/23** with three new steps — a
guide is drawn beside the rulers, removing it takes it off the canvas, and the grid toggles.



## Fixed: the canvas was covered, so the wheel and the Hand tool did nothing (2026-10-18)

The owner reported that the Hand tool did nothing and the scroll wheel had stopped zooming. Both were
one bug: the artboard chrome overlay's root div had lost `pointer-events-none` when the Artboard tool was
added, so it covered the whole canvas and swallowed every real wheel event, click, and drag.

- **Fixed:** the overlay root is `pointer-events-none` again; only its own labels remain, which never take
  input.
- **The Artboard tool is removed**, as the owner asked: tool id, action, palette slot, Shift+O, canvas
  gesture, preview, resize handles, and the drag maths module with its tests. Pages are still created,
  resized, and named from the Properties panel, with labels on the canvas and an outline on the active
  page.
- **Why the packaged run missed it:** it dispatched wheel and pointer events straight at the `<canvas>`
  element, which bypasses hit testing. The run now asks `document.elementFromPoint` what is on top of the
  canvas and drives the wheel and the hand **through that element**, and it asserts the canvas is the
  topmost target. A synthetic event is only evidence when it arrives the way a user's does.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **215/215**; packaged run **119
steps across seven reports**, `[vectr-ui]` **20/20** including three new steps — nothing covers the canvas,
the wheel zooms (1.00 → 1.43), and the Hand drags the view through the real target (panX −120, panY −80) —
plus the Space borrow/release round trip.



## Hand tool — drag to move the camera (2026-10-18)

- **`H`** activates the Hand tool in its own palette slot with an original palm icon. Dragging the canvas
  moves the view in the opposite direction, the way grabbing a sheet of paper does; the cursor is a grab
  hand, and a closed one while dragging.
- **Holding Space borrows the hand in any tool** and releasing it gives the previous tool back, so a pan
  never costs you the tool you were working with. Space is swallowed while it would scroll the page, and it
  still types a space inside a text field.
- The drag reuses the same `pan` gesture the middle mouse button uses, so the viewport has one code path.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (palette and chord
assertions for the new slot); packaged run **119 steps across seven reports**, `[vectr-ui]` **20/20** with
two new steps: pressing `H` and dragging the real canvas moves `panX` by exactly the drag distance, and
holding Space reports the hand while held and the previous tool after release.



## Artboard tool with its shortcut (2026-10-18)

- **Shift+O** activates the Artboard tool, in its own palette slot with an original page icon.
- **Drag on the pasteboard** to make a page exactly where you drag: it keeps the dragged size and corner,
  becomes active, and is one undo entry.
- **Click a page** to make it active; **drag its right, bottom, or corner handle** to resize it. The whole
  resize is one undo entry, and only the three growable edges are offered because a page's placed corner is
  its anchor.
- A dragged rectangle smaller than the minimum is ignored rather than creating a 1×1 page.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (4 new in
`tests/artboardTool.test.ts`: normalised drag rectangles with the minimum, the three resize edges, dragging
creating an active page where it landed and undoing in one step, and a live resize drag as one entry);
packaged run with a new `[vectr-ui]` step that presses Shift+O and drags the real canvas, asserting the
preview element appears and a 300×200 page is created.



## Canvas pass — sized artboards on a grey pasteboard, with presets (2026-10-17)

The owner asked for artboards with sizes to choose from and a canvas that is a set sheet with grey around
it, not an infinite white board. This is that pass.

- **Grey pasteboard, white page.** The viewport now clears to the pasteboard grey; each page paints white
  with a soft shadow and a one-screen-pixel edge, so the sheet is visibly a fixed size.
- **Bug fixed: pages follow pan and zoom.** They were drawn before the viewport transform, so they sat
  still while the artwork moved — only invisible at the default view.
- **A size menu with real presets:** Default 1200 × 800, HD 1920 × 1080, Square 1080 × 1080, Story
  1080 × 1920, Portrait 1080 × 1350, A4 and Letter at 300 dpi, plus Custom for any typed size.
- **Page chrome:** every page shows its name and size above its top-left corner; the active page carries an
  accent outline. A new page copies the active page's size.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **215/215** (one new case: presets
are real sizes, an exact match names its preset, anything else is Custom); packaged run **115 steps across
seven reports**, `[vectr-ui]` **16/16** with two new steps — a preset resizes the page to 1920 × 1080 and
each page is labelled on the canvas.



## UI pass, second half — Appearance, Color, status bar, Control panel (2026-10-17)

The rest of the shell now matches the Properties rebuild.

- **Appearance** edits the selection's fill, stroke colour and weight, opacity, and blend mode live, using
  the same actions as Properties — a view of one appearance model, not a second one.
- **Color** opens with the same live colour control (wheel, hex, recents), then the named Vectr palette and
  the colours this document already uses, with the active colour marked by a pressed state and a check.
- **Status bar** rebuilt: the tool is named in words (Direct Selection, not `directSelect`), separation is
  visual, the saved/unsaved state has a dot, the zoom readout is clickable and prints its chord, and the
  **isolation chip is back** — a merge resolution had dropped it while leaving the variable behind.
- **Control panel** reads as chrome instead of text: labelled controls, readouts in chips with tabular
  numbers, and the tool switch as one segmented control.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **214/214**; packaged run **113
steps across seven reports**, `[vectr-ui]` **14/14** with two new steps — the Color panel lists its palette
and applying a swatch changes the fill, and the Appearance panel's opacity slider updates the object live.



## UI pass — live Properties, a real colour control, and a layout that stays put (2026-10-17)

The owner asked for a Properties panel that updates in real time, a colour control with more options, and a
UI that looks and behaves better. This is that pass.

- **Everything is live.** Typing a number, dragging the opacity slider, and turning the colour wheel all
  reach the document on the change itself — no blur required. The edit session is the undo unit: focusing a
  field opens a transaction and blurring closes it, so a wheel drag is still one step to undo.
- **A colour control with options.** The swatch opens a popover holding the platform **wheel**, a **hex**
  field that accepts `#abc`, `abcdef`, or `#abcdef`, the **document's own colours**, a fixed twelve-colour
  **palette**, and **recently used** colours. Swatches show a check on the active colour and stay readable
  via Rec. 709 luma.
- **Shared field primitives** (`ui/fields.tsx`): one height, radius, focus ring, and label column for every
  input, a switch for toggles, a slider for opacity, and consistent buttons — so the panel reads as one
  surface instead of a pile of inputs.
- **Layout fixed.** Sections with headers, a fixed label column, controls that shrink, and
  `overflow-x-hidden` on every panel body: Properties scrolls vertically only. Scrollbars, range thumbs,
  colour swatches, number spinners, and keyboard focus are styled once in `styles.css`.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **214/214** (5 new in
`tests/fields.test.ts`: hex forms, RGB/readability, the gradient-angle round trip, a live session as one
undo entry, and a focus that changes nothing recording no history); packaged run **111 steps across seven
reports**, `[vectr-ui]` 12/12 with three new steps — the colour popover opens with wheel/hex/swatches,
clicking a swatch applies it immediately, typing in a number field updates the object **before blur with
focus kept**, and the panel's `scrollWidth` never exceeds its `clientWidth`.



## Phase 2 — exit audit (2026-10-17)

Every slice of Phase 2 has shipped a pull request with its own branch, tests, typecheck, build, packaged
evidence, catalog update, and self-review. This audit checks the epic's exit criteria against what is
actually on `main`, and names the gaps instead of rounding them up.

### Slice by slice

| Slice | Issue | Merged | Verified |
| --- | --- | --- | --- |
| 2.1 selection modes | #64 | #75 | 156 tests · packaged 94 steps · lasso rule follow-up #76 |
| lasso encloses like Illustrator | #64 follow-up | #76 | 156 tests · unit cases for enclosed vs crossing |
| 2.2 transforms (move/scale) | #65 | #77 | 165 tests · packaged 101 steps · rotate/reflect/shear recorded as remaining |
| 2.3 align, distribute, clipboard | #66 | #78 | 173 tests · packaged 100 steps · packaged run caught two wrong assertions first |
| 2.4 artboards | #67 | #80 (contract #79) | 177 tests · packaged 102 steps · no artboard tool, rulers, grid, or guides yet |
| 2.5 snapping | #68 | #83 (contract #81) | 186 tests · packaged 105 steps · drags only |
| 2.6 paint (fill, weight, colour, opacity, caps, joins, dashes) | #69 | #82, #84, #85, #88, #91 | 206 tests at #91 · packaged 107 steps · stroke alignment and width profiles remain |
| 2.7 gradients and blend modes | #70 | #90, #92 | 209 tests · packaged 107 steps · linear two-stop gradients and six blend modes; radial, multi-stop editor, stroke blending remain |
| 2.8 isolation and clipping | #71 | #86, #89 (contract #87) | 200 tests at #89 · packaged 107 steps · one clip per shape, sampled curves |

### The epic's exit statement, honestly

Phase 2's stated exit is *"users can create polished layered vector artwork with standard tools"*. On
`main` today a user can: draw seven shape kinds; select objects, nested leaves, lasso-enclosed sets, and
drill into groups; move, scale, nudge, align, and distribute; copy, cut, and paste; work across multiple
artboards; snap to pages and objects with Smart Guides; edit fill, gradient, stroke weight, colour, caps,
joins, dashes, opacity, and blend mode; isolate a group; and clip a group to one of its objects — with
every edit one undo entry, saved and reopened byte-stably, at format version 4.

**That is substantially the exit, with five named gaps rather than silent ones:**

1. **No rotation, reflect, or shear.** `SEL-02` stays `building`: the scene builder carries no rotation and
   the hit test is axis-aligned, so those need a rotation slice (scene matrix, inverse-rotation hit test,
   rotated bounds and outline) before a control can be honest.
2. **No artboard tool, rulers, grid, or placeable guides.** `CAN-01` stays `building`; pages exist and are
   editable from Properties, but the precision-canvas surface is not there.
3. **Gradients are linear and two-stop in the UI.** `PAINT-03` stays `building`; the model accepts up to
   eight stops and the compiler will want them, but the panel offers start/end plus an angle.
4. **Blend modes apply to fills only**, and only six of them (`APP-01` `building`). Stroke and text blending
   need an isolation group.
5. **No swatch libraries, CMYK, or spot colours.** `PAINT-02` is still `planned`: colours are hex strings.

### Recorded limits a user can run into

- Marquee and lasso ignore clipping masks (a click does not): selecting by area can catch a clipped-away
  object, while clicking its hidden part selects nothing.
- One clip is in force per shape: an inner clipped group replaces an outer clip instead of intersecting.
- Clip curves are sampled (ellipse 64 points, four per rounded corner), and text/image clips use the box.
- A nested node inside a *scaled* group would scale in local units; nothing can create such a group yet.
- Snapshots and budgets are unchanged from Phase 1: 600 MiB idle, 1,200 MiB stress, Windows-only testing.

### Verification of the audit itself

Read from `main` at `5d0fffe` with `npm test` (**209/209**), `npm run typecheck`, and `npm run build` clean.
The packaged run each slice cited is the `electron . --smoke=stress` pass recorded in its pull request; the
most recent is **107 steps across seven reports**, `[vectr-smoke]` 39/39.




## Phase 2.1 — selection modes, lasso, and a live corner radius (2026-10-17, issue #64)

Phase 2 is under way. The owner's instruction was to start it, ship each issue as its own pull
request, and merge what has been reviewed properly. This is the first slice of the dependency order
in `docs/PLAN.md`; it needs none of the four open Phase 2 decisions.

**What now works**

- **Direct Selection (`A`)** selects the deepest leaf under the pointer, and its marquee selects
  leaves rather than whole groups. Selection (`V`) still returns the top-level object. The two share
  Illustrator's black/white arrow palette slot with a flyout.
- **Double-click nests one level at a time.** `hierarchySelection` walks the top-level-to-leaf chain
  and descends one step, so a second double-click reaches the child and a leaf stops. A double-click
  that lands on a text object still opens the inline editor.
- **Lasso (`Q`)** selects every visible, unlocked object its freehand path touches — corner inside
  the path, path vertex inside the object, or an edge crossing — with Shift adding to the selection.
  Its own palette slot, its own preview, and Illustrator's own key.
- **The corner radius is now editable on an existing rectangle.** `setCornerRadius` is a document
  command with an exact inverse; the Control panel's `Corners` field and a new Properties field edit
  it, both clamped to half the shorter side. A locked rectangle, a non-finite value, a negative one,
  and one past the clamp are all refused by the command with their own codes.

**Evidence**

- `npm run typecheck` clean, `npm run build` clean, `npm test` **156/156** (11 new in
  `tests/selection.test.ts`: polygon containment including a concave path, the lasso's touched-bounds
  rule with deep/collapsed/locked/hidden cases, hierarchy drilling at four depths, the radius command
  with every refusal and an exact inverse, the clamp-and-undo control path, the palette grouping, the
  two chords, and the radius field's presence/absence rules).
- Packaged `electron . --smoke=stress` on the production bundle, with `ELECTRON_RUN_AS_NODE` cleared:
  **94 steps across seven reports, all passing** — `[vectr-smoke]` 26/26 (five new: direct selection
  reaches a nested leaf, double-click drills one level, the lasso selects what its path touches,
  corner radius clamps as one entry, undo restores the previous radius), `[vectr-file]` 20/20 (new:
  reopen restores the edited corner radius 24), `[vectr-text]` 12/12, `[vectr-ui]` 8/8 (the palette
  slot assertion now expects four slots and the Lasso's `Q`), `[vectr-path]` 9/9, `[vectr-memory]`
  11/11, `[vectr-stress]` 8/8.
- The run also settles the environment question from the records correction: `npm run smoke` does
  work here once `ELECTRON_RUN_AS_NODE=1` is cleared; the earlier attempt was Electron running as
  Node, and a second attempt without that flag had simply not finished before it was sampled.

**Recorded limits** (also in `docs/DECISIONS.md` and `PATH-02`): no anchor-level selection or Group
Selection tool, no corner widget on the canvas, and the lasso's rule is the touched-bounds test
rather than Illustrator's enclosed-path test.

## Records corrected: stale Phase 1 statements, and no more divergence counting (2026-10-17, docs)

The owner asked for a read-through of the rules, plans, and progress records. Reading them against
the code found six statements that had drifted; this pass corrects the record only. No product
code, document format, command, or behavior changed.

1. **The UI-01 entry said the shell refinement was still unmerged** — "normal/high-DPI desktop
   inspection remains required before the slice is merged". It was merged as PR #63. The entry now
   records the merge, the checks that actually ran at the branch head, and the one check that did
   **not** run: the desktop visual pass PR #63 itself lists as unavailable.
2. **The "Known issues" block was Phase-1-era.** It claimed nothing was persisted, the layer tree
   was read-only, `cornerRadius` was modelled but not drawn, and the File menu was absent; all four
   had shipped. It is rewritten to the product's actual limits, split into what is not built yet,
   verification gaps, and accepted limits.
3. **`README.md` advertised 119 unit tests and a 37-step smoke run.** `npm test` is 145/145 as of
   this pass, and the hard-coded smoke step count is gone: it changes whenever a slice adds a step,
   and the README is not where that number is maintained.
4. **The catalog** listed `duplicate` as still planned on `SEL-03` although `object.duplicate` ships
   from four surfaces as one undo step, and recorded `Escape` as a deselect after the conformance
   pass made it a cancel key.
5. **`DOC-01` still said format version 2 was current.** `FORMAT_VERSION` is 3 after IMAGE-01 added
   the link mode, normalized crop, and mask reference; documents at v1, v2, and v3 all open.
6. **Divergence counts contradicted each other** — sixteen in `DECISIONS.md`, nineteen in the
   catalog, fourteen and eighteen in different parts of this file. Rather than compute a seventh
   number that would drift the same way, the catalog, this record, and the decision log now point
   at the per-slice lists in `docs/DECISIONS.md` as the authority.

**Verification.** `npm run typecheck`, `npm run build`, and `npm test` (**145/145**) all passed in
this session on this branch's tree. `npm run smoke` was
attempted and **did not complete**: `ELECTRON_RUN_AS_NODE=1` is set in this shell, so `electron .`
ran as plain Node, and with that cleared the app launched and rendered but had not finished the run
after several minutes here. No packaged evidence is claimed. The README now documents the
`ELECTRON_RUN_AS_NODE` trap and no longer quotes a step count.

## Autosave, crash recovery, preferences, and the memory budget (2026-10-14, owner spec)

The owner set the autosave rules, delegated the memory number, and approved the next capability
slices. This is the first of them (`feat/recovery-preferences`, issue #56).

**The rules, as implemented**

| Owner's rule | What it means here |
| --- | --- |
| "should save as .vectr folder in the user folder for recovery" | The snapshot is `userData/recovery.vectr/`: `manifest.json` + the content-addressed `assets/` + a `recovery.json` sidecar. Written with the same failure-safe write a normal save uses, outside any project. |
| "if vectr crashes it brings up the old file saying it closed in a wrong way" | An orderly quit writes a clean-exit marker; a crash cannot. At launch, a snapshot with no marker opens a dialog: "Vectr closed unexpectedly", the document's name, when the copy was taken, and Restore / Discard. Restoring reopens the document **at its own path**, so Save goes back to the user's file, and restores the revision the file matched so the recovered work is correctly dirty. |
| "auto save should only work when a file is already saved" | `shouldWriteSnapshot`: an interval snapshot needs a dirty document that already has a file. An untitled document is never autosaved. The close path is a different net — it fires as unsaved work is dropped, so it covers an untitled document too. |
| "the user can change the interval on the settings" | `settingsStore` persists `autosaveEnabled` and `autosaveIntervalMinutes` (1–60, default 10 minutes like Illustrator) in `localStorage`; Edit ▸ Preferences… (Ctrl+K) edits them; the timer follows the setting. |

**Why the folder matters, not just the shape of it:** the old snapshot held only the manifest, so a
crashed document with placed images would have come back with empty frames. The snapshot now carries
the bytes, and restoring refills the asset registry from the manifest's own references.

**The memory budget is decided (the owner delegated it).** Whole-app working set, all processes:
**600 MiB** for an idle editor (measured **369.1 MiB** with nothing open in this run; ~453 MiB in the
Phase 1 audit) and **1,200 MiB** for 1,000 shapes + 48 images (measured **703.5 MiB** peak, 0 decoded
images after close). Both are asserted in the packaged `[vectr-memory]` report, alongside "decoded
images back to 0 and registry empty after close". The reasoning and the two honest limits — budgets
apply to a fresh window and a single peak, and CanvasKit does not return its WASM/GPU memory promptly
(703.4 MiB after close in the same session) — are in `docs/DECISIONS.md`. **The idle budget was
originally asserted in the wrong place** (after a stress document, where it read 680 MiB and failed);
the run's own failure caught that, and it is now measured where "idle" means something.

**Evidence**

- **143/143 unit tests**, including a new `tests/autosave.test.ts`: the autosave rule (saved vs
  untitled, dirty, enabled, close-vs-interval), the interval range and clamping, settings persistence
  and foreign-data refusal, and the crash copy (it says it closed unexpectedly, names the document and
  the file, and admits an unusable timestamp rather than faking one). The recovery suite now proves a
  folder snapshot carries asset bytes, that what the manifest references is what comes back, and that
  a manifest without a sidecar, a corrupt sidecar, or a missing manifest all count as **no** snapshot.
- **`[vectr-file]` grew to 19 steps** with four new ones, all passing in the packaged app: the
  snapshot is a project folder carrying the document's assets; an unclean exit is reported as a crash
  *by name* (the dialog is real DOM, `data-crash-dialog`); restoring brings the work back **and keeps
  it attached to its file**; and an interval snapshot is refused for a document that has not been
  saved yet.
- **`[vectr-memory]` grew to 11 steps**: the idle budget, the stress budget, the bounded decoded-asset
  cache, and an explicit record of the post-close working set so the high-water mark is neither
  presented as idle behavior nor mistaken for a leak.
- Packaged totals: **87 steps across seven reports**, all passing.


## The inline text editor now grows as you type (2026-10-14, owner report)

"I told you the text box that appears when you click for the first time [should] expand when you
write more, as it's too small and nothing fits in it." Correct, and this is what was wrong: the
editor was sized from the node's **stored** box — the text's size at its last commit — so a new empty
object started at 32 px and stayed there, clipping everything after the first glyphs.

**Fixed** (`fix/text-editor-grows`, issue #54):

- `src/app/canvas/textEditorBox.ts` (new, pure, unit-tested): the sizing rule — measured size, a
  32 px × one-line minimum so an empty object is still clickable, 2 px for the border that sits inside
  the box, whole pixels.
- `TextEditor` takes a `measure` callback and re-measures on **every** keystroke with the same
  function the commit uses, so the box you type in is the box the canvas stores and draws.
- `wrap="off"` + `white-space: pre` + the node's font family: the canvas never wraps text, so the
  editor must not either.

**Evidence:** one new unit test (138 total, all passing) and five new packaged steps in
`[vectr-text]` (12 there now, 79 across the seven reports) that measure the real textarea's bounding
rect: the editor was **34 px** wide on the first click and **312 px** after a long line was typed,
grew **19 px → 36 px** tall when a second line was added, and the committed object stores the box the
editor had grown to (354×38 document units at that zoom).

Still a documented difference: the canvas underneath shows the previous box until you commit, because
a text edit must stay **one** undo step (issue #16) rather than issuing a command per keystroke.


## Shape tools complete, honest drag previews, and autosave/recovery answered (2026-10-14, owner request)

The owner reported that an ellipse drag previewed a rectangle, that Shift did nothing, and that
"line, polygon, star, arc, rounded corners they are all missing" from the phase table's PATH-01 row.
All three are closed, and the rest of the owner's list is answered below with its real status.

**What changed (issue #52, `feat/path-shapes`)**

- **The preview is now the shape.** `src/doc/shapeGeometry.ts` is the single source for every
  outline; the renderer builds its Skia path from it and the canvas builds the drag preview from the
  same points, so a preview can no longer disagree with what gets drawn. The old overlay was a
  bordered `<div>`, which is exactly why an ellipse looked like a rectangle.
- **Shift constrains** (`src/app/canvas/shapeDrag.ts`): square for rectangle/rounded rectangle/
  polygon/star, circle for ellipse/arc, 45° snap for a line, read on every move.
- **The missing shapes exist**: `line`, `polygon` (3–60 sides), `star` (3–60 tips + inner radius),
  `arc` (start, sweep, pie), and `rect.cornerRadius` is now **drawn** rather than only modelled. Each
  has its own tool in the shape slot, which now holds seven members behind one flyout (Rectangle `M`,
  Rounded Rectangle, Ellipse `L`, Polygon, Star, Line Segment `\`, Arc).
- **The options bar follows the member**: Corner radius, Sides, Points + Inner radius, Stroke weight,
  Start angle + Sweep + Pie — each setting what the next shape draws.
- **Format version 2** with `[1, 2]` supported: old files still open, no migration needed, and the
  validation boundary checks the new parameters (sides, tips, inner radius, sweep, corner radius,
  line corner) so a hand-edited file is refused with a reason.

**Evidence**

- **137/137 unit tests**, including a new `tests/shapes.test.ts` (geometry exactness, arc angle
  conventions, corner clamping, drag constraints and normalisation, creator parameters, boundary
  validation of all six shape kinds, scene parameters, marquee selection, a byte-identical v2 round
  trip, and one-entry undo of a created shape) plus a v1-manifest test proving old files still open.
- **New packaged report `[vectr-path]`, 9 steps**, driving the real palette, the real options bar, and
  real pointer drags: the flyout lists seven members; an ellipse drag previews an `<ellipse>` element
  and creates an ellipse; Shift draws a 137×137 circle; Polygon 8 sides; Star 7 points at 30% inner
  radius; Rounded Rectangle radius 24 reaching the scene; a Shift line segment snapping to a 45° step
  with the stroke weight set; a 180° pie arc.
- Packaged totals are now **74 steps across seven reports** (smoke 21, file 15, text 7, ui 7,
  path 9, memory 7, stress 8).
- The report caught a real defect on its first run: the shape switch in the options bar still
  hardcoded `rect`/`ellipse`, so picking Polygon/Star/Line/Arc activated Rectangle. Fixed, and now
  proven per member.

**The owner's question: "auto save and crash recovery — how are they?"**

They are implemented and evidenced. This is exactly what exists (`DOC-04`, issue #19):

| Behavior | Status |
| --- | --- |
| Rolling recovery snapshot while the document is dirty | **Yes** — every 30 s (`RECOVERY_INTERVAL_MS`), written only when `isDirty()` |
| Snapshot before the window unloads | **Yes** — `beforeunload` handler |
| Snapshot before unsaved work is discarded (close → discard, New, Open) | **Yes** — taken before the old document is dropped |
| Recovery data kept outside the project, so a failed save cannot corrupt it | **Yes** — `userData/recovery` |
| Checked at launch and offered in the File menu | **Yes** — `File > Recover Unsaved Work`, enabled only when a snapshot exists |
| Consumed once used | **Yes** — cleared after a successful recover or save |
| Proven end to end | **Yes** — `[vectr-file]` writes a snapshot, refreshes availability, recovers the unsaved rename, and asserts it clears |

Not yet built, stated plainly: an autosave that writes **into the open project** (Illustrator does not
do this either — its "Automatically Save Recovery Data" writes recovery data and Save stays manual),
a Preferences UI for the interval (30 s is a constant), and a visible "recovery available" badge
beyond the File menu item. If the owner wants an in-place autosave or a preferences control, that is a
small slice — it needs a decision on the interval and on whether writing into the user's file without
an explicit Save is acceptable.

**The rest of the owner's list, with its real status** (the phase table's own wording is quoted):

| ID | Expected at phase exit | Real status |
| --- | --- | --- |
| PERF-01 | verified, or blocked with recorded evidence | **Open, gate amended, not met.** CanvasKit recorded-picture measured; no candidate meets 33 ms on 10,000 loose primitives. The budget still needs an owner decision. |
| DOC-01 | verified | **building.** Model, ids, ordered tree, artboards, revision, and now format v2 are implemented and tested; `verified` needs the save/reopen + platform recording that `DOC-04`'s evidence partly supplies. |
| DOC-02 | verified | **building.** Tree, nesting, lock/hide with inheritance, drag reorder, group/ungroup, Arrange, duplicate, thumbnails. Missing: isolate mode, the target/locate column, nested thumbnails, layer-into-layer drag. |
| DOC-03 | verified | **building.** One validated command path, transactions, undo/redo with exact inverses, refusal codes. Nothing known is missing; it lacks the acceptance fixture that `verified` requires. |
| DOC-04 | verified, or partial with recorded limits | **building, close to partial.** Save/open/recover/save-as, asset portability, autosave snapshots, and crash recovery all work and are evidenced; missing an explicit limits statement and the in-place autosave question above. |
| PATH-01 | building (rectangle and ellipse) | **building, now the full list** — rectangle, ellipse, line, polygon, star, arc, and drawn rounded corners. Missing: spiral, grid, flare, and live corner reshaping. |
| SEL-01 | building (pointer and keyboard object selection) | **building.** Click, shift-click, marquee, select-all, Escape, inherited locks. Missing: direct selection, lasso, anchor-level selection. |
| SEL-03 | building (reorder, group, ungroup) | **building.** Reorder, group, ungroup, arrange, duplicate, new layer, locked-aware delete. Missing: **distribute, copy/paste, and global edit**. |
| TYPE-01 | building (plain point text) | **building.** Point text with exact-inverse commands, a measured box, alignment, size, colour. Missing: **area text, text on a path, threaded text**, and typography UI beyond the options bar. |
| IMAGE-01 | building (place, embed, link, relink, crop, masks) | **building.** PNG/JPEG Place and Place Linked, content-addressed embedded assets, external linked sources, missing-link placeholder/relink, non-destructive crop, and raster alpha masks with exact-inverse commands. Still missing: clipping masks, tracing, generic mask editing, and colour management. |

The honest summary: the phase table is accurate about what was expected, and PATH-01 was the only row
on the owner's list whose content was actually absent; the others are missing *parts* of rows already
marked `building`. The largest genuinely unbuilt items are area/threaded text, link/relink and masks,
distribute and copy/paste, isolate mode, and the PERF-01 budget decision — each needs an approved
slice, and none of them is a one-file change.

**Next, in the order I would take them** (each still wants the owner's approval before it starts):

1. `SEL-03`: copy/paste (Ctrl+C/X/V, with Illustrator's paste offset) and distribute.
2. `TYPE-01`: area text (a box that wraps), then threaded text between boxes.
3. `IMAGE-01`: link/relink (a link is already content-addressed, so relink is a swap) and a crop
   rectangle that clips an image.
4. `DOC-02`: isolate mode and the target/locate column, which the Layers panel still lacks.
5. `PERF-01`: the memory budget decision, which is the only Phase 1 item that cannot be closed by work.

## Tool options bar and the grouped shape tool (2026-10-14, owner request)

The owner asked for a small horizontal bar that changes with every tool, "like the one in
Illustrator", and for the rectangle and the ellipse to be one shape tool. Both are Illustrator
conventions, and both are now in the shell (`feat/tool-options-bar`, issue #50).

**What was built**

- `src/app/ui/toolOptions.ts` (new, pure): `TOOL_GROUPS` — the palette as three slots
  (Selection, Shape, Type) with Rectangle and Ellipse as two members of the shape slot — plus
  `displayToolFor` (the slot shows the member in use, or the one last picked),
  `hasSelectedText`, and `toolOptionsModel(tool, selection, document, defaults, canRun)`, which
  returns the bar's controls as data.
- `src/app/shell/ToolOptionsBar.tsx` (new): Illustrator's Control panel in Vectr's chrome, under
  the menu bar. Selection tool → X/Y/W/H readouts and the object commands the state allows; shape
  tool → the Rectangle/Ellipse switch, the next shape's fill, a Stroke readout; Type tool → size,
  horizontal alignment, colour, and a hint saying whether they apply to the selection or the next
  text object.
- `src/app/shell/ToolPalette.tsx`: rewritten around the groups, with the corner-triangle flyout
  (also on right-click) listing the members and their `M` / `L` keys.
- `workspaceStore.creationDefaults`: the shape the slot shows and the fill, size, alignment, and
  colour the tools draw with, so the bar's controls actually mean something.
- `setToolShapeMember`, `setToolShapeFill`, `setToolTextFill`, `setToolTextSize`,
  `setToolTextAlign` in `src/app/actions.ts`: each edits the selection when it can take the change
  (one undo entry, like any style or text edit) and otherwise sets what the next object uses.
  `tool.rect` / `tool.ellipse` route through `setToolShapeMember`, so the palette, the flyout, the
  bar's switch, and the keyboard shortcuts always leave the slot showing the same tool.
- `createRect` / `createEllipse` take the fill to draw with, and `CanvasView` reads the defaults
  when it creates a shape or a text object.

**Evidence**

- 129/129 unit tests pass, including three new cases: the group table and member memory, the bar's
  per-tool model (empty state, shape row, type row, selection row, gated commands), and that
  picking a member anywhere remembers it.
- New packaged report `[vectr-ui]`, 7/7 steps: the palette shows three slots with a shape flyout,
  clicking the Type slot changes the bar, the Type tool draws with size 42 / centre / `#7c6cf5`,
  the bar's switch activates the member it names, a drag draws one ellipse with the chosen fill, the
  Selection row reports X/Y/W/H and enables Duplicate, and the flyout switches members.
- Total packaged evidence is now **65 steps across six reports**.

**Two things the work exposed, both fixed**

1. `runEditorAction('tool.ellipse')` set the tool but not the remembered member, so picking Ellipse
   from the flyout and then switching tools made the shape slot fall back to Rectangle. Every tool
   entry point now goes through `setToolShapeMember`.
2. The new smoke report first failed because its synthetic drag used `pointerId: 2`;
   `setPointerCapture` rejects an id that is not an active pointer, so the gesture never started.
   A mouse is pointer id 1, and the harness now drags as one — the same class of lesson as the Type
   tool bug: a scripted event is only evidence when it goes through the browser's real path.

**Divergences** are recorded in `docs/DECISIONS.md` (read-only geometry readouts, no
Appearance/Align/Transform sections, no corner-radius control because the renderer does not draw
rounded corners, stroke as a readout, and a fixed quick-fill palette).


## Phase 1 — exit audit (2026-10-14, after the owner asked whether it is really done)

The owner asked for the epic's exit criteria to be checked one by one rather than taken on trust.
Each criterion below was verified against evidence produced on `main`, and the two shortfalls found
were closed in the same session (`fix/phase-1-exit-evidence`).

| Epic exit criterion | Verdict | Evidence |
| --- | --- | --- |
| A user can create, edit, save, reopen, and recover a layered document with rectangles, ellipses, groups, text, and **images** | **Met** | `[vectr-file]` 11/11 saves and reopens a document containing a nested group, text and a placed image, then resaves it byte-identically; images shipped as issue #17 (`IMAGE-01`) and are drawn from their asset in `[vectr-stress]` |
| Every visible edit is one bounded transaction, and no failed command leaves a partial mutation | **Met** | `[vectr-smoke]` asserts one-entry drag, group, text edit; `runPlan` rolls back a refused plan; the command path returns a code without mutating |
| Save/reopen preserves stable IDs, layer order, nesting, and asset bytes | **Met** | Round-trip fidelity test over every node kind; asset bytes verified by content hash on open; `[vectr-file]` resave is byte-identical |
| Canvas paint order equals layer-tree order at every moment | **Met** | `buildScene` walks the tree once; tests assert scene order equals tree order after grouping and arranging |
| The spike records total-process, JS, WASM, and GPU memory plus redraw, resize, **zoom**, replacement, and repeated load/unload, with an explicit verdict | **Met (verdict: amended, not met)** | `.ecc/benchmarks/phase-one/summary.json`: working set 817 MiB, private 995 MiB, **GPU 280 MiB**, `wasmBytes` 7.3 MB, `maxHeapBytes` per entry, scenarios `fixture`/`resize`/`replace`/`unload`, leak verdict "retained scene objects returned to zero". **Zoom was missing** and is now recorded in `[vectr-memory]`: 0.25× 7.6 ms · 1× 1.0 ms · 2× 0.6 ms · 4× 0.1 ms |
| Memory behavior on representative **and stress** documents is recorded | **Met, budget undefined** | Representative: 453.5 MiB (`[vectr-file]`). Stress: **792.6 MiB working set** with 1,000 shapes + 48 distinct images (157 KiB of PNG bytes, ~27 MiB decoded), 795.6 MiB after save, 799.8 MiB after reopen, 799.3 MiB after close with **0 decoded images held**. No owner-approved budget exists to test against (see below) |
| Catalog entries and `docs/PROGRESS.md` are updated in the same pull request as each behavior change | **Met** | Every slice PR carried its catalog and progress update |

**The two shortfalls, now closed:**

1. **Zoom had no recorded evidence** in any run, although the criterion names it. `[vectr-memory]`
   now draws the stress scene at four zoom levels and records each time.
2. **The decoded-asset cache was unbounded per asset id.** The epic's own architecture constraint
   says renderer caches must be "derived, bounded, and explicitly disposed", and a session that
   opened several documents would have accumulated their pixels. `EditorRenderer.retainAssets()`
   now releases every decoded image the current document does not need, the canvas calls it whenever
   the asset set changes, and `RenderStats.decodedAssets` makes the bound observable — the packaged
   run asserts it returns to 0 when the document is closed.

**One owner decision is still open, and it is not something I should invent: there is no approved
memory budget.** `docs/DECISIONS.md` records that "the exact budgets need owner approval in the
benchmark", and no approval is on file. The numbers above are therefore recorded against an
undefined target. Measured behavior worth deciding against:

- An empty editor with a small document sits at ~**453 MiB** whole-app working set.
- The stress document (1,000 shapes + 48 images) adds ~**340 MiB**, reaching ~**793 MiB**.
- Closing the document releases the decoded cache (48 → 0 images, registry empty) but the process
  working set does **not** fall back to the baseline within the measured window (~799 MiB): CanvasKit's
  WASM and GPU allocations are not returned to the operating system promptly. A fresh window starts
  clean, which is why this is recorded as a behavior to budget around rather than a leak — the
  leak check in the spike verdict passes, and retained scene objects return to zero.


## Phase 1 — complete

**Product statement, demonstrated on the packaged Windows build: a user can create, edit, save,
reopen, and recover a layered document.**

All six approved slices are merged to `main` — editable shapes (#18), layers and groups (#20),
plain text (#16), images (#17), durable local documents (#19) — on top of the renderer spike (#15,
optimized in #23) and the workspace shell (#28), with the aggregate-inverse command work (#34) that
makes a composed gesture one undo step and a UI conformance pass (#36).

Exit evidence, all produced in this session on `main`:

- `npm run typecheck` clean, `npm run build` clean, `npm test` **119/119**.
- `electron . --smoke=stress` on the production bundle passes **37/37** recorded steps across three
  reports:
  - `[vectr-smoke]` **18/18** — create, select, drag as one history entry, undo/redo, marquee, a
    rejected command, delete with selection pruning, group as one entry, undo-ungroups, text
    creation and one-entry editing, an invalid text style rejected, and a missing font retired.
  - `[vectr-file]` **11/11** — save, dirty-state clearing, an edit after save, reopen restoring the
    layer tree, geometry, text and the image, a byte-identical resave (3208 bytes), a clean
    reopened document, recovery snapshot written, recovery restoring unsaved work, recovery
    cleared, and a memory record of **453.5 MiB whole app** with one image asset.
  - `[vectr-stress]` **8/8** — a real PNG imported and drawn from its asset, undo/redo of the
    placement, an unavailable font reported rather than silently drawn, and **1,004 shapes in 16
    buckets at render p95 1.0–1.3 ms over 60 frames** against the 33 ms interaction target.

Exit criteria from the epic, with where each is proven:

| Criterion | Evidence |
| --- | --- |
| One authoritative versioned document with stable ids and an ordered tree | `DOC-01`; 119 tests; manifest round trip |
| One validated, serializable, undoable command path for every mutation | `DOC-03`; every rejection has a code; `batch`/transaction history |
| Bounded transactional undo/redo, a drag or text edit as one entry | `DOC-03`; the smoke's one-entry steps |
| Layer list, multi-selection, reorder, group/ungroup, nesting, paint order | `DOC-02`/`SEL-03`; the smoke's group steps; paint-order tests |
| Plain text with content, position, size, color, multiline, missing-font behavior | `TYPE-01`; the substitution report in the smoke |
| Images into content-addressed assets that join selection, movement, ordering, history | `IMAGE-01`; the smoke's import/undo/redo/draw steps |
| New/open/save/save-as, manifest plus asset directory, validation, dirty state, failure-safe writes | `DOC-04`; the `[vectr-file]` report and the file tests |
| Crash recovery offered explicitly, discarding the only lossy path | `DOC-04`; one rolling snapshot, tested |
| No JSON-embedded base64 assets and no whole-document undo snapshots | Asserted by test; history stores inverses |
| Memory recorded for a stress document after save, reopen, and close | `[vectr-memory]` 6/6: 792.6 MiB stress working set, 799.8 MiB after reopen, 799.3 MiB after close with 0 decoded images held — see the exit audit above |

Recorded gaps and limitations, so Phase 2 starts from an honest baseline:

- **Platform coverage is Windows only.** macOS and Linux build and launch are still unverified, which
  is why the catalog entries stay `building` rather than `verified`.
- **No GUI automation.** Drag, the inline text editor's overlay, the native dialogs, and the window
  close guard are verified by their pure logic, by the store-level steps, and by construction — not
  by driving the real window.
- Documented divergences from Illustrator remain (`docs/DECISIONS.md`), including read-only
  geometry/stroke fields, no rulers/guides/workspaces, no isolation mode, no duplicate/copy-paste,
  no vector clipping masks or image tracing, no area text or character styles, and Layers thumbnails.
- One editor window and one document at a time; no tabs or multiple documents.
- The recovery snapshot keeps one rolling copy with no merge, so a crash after a long unsaved
  session can lose the state from before that session's last snapshot.
- **The renderer gate is not fully closed.** `PERF-01` stays open with the recorded numbers: the
  frozen 1,000-shape stress document renders at p95 1.0–1.3 ms, but the #25 comparison's
  **10,000 loose primitives** case still misses the 33 ms target at 89.8 ms for CanvasKit
  (and 125.6 ms for the Vello candidate). That is a Phase 2 decision with revisit triggers
  (wasm threads with COOP/COEP, a retained-scene renderer, or a different runtime), not something
  this phase resolved.

Phase 2 inherits a versioned document with stable ids, a single validated command path, a measured
renderer, a working layer tree, and a project format the compiler can read.

## Done

- Documentation-only repository setup.
- Agent rules, planning record, decision log, and GitHub templates prepared.
- Stack-neutral agent roles, hooks, and planning/tracing workflows prepared.
- Agent-first delivery, branch naming, and progress-tracking policies recorded.
- Private GitHub repository created and configured as `origin`; the initial
  governance and planning branches were pushed. Later planning changes are
  currently local and unpushed.
- Master delivery plan revised: core reconstruction first; compiler next; MCP,
  cloud services, and proposal extensions afterward.
- Core architecture constraints for future MCP and built-in-agent support
  recorded before implementation begins.
- IDE work explicitly deferred beyond core parity, compiler, known extras, and
  future owner-selected expansion.
- Mandatory catalog and progress-update rules recorded for every capability
  change and handoff.
- Phase 0 direction approved pending a bounded renderer/memory benchmark:
  Electron + React + TypeScript, Windows-first testing, early macOS/Linux
  launch checks, renderer-independent document/command model, and TSX/Tailwind
  compiler contract.
- Memory efficiency elevated to a product requirement and future release gate.
- Repository stays private until the main Illustrator/compiler project is
  complete; no visibility change is authorized before then.
- Independent architecture review conditionally supports Electron, subject to
  the renderer/memory benchmark; no benchmark measurement or platform launch
  has been completed.
- Parity catalog v1 created with stable capability IDs, status definitions,
  minimum acceptance behavior, compiler support states, and the first proposed
  implementation slice.
- Phase 0 planning, catalog, and the benchmark harness were consolidated into
  `main`; Phase 0 itself remains open until the blocked benchmark produces
  evidence for the Electron/SVG decision.
- Benchmark harness started on `chore/renderer-memory-benchmark`: source test
  and UI production build pass. An initial Electron Builder runtime-packaging
  stall was repaired before the packaged Windows evidence run.
- Packaging was repaired and five packaged Windows synthetic-renderer runs
  completed. They show full-document SVG misses the stress interaction target;
  they do not verify real edited-document save/reopen, undo/redo, or recovery.
- Tauri comparison setup reached Rust, WebView2, Vite, and Cargo dependency
  compilation. It cannot yet produce an executable because the benchmark
  machine has no MSVC `link.exe`; two approved Build Tools installation attempts
  exited without registering Build Tools or installing that linker.
- Phase 0 platform decision completed after independent review: Electron +
  React + TypeScript + Tailwind + Vite is the development baseline; the
  full-document SVG renderer is rejected. CanvasKit/Skia is the next renderer
  candidate and must pass a bounded measured spike before editor work.
- Agent completion rule added: owner review/testing happens only after agents
  complete the approved outcome and their planned validation.
- Issue and pull-request workflow adopted (PR #21): every phase owns an epic
  issue created up front (#1–#14), sub-issues are generated when a phase starts,
  agents choose the phase's pull-request strategy, and the owner reviews, tests,
  and decides every merge. Phase 1 sub-issues #15–#20 are linked to epic #3.
- Tailwind installed as approved; `npm run typecheck` added; the Phase 0 harness
  identity is scheduled to move to the Vectr app identity in slice 2.
- Phase 1 slice 1 delivered (issue #15, branch `feat/canvaskit-renderer-spike`):
  frozen document-shaped fixtures for primitives, text, images, and nested groups
  at empty/representative/stress sizes; a WebGL CanvasKit renderer with retained
  objects, shared content-addressed fixture assets, and explicit disposal; a
  defined interaction methodology; and five packaged runs recorded in
  `.ecc/benchmarks/phase-one/`.
- Bundled Inter (SIL OFL 1.1, license included) because `canvaskit-wasm@0.42`
  exposes only `FontMgr.FromData` and no system font manager.
- Renderer spike verdict: **FAIL** — worst stress interaction p95 99.9 ms against
  the retained 33 ms target, with draw submission alone at 74.6 ms. Leak check
  passed (retained paths/images/paragraphs returned to zero after 10
  build/draw/release cycles); peak whole-app working set 817 MiB, private bytes
  995 MiB, GPU process 280 MiB across four processes. Full numbers and the gate
  definition are in `docs/PARITY_CATALOG.md` ("Renderer evidence (PERF-01)").
- Phase 1 slice 1b delivered (issue #23, branch `enhance/renderer-picture-replay`):
  a recorded-picture draw path (at most 16 Skia pictures over buckets of
  consecutive top-level roots), per-bucket invalidation for edits, cached paints
  with batch eviction, an edit scenario in the suite, per-mode verdicts, and a
  `--directory=`/`--contents=` runner for scoped evidence runs and quick checks.
  Renderer diagnostics now forward to stdout so a failed or hung run is visible.
- Optimization verdict: still **FAIL**, but the worst stress interaction dropped
  from 99.9 ms to 82.2 ms across five packaged runs. Nested groups at 10,000
  leaves now pass (34.8 → 21.4 ms), text at 1,000 nodes 32.2 → 12.4 ms, images
  3.6 → 2.5 ms, 1,000 primitives 7.5 → 7.3 ms. Text at 10,000 nodes is marginal
  (35.0 ms); 10,000 loose primitives remain the failing case. The remaining cost
  is GPU-side per-draw overhead across roughly 20,000 anti-aliased path draws per
  frame, not JS-to-WASM work. Edit cost (re-record one bucket): 1–7 ms at 1,000
  nodes, 22 ms at 10,000 text nodes, 54–61 ms at 10,000 loose primitives. Leak
  check passed in both modes; peak whole-app working set 861 MiB across four
  processes.
- The workflow and renderer stack merged into `main`: #21 (workflow), #22 (slice 1,
  `8c8f72c`), #24 (slice 1b, `325508e`), #26 (slice 1c comparison, `601c32e`), and
  #27 (small-vs-big merge policy plus mandatory self-review, `c0613de`).
- Phase 1 slice 2 delivered (issue #18, PR #30, branch `feat/document-command-core`):
  versioned document model with structural sharing (`src/doc/types.ts`,
  `document.ts`), stable rejection codes (`validate.ts`), one validated command
  path with inverse commands (`commands.ts`), bounded history with single-entry
  drag transactions (`history.ts`), pure hit testing (`hitTest.ts`), a
  paint-order scene builder (`src/render/scene.ts`), the editor renderer on the
  accepted recorded-picture path with per-bucket invalidation
  (`src/render/EditorRenderer.ts`), the editor store with one `dispatch` entry
  point (`src/state/documentStore.ts`), and the editor shell (toolbar, canvas with
  rect/ellipse tools, marquee, drag transactions, zoom/pan, layer list, shortcuts).
- The app identity is now `vectr` / `Vectr` / `com.vectr.app`, the benchmark
  runner targets `Vectr.exe`, and the Phase 1 benchmark harness stays reachable
  with `?benchmark` inside the same app.
- Slice 2 evidence: `electron . --smoke=stress` passes all nine command-path steps
  and measures 1,001 shapes in 16 recorded buckets at **render p95 1.10 ms** over
  60 frames (scene build 4.4 ms), with 48 unit tests passing and clean typecheck
  and build.
- Bugs found and fixed while building the slice: `replaceNode` never matched the
  document root (root-level inserts silently did nothing); `History` used a
  TypeScript parameter property that Node strip-only mode rejects; a locked group
  did not lock its subtree in hit testing; and a PowerShell rewrite of
  `package.json` added a UTF-8 BOM that broke the Vite build.
- Phase 1 slice 2b, the UI shell alignment (issue #28, PR #33, branch
  `feat/ui-shell-alignment`, stacked on #18): the shell is now a modern Illustrator
  rather than a placeholder — menu bar with Illustrator's menu structure
  (`src/app/MenuBar.tsx`, `menuModel.ts`), docked left tool palette with V/M/L and
  original icons (`ToolPalette.tsx`, `icons.tsx`), right panel dock with collapsible
  tabbed groups (`src/app/panels/PanelDock.tsx`), Layers panel with disclosure, eye,
  lock, and a reserved thumbnail slot (`panels/LayersPanel.tsx`), read-only
  Properties, Appearance, and Color panels, status bar, theme tokens
  (`src/styles.css` `@theme` plus `src/app/theme.ts`), one action table shared by
  menus, palette, and keyboard (`src/app/actions.ts`), an Illustrator-default
  shortcut map (`src/app/shortcuts.ts`), pure viewport arithmetic
  (`src/app/viewportOps.ts`), and workspace state split out of the document store
  (`src/state/workspaceStore.ts`) so layout changes stop waking document subscribers.
- Slice 2b evidence: `electron . --smoke=stress` passes all nine command-path steps on
  the new shell and measures 1,001 shapes in 16 recorded buckets at **render p95
  1.10 ms** over 60 frames (scene build 3.5 ms), WebGL; 64 unit tests pass (16 new
  shell tests) with clean typecheck and build.
- Slice 2b bug found and fixed by the new tests: Hide/Lock over several selected nodes
  first shared one transaction, and a transaction keeps only the first inverse, so
  undo restored one layer and left the others hidden. Flag changes now record one
  entry per node, and the aggregate-inverse fix is logged as a follow-up instead of
  changing the command model inside a UI slice.
- Phase 1 slice 2c, the aggregate inverse (issue #34, branch `feat/aggregate-inverse`):
  a transaction may contain many commands and undo/redo as one history entry. New
  `batch` command variant with an atomic fold and an inverse of the step inverses in
  reverse order (`src/doc/commands.ts`), `transactionEntry()` choosing plain, compact,
  or aggregate entries with `peekUndo()`/`peekRedo()` for the Edit menu and tests
  (`src/doc/history.ts`), and multi-object Hide/Lock back to one transaction
  (`src/app/actions.ts`) so they are one undo step as they are in Illustrator.
- Slice 2c evidence: `electron . --smoke=stress` passes 9/9 command-path steps with the
  drag still one entry and 1,001 shapes in 16 buckets at render p95 1.00 ms over 60
  frames (scene build 3.5 ms); 74 unit tests pass (10 new aggregate-inverse tests);
  clean typecheck and build.
- UI conformance pass (branch `enhance/ui-conformance`), after the owner's direction that the
  shell was drifting from Illustrator: Electron's default application menu is removed so the
  window has one menu bar instead of two, Alt+letter opens menus by mnemonic with the letter
  underlined in the title, Escape cancels instead of deselecting (Deselect stays
  Ctrl+Shift+A), panel groups gained Illustrator's flyout menu (the Layers flyout runs the
  object commands), the tool palette's invented corner letter and the status bar's revision
  counter are gone, and panel tabs are sentence case. Sixteen divergences remain live, all of
  them features Vectr does not have yet rather than styling chosen differently.
- Phase 1 slice 3, layers, groups, and ordering (issue #20, branch `feat/layers-groups`,
  PR #37): Group, Ungroup, the four Arrange commands, and Layers-panel drags are plans
  composed from `insertNodes`/`moveNode`/`removeNodes` (`src/app/arrange.ts`,
  `src/app/layerDrag.ts`), so no document command was added and each gesture is one undo step
  through the #34 aggregate inverse. The Layers panel became interactive (drag reorder and
  drop-into-group with Illustrator's before/inside/after targets, Shift range selection,
  double-click/F2 rename, Delete, arrow-key navigation) and both the canvas and a layer row
  gained Illustrator's right-click object menu (`src/app/ContextMenu.tsx`,
  `contextMenus.ts`). Object and Type menus gained a real submenu (Object > Arrange). The
  deferred `locked` validation code now exists and is inherited from ancestors, so a locked
  layer refuses transform, style, move, delete, and drops into it; `isLocked` replaces the
  `invalid-parent` wart recorded in #18.
- Phase 1 slice 4, plain text (issue #16, branch `feat/plain-text`, PR #38): `TextNode` is a
  fourth node kind with content, a stored measured box, font family, size, alignment, and
  leading (`src/doc/types.ts`, `document.ts`), reached through two new commands (`setText`,
  `setTextStyle`) with exact inverses and validation, plus `estimateTextSize` as the pure
  fallback measurement. The renderer loads the bundled Inter face once
  (`Typeface.MakeTypefaceFromData`), caches one Skia font per family/size, measures lines from
  glyph advances, draws multiline text with alignment, and reports any unavailable family as a
  substitution instead of failing silently (`[vectr-font]` on the console,
  `RenderStats.substitutedFonts` in the canvas notice, a warning row in Properties, and a
  packaged smoke step). The Type tool (T) places and edits text in place through a real labelled
  textarea; double-clicking a text object edits it; the Type menu (align L/C/R, size up/down),
  the Properties font-size field, and clickable Color swatches that apply a fill to shapes and
  text all ship with it.
- Phase 1 slice 5, images (issue #17, branch `feat/images`, PR #39): an `ImageNode` holds only
  a content-addressed `assetId` and its box; the bytes live in a runtime asset registry
  (`src/state/assetRegistry.ts`) keyed by `sha256-<hex>`, and the document carries an `AssetRef`
  in its existing `assets` list. Import rules (PNG/JPEG, ≤ 20 MiB, ≤ 40 MP, ≤ 512 assets) run
  before anything is decoded or dispatched and report a reason through a new
  `documentStore.reportError`. `placeImage` inserts the node and registers the asset in one
  undoable step whose inverse removes both as a batch (and leaves a shared asset alone);
  `addAsset`/`removeAsset` cover the other direction and `removeAsset` refuses an asset an image
  still uses. The scene carries the asset id, the renderer decodes once per asset, draws with
  `drawImageRect`, and reports an asset it never received through `RenderStats.missingAssets`.
  `File > Place…` (Ctrl+Shift+P) opens the platform dialog through the preload bridge — the main
  process reads the file — and dropping image files on the canvas places them too.
- Slice 5 evidence: `electron . --smoke=stress` passes **25/25** steps, including `image
  imported` (8×8 pixels, 89 bytes, content key `sha256-ab57fee…`), `image undo removes node and
  asset`, `image redo restores both`, and `image drawn from its asset`, with 1,004 shapes at
  render p95 1.30 ms; 107 unit tests pass (10 new) with clean typecheck and build.
- Bug fix, owner-reported: **the Type tool did nothing.** A real mouse-down ran the browser's default
  focus change after the canvas handler, blurring the inline text editor the same click had just
  opened; its blur committed empty text and the empty-object rule discarded it. Fixed at the source
  (`preventDefault` on the canvas pointer-down for the Text tool) plus a one-shot stray-blur recovery
  in the editor. The gap that let this ship: the text tests covered commands and saving but never the
  interaction, and a first DOM-level test passed misleadingly because `dispatchEvent` does not run
  browser default actions. A packaged `[vectr-text]` report now drives the real canvas, blurs the
  editor the way a real click does, and proves typing works. Evidence: 126 unit tests and 58 packaged
  steps across five reports.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/layers-thumbnails`): Layers rows now
  show **live thumbnails** rendered by the real renderer from its recorded picture (no approximation,
  so a preview cannot disagree with the canvas). Deliberate limits, each asserted in the packaged run:
  top-level layers only, the first 12 rows, and a refusal when a bucket holds several roots rather
  than a preview that would show a layer's neighbours. Evidence: 51 packaged smoke steps across four
  reports, including `layer thumbnail renders a real preview` (144 bytes of PNG), `the thumbnail
  decodes as a 28×28 image`, and `a chunked bucket refuses a misleading thumbnail`.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/layers-panel-actions`): the Layers
  panel gained the foot Illustrator has — New Layer, Duplicate Selection, and Delete Selection —
  reachable from the panel foot, the Layers flyout, and the row context menu. `duplicateSubtree`
  deep-copies with fresh ids while sharing content-addressed image assets, and delete now uses one
  shared locked-aware policy everywhere. Thumbnails followed in their own branch (see the entry above). Evidence: 126 unit tests (5 new) and 48
  packaged smoke steps across four reports.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/unsaved-changes-dialog`): the
  unsaved-changes warning is now Vectr's own modal instead of a native operating-system message box
  (`src/app/shell/UnsavedChangesDialog.tsx` with the copy in `src/app/files/unsavedPrompt.ts`,
  `aria-modal`, focus on Save, Tab kept inside, Escape cancels, buttons disabled while saving), and
  the same dialog now guards **New** and **Open**, which previously discarded unsaved work without
  asking — a real data-loss bug. Cancelling a save keeps the prompt open; discarding on close still
  writes the recovery snapshot first. Evidence: 121 unit tests (2 new) and 45 packaged smoke steps
  across four reports, including two new steps proving the guard raises the prompt and keeps the work.
- Phase 1 slice 6, durable local documents (issue #19, branch `feat/durable-documents`, PR #40):
  the project format (`src/file/format.ts`, `serialize.ts`, `validate.ts`, `atomicWrite.ts`,
  `recovery.ts`) — a `<name>.vectr/` directory with a canonical, byte-stable `manifest.json`, a
  separate `metadata.json`, and content-addressed `assets/<key>.<ext>` files, with no base64 in
  the manifest. `serializeDocument`/`deserializeDocument` are pure and round-trip exactly;
  `verifyAssets` checks presence, byte length, and content hash on open; version, foreign-file,
  JSON, and document-validation failures are refused with a code and never a partial load; saves
  write assets first and rename the manifest into place, so an interrupted save leaves the
  previous project intact, and prune unreferenced assets. New, Open, Save, Save As, and Recover
  Unsaved Work ship with Illustrator's chords, a dirty marker, status-bar state, and a native
  close guard; recovery is one rolling snapshot (30 s while dirty and before unload, no merge,
  newest wins, cleared on save).
- Slice 6 evidence: the packaged `[vectr-file]` run passes **11/11** steps on the real
  filesystem — `save writes a project`, `saving clears the dirty state`, `an edit after save is
  dirty`, `reopen restores the layer tree`, `reopen restores geometry, text, and the image`,
  `a reopened document resaves byte-identically` (3208 bytes), `reopened document is clean`,
  `recovery snapshot is written`, `recovery restores the unsaved work`, `recovery clears after it
  is consumed`, and `memory recorded after save and reopen` (**453.5 MiB** whole app with one image
  asset); 119 unit tests pass (12 new) with clean typecheck and build.
- Repository structure cleanup, on the owner's request (PRs #43 and the `chore/src-app-structure`
  follow-up): the proposal page and the wordmark moved out of the root into `docs/`, generated logs
  were deleted, scratch (`.ecc/tmp/`, `.ecc/issues/`, `tools` build output) is ignored, the missing
  root `README.md` and a `docs/README.md` index were added, an `npm run smoke` script exposes the
  evidence run, and `src/app/` was regrouped by role into `shell/`, `canvas/`, `menus/`, `panels/`,
  `editing/`, `files/`, and `ui/` with the benchmark window moved to `src/bench/`. Nothing was
  renamed and no behavior changed: 99 import specifiers rewritten, identical bundle hash, 119/119
  tests, and 37/37 packaged smoke steps. The audit and the layout decision are in `docs/PLAN.md`
  and `docs/DECISIONS.md`.

## Next

- **Phase 1 is complete** (see the section at the top of this file). Phase 2 now has an ECC-derived,
  dependency-ordered planning set: issues #64-#71 under epic #5 and the proposed plan in
  `docs/PLAN.md`. They are not agent-ready: multi-artboard coordinates, clipboard scope, RGB paint
  scope/initial blend modes, and vector clipping representation need owner decisions before any
  implementation starts. The one carry-over decision is the renderer: `PERF-01` stays open for the
  10,000-loose-primitives case recorded in issue #25.

### Older next-step notes, kept for context

- **Renderer gate amended by measurement (issue #25).** A candidate comparison ran
  end to end with criteria frozen before measurement, five packaged runs per
  candidate, on the same fixtures and protocol:
  - CanvasKit recorded-picture: 1,000 live layers 5.7 ms (pass), 10,000-leaf nested
    groups 19.2 ms (pass), 10,000 loose primitives 89.8 ms (**fail**); peak working
    set 861 MiB with a 271 MiB GPU process.
  - `vello_cpu` 0.3.0 built for wasm32 with SIMD128 (VectorCraft's rasterizer):
    1,000 live layers 8.3 ms (pass), 10,000-leaf groups 39.3 ms (fail), 10,000 loose
    primitives 125.6 ms (**fail**); peak working set 727 MiB; leak-clean.
  - VectorCraft's own native bench on this machine: 37.2 ms for 20,000 simpler
    shapes at 2880×1800 with worker threads (their README claims ~27 ms).
  - Not measured, not claimed: resvg-wasm/tiny-skia and CanvasKit WebGPU.
  - Outcome: no measured candidate meets 33 ms on 10,000 loose always-visible
    primitives, so the gate is **amended, not met**; CanvasKit recorded-picture is
    accepted with published limits and `PERF-01` stays open with revisit triggers.
    Evidence: `.ecc/benchmarks/renderer-comparison/`.

### Superseded next-step notes (everything listed here shipped during Phase 1)

- **Owner action: review and merge the aggregate-inverse pull request** (issue #34):
  a transaction may now contain many commands and undo/redo as one entry, and
  multi-object Hide/Lock are one undo step again. Classified big: it changes the
  command/undo model. Merged already: #21, #22, #24, #26, #27, #29, #31, #32, #30
  (slice 2), #33 (UI shell alignment).
- The UI shell alignment is merged (issue #28, PR #33), so the menu bar, tool palette,
  panel dock, theme tokens, and Illustrator-default shortcut map are the shell Phase 2
  builds into. `UI-01` stays `building` until save/reopen and platform coverage exist
  (#19) and the eighteen live divergences shrink.
- After #34: Phase 1 continues in order: #20 (layers and groups: interactive tree,
  reorder, group/ungroup, rename — composed edits are now one undo step), #16 (plain
  text), #17 (images), #19 (durable local documents, which also retires the missing
  File menu).
- If #34 is declined, the fallback is the #28 behavior: one history entry per node for
  multi-object flag changes, which is correct but diverges from Illustrator.
- **UI direction recorded and enforced (PRs #29 and #31).** Vectr's interface is a
  modern Illustrator (`AGENTS.md`, Product identity; `docs/DECISIONS.md`, 2026-10-14;
  catalog `UI-01`). Interface work must state its Illustrator mapping in its issue and
  pull request, divergence needs a recorded reason, and Adobe or VectorCraft assets,
  screenshots, or branding are never used.
- Issue #28 owns the shell alignment (menu bar, left tool palette, right panel dock,
  theme tokens, Illustrator-default shortcuts) and must land before Phase 2 adds
  tools, so no tool is built twice. Issue #20 must build the Illustrator-style Layers
  panel, docked in the same layout, with per-row visibility and lock.
- After #18 merges, Phase 1 continues in order: #20 (layers and groups), #16 (plain
  text), #17 (images), #19 (durable local documents) — one branch and one pull
  request each, with the UI mapping recorded for the slices that have an interface.
- `PERF-01` revisit triggers: wasm threads with COOP/COEP isolation, Phase 4
  profiling with culling and retained regions on realistic documents, or an
  owner-approved revision of the 10,000-loose-primitive limit.

## Known issues

The shipped product's current limits. Each is either a capability Vectr does not have yet or a
verification gap; none is a silent failure.

**Not built yet**

- Rulers, guides, grids, snapping, Smart Guides, and multiple artboards (`CAN-01`, `CAN-02`;
  Phase 2).
- Direct selection, lasso, anchor-level editing, and pen/Bézier paths (`SEL-01`, `PATH-02`).
- Object transforms — move, scale, rotate, reflect, shear, and numeric X/Y/W/H editing — plus
  align and distribute (`SEL-02`, `SEL-03`). The clipboard is absent: Ctrl+C / Ctrl+X / Ctrl+V
  and Ctrl+D are unbound, so copy, cut, paste, and Illustrator's paste offset do not exist.
  Duplicate does exist — the Layers panel foot, its flyout, the canvas and row context menus, and
  the Control panel's Selection row — but with no Object-menu item and no chord, since
  Illustrator's Ctrl+D is Transform Again.
- Appearance beyond a fill and the Line tool's stroke weight: stroke alignment, caps, joins,
  dashes, opacity, blend modes, gradients, and named swatches (`PAINT-01`–`PAINT-03`,
  `APP-01`). Properties and Appearance therefore report geometry and stroke as read-only values
  rather than offering controls that would change nothing.
- Isolation mode, vector clipping masks, compound paths, and Pathfinder-style booleans
  (`DOC-02`, `APP-02`, `PATH-04`, `BOOL-01`).
- Area text, text on a path, threaded text, and character/paragraph styles (`TYPE-01`–`TYPE-03`).
- Compiled React/Tailwind output itself: `COMP-01` and `COMP-02` are deferred until the core
  parity gate, although the document model is already the compiler's intended input.

**Verification gaps**

- No external GUI automation harness. Interaction evidence comes from `npm run smoke`, which
  drives the real DOM with scripted pointer and key events; native dialogs, true OS-level input,
  and the window close guard are covered by their pure logic and by construction rather than by
  driving the window.
- Platform coverage is Windows only. macOS and Linux build and launch are unverified, which is
  why catalog rows stay `building` rather than `verified`.
- No knowledge graph exists (`graphify-out/graph.json` is absent), so graph-first source
  exploration is unavailable until one is generated.
- The deferred Tauri comparison still cannot build on this machine (no MSVC linker). It is
  non-blocking and its temporary harness sits outside the repository.

**Accepted limits, recorded so they are not mistaken for defects**

- `PERF-01` is amended, not met: the frozen 1,000-shape document renders at p95 1.0–1.3 ms, but
  10,000 loose always-visible primitives run 82–90 ms against the 33 ms gate. Revisit triggers
  are recorded in `docs/PARITY_CATALOG.md`.
- CanvasKit does not return its WASM and GPU allocations promptly, so a session that closes a
  large document sits at its high-water mark until the window restarts. The recorded budgets
  (600 MiB idle, 1,200 MiB stress) are asserted in the packaged `[vectr-memory]` report, and the
  decoded-image cache is bounded and returns to 0 after close.
- Recovery keeps one rolling snapshot with no merge, so a crash after a long unsaved session can
  lose state from before that session's last snapshot.
- One editor window and one document at a time; no tabs.
- Deliberate Illustrator divergences are listed in `docs/DECISIONS.md`, one list per slice that
  added one. The record deliberately does not assert a running total: the counts stated here and
  in the catalog drifted every time a slice closed or opened a difference, so they now point at
  the lists instead of restating a number.
- `.ecc/tmp/*` scratch files and `.ecc/issues/*.md` (issue bodies used for creation) are
  untracked working files.

## UI-01 modern Illustrator shell refinement (2026-10-16, issue #62)

**Merged** as PR [#63](https://github.com/lleoparden/vectr/pull/63) (merge commit `7d849ed`).
The slice gave the existing editor a clearer modern-Illustrator hierarchy — layered chrome,
restrained hover/active/focus states, a quiet tool rail, and visibly separated dock tabs — without
changing the fixed shell geometry or any command behavior, and put a visible **Place image** /
**Link** pair in the Control panel that delegates to the existing embed and linked image flows
instead of pretending images are a persistent drawing tool.

**Evidence at the branch head:** `npm run typecheck`, `npm run build`, `npm test` (145/145), and
`npm run smoke` including the packaged UI steps for both image controls, plus `git diff --check`.

**Recorded verification gap:** normal- and high-DPI Windows desktop visual inspection was **not**
performed — the available UI-automation environment exposed no native desktop window to inspect.
The merge rested on the packaged smoke evidence, and a visual pass at the minimum supported desktop
width (contrast, and the new control pair not clipping) is still outstanding. It is recorded on the
pull request as well, so it is not mistaken for a completed check.

## Width profiles, first version (issue #141)

- **A stroke can vary along its path.** `Stroke.widthProfile` is one multiplier per path anchor; the renderer builds
  an outline from the flattened anchors and the interpolated widths and fills it with the stroke colour, so a taper
  is geometry rather than a brush. Closed paths become an even-odd outer/inner ring.
- **Object ▸ Path ▸ Width Profile** offers **Uniform, Taper Start, Taper End, and Bulge**; each is one
  `setWidthProfile` command with an exact inverse, and the menu greys out unless a single stroked path is selected.
- **Hit testing follows the band**: the hit test interpolates the width along each segment, so a tapered stroke is
  thin to click where it is thin. Unit tests pin both ends.
- **Format v7**: the field is optional, so v1-v6 files open unchanged and an older build refuses v7 rather than
  drawing a uniform stroke.
- **Evidence**: 353 unit tests (trapezoid area 1500 for a 1→2 taper, command values/inverse/refusal, thin and wide
  hit bands) and **159 packaged steps**; the new step applies Bulge to a three-anchor path in the packaged app,
  asserts one multiplier per anchor with the middle at 1, and undoes.
- **Declared limits:** **there is no Width tool** yet - profiles come from presets, not from dragging widths on the
  canvas; curves are flattened for the outline, and stroke alignment (inside/outside) and dashes are not applied
  to a profiled stroke. Those are the remaining #141 items.

## Live shape reshaping (issue #142, final verb)

- **A single parametric shape reshapes instead of scaling.** Dragging a selection handle on one rectangle,
  ellipse, polygon, star, arc, or line now changes its **width and height** (and position) through a new
  «resizeNode» command: the transform's scale stays 1, so stroke weight, dashes, and corner radius are not
  stretched, and the shape is still a live rectangle rather than a scaled one.
- **Rotated or pre-scaled nodes keep the old transform scale.** The frame maths for rotation lives in the scale
  path, and mixing the two would have made a rotated shape jump; that boundary is deliberate and recorded.
- **One undo entry per drag**, because the gesture already runs in a transaction; the command's inverse restores
  width, height, and position exactly.
- **Evidence**: 350 unit tests (the command's values and inverse, refusal of groups and non-positive sizes, the
  tool picking reshape for a live rectangle and falling back to scale for a rotated one) and **158 packaged steps**
  with the existing scale and rotation evidence still green.

**Declared limits:** reshape applies to unrotated, unscaled parametric shapes; corner-radius live widgets remain the
Properties/options field rather than a canvas handle; a compound path's own stroke still outlines only its first
contour. With that, **Phase 5.6 is complete in scope** and #142 closes.



## The stress report is gone (owner request, 2026-10-21)

- **The 1,000-shape stress report no longer runs at the end of the packaged suite.** «runEditorStress» and its call
  in the smoke harness were removed, so the run now logs **six reports (158 steps)** instead of seven: smoke, file,
  text, UI, path, and memory.
- **Memory coverage is unchanged:** the memory report still builds a 1,000-shape document with images, saves,
  reopens and closes it, and checks the 1,200 MiB budget - what was removed is the separate zoom/interaction stress
  pass that ran after it.
- The harness comment now says the stress case was removed on request rather than leaving a dangling flag meaning
  nothing.



## The Offset Path dialog (issue #142)

- **Offset Path now asks for its distance**, the way Illustrator does: a small modal with a number field, an
  Offset button, and Cancel/Escape. The command already took the distance, so the dialog is the only new surface;
  the smoke step drives it end to end - set 20, click Offset, and the copy comes out 140 wide from a 100 square.
- **The dialog's field keeps a draft** so a half-typed number is not clamped mid-keystroke, and Apply runs the
  existing one-undo copy. `applyOffsetPath` is the seam between the dialog and the command.
- **Evidence**: 346 unit tests unchanged and **166 packaged steps**; the offset step now asserts the dialog opens,
  sets a distance through the field, applies, and checks both the copy's size and that the original survived.

With that, **#142 is down to live shape reshaping** (and outlining a compound's own stroke, which the ring code
still reads one contour for).



## Offset Path (issue #142)

- **Object ▸ Path ▸ Offset Path** copies each selected shape's outline at a **fixed 10-unit** distance, leaving the
  original in place and selecting the copies. It goes through the batch command path, so the copies are one undo
  entry.
- **Direction is normalised:** a positive distance grows a closed contour whatever its winding. The first attempt
  offset inward for a clockwise square, which the area test caught (6400 instead of 14400); «offsetRing» now reads
  the contour's signed area and flips the sign itself.
- **Evidence**: 346 unit tests (a line offsets perpendicular by 10; a 100-square offsets to 14400 outward and 6400
  inward) and **166 packaged steps**; the new step offsets a 100×100 rectangle in the packaged app, asserts the copy
  is 120 wide and the original survives, then undoes.
- **Declared limit:** the distance is fixed rather than prompted - Illustrator opens an Offset Path dialog. A
  numeric dialog is the next step here, and the command already takes the distance as a parameter, so only the
  prompt is missing.

Still open on #142: the Offset Path dialog, live shape reshaping, and outlining a compound's own stroke.



## Outline Stroke for closed shapes, as compound rings (issue #142)

- The stroke of a closed shape is a **ring**, so outlining it produces a **compound path**: an outer
  contour and an inner one, drawn with the even-odd rule. «geom/offset.strokeRing» builds both by offsetting the
  closed contour to each side, and it swaps them if the contour's winding made the signs come out backwards -
  the area test caught exactly that.
- **Hit testing follows the hole:** clicking the interior of a 10-wide outlined rectangle misses, clicking the
  band hits. The packaged run proves both, in the app.
- **Evidence**: 344 unit tests (a 100×100 square with a 10-unit stroke gives a ring of area 4000, outer larger
  than inner, degenerate contours refused) and **165 packaged steps**; the two new steps outline a closed
  rectangle in the packaged app, assert the compound ring, and check the hole is not clickable while the band is.

**Still open on #142:** offset path, live shape reshaping, and Outline Stroke on a compound's stroke (the ring
code reads one contour, which a compound would need to extend).



## Compound-aware booleans (issue #142 depth)

- **Compound paths are real operands now.** The curved boolean builder adds every contour of a compound path, and
  it carries the node's fill rule into Skia (an even-odd path for holes). The result is grouped again: contours that
  sit inside a larger one become its holes, so a boolean on a ring comes back as a ring, not as two filled paths.
- **Nesting probes centroids, not first vertices.** A hole's first vertex lies on its own boundary, and a ray cast
  from a boundary point is ambiguous; the centroid is unambiguously inside. That change is why the packaged
  intersect stopped producing a single contour.
- **Evidence**: 342 unit tests (a compound path survives an intersect with its hole, areas within 1% and 2%; the
  nesting helper puts a hole in its container and keeps disjoint contours apart) and **163 packaged steps**; the
  new step intersects a compound made in the app with a cover rectangle and asserts the result is still a compound,
  then releases it back to two paths.

Remaining on #142: **offset path**, **live shape reshaping**, and Outline Stroke for closed shapes (which now has
the compound output it needs but still refuses them).



## Compound paths, and format v6 (issue #142)

- **A path can hold several closed contours.** «PathNode.subpaths» is an optional list; the renderer builds every
  contour into one Skia path, so with the even-odd rule the inner contours are holes. Hit testing counts parity for
  evenodd and any covering contour for nonzero, so a click inside a hole misses and a click on the ring hits.
- **Make / Release Compound Path** on Illustrator's chords (Ctrl+8, Ctrl+Alt+8): Make turns the selected leaves
  into one path (their outlines become contours, so a curve's flattening applies), Release gives each contour its
  own path. Both are one undoable batch, and the menu items grey out when the selection cannot use them.
- **Format v6**: «subpaths» is optional, so v1-v5 files open unchanged; the version list is now 1-6 in both the
  document validator and the serializer.
- **Evidence**: 340 unit tests (a compound validates, format is 6, a click in the hole misses while the ring hits,
  an invalid contour is refused, contours survive a clone) and **162 packaged steps**; the new steps make a
  compound from two nested rectangles in the packaged app, assert one path with two contours, check the hole is not
  clickable, release back to two paths, and undo.

**Declared limits:** compound contours are flattened when made from non-path shapes (their outlines are polygons),
and booleans, Live Paint, and Outline Stroke still look only at the first contour; making those contour-aware is the
next depth item. Offset path and live shape reshaping remain open on #142.



## Outline Stroke (issue #142, second verb)

- **Object ▸ Path ▸ Outline Stroke** turns an open shape's stroke into a filled path: the polyline is offset to
  both sides with mitered corners and flat caps, the outline is closed, and the shape is replaced in one undoable
  batch. The outline keeps the stroke's colour as its fill.
- **Availability does not lie:** the action is enabled only when the selection contains an open shape with a
  positive stroke width, so the menu greys out where it would do nothing.
- **Declared limits:** **open paths only.** A closed path's stroke is a ring, which needs a hole; compound paths
  are not built yet, so outlining a closed shape is refused rather than filling the wrong region. Round and square
  caps are not modelled (flat caps), and curves are flattened by the caller before offsetting.
- **Evidence**: 336 unit tests (a straight line becomes a 1000-area rectangle, an L-shaped stroke covers both legs,
  duplicate points collapse, zero width returns nothing) and **159 packaged steps**; the new step inserts an open
  stroked path, outlines it in the packaged app, asserts the filled outline exists with the stroke's colour and the
  original is gone, and undoes.

Still open on #142: compound paths, offset path, live shape reshaping.



## Live Paint Bucket (issue #140, finished in scope)

- **The fifteenth tool** on Illustrator's **K**: clicking inside an arrangement fills exactly the region under
  the pointer with the current creation fill, as its own editable path on top, while the shapes underneath stay
  untouched. The regions come from the Divide engine, so the bucket paints the same faces the panel's Divide
  produces.
- **Declared limits:** only the bucket ships - painting **edges** and a live-paint *group* are not built, and each
  painted region becomes a separate path rather than a member of one live-paint group. Faces are polygonal because
  Divide is. These are recorded in the catalog rather than implied away.
- **Evidence**: 333 unit tests (the tool hands the scene point to the host; the touch/region helpers) and
  **158 packaged steps**; the new step draws two overlapping rectangles, presses **K**, clicks the overlap, and
  asserts exactly one painted path exists while both originals survive - then undoes.

With that, every capability named in Phase 5.4 exists in some form: the four boolean modes (curve-preserving),
Divide, the Pathfinder panel, region-based Shape Builder, and the Live Paint bucket. What remains is depth, not
existence, and it is listed in the catalog.



## Region-based Shape Builder (issue #140, sixth part)

- **The drag now selects regions, not whole shapes.** The crossed objects are divided into their faces by the same
  engine as **Divide**, the faces the drag path comes within six screen pixels of are collected, and:
  - without Alt they are **united into one path**, with every untouched face left as its own path;
  - with Alt the touched faces are **removed**, and the rest survives.
- The tool records the drag path (scene points, de-duplicated) and converts the tolerance from screen pixels
  through the zoom, so the gesture means the same thing at any magnification.
- **Evidence**: 332 unit tests (a face is touched within tolerance and not outside it; centroid; single-shape
  regions are allowed and cancel leaves nothing) and **157 packaged steps**; the packaged Shape Builder step now
  runs through the region pipeline - divide, touch, union - and still replaces two rectangles with one path.
- **Honest gap:** the "untouched faces survive as separate paths" branch has unit coverage for the touch test but
  **no packaged step**; the attempt to drive it in the app landed outside the shapes because the panel had changed
  the canvas layout, and rather than keep a flaky step the packaged evidence was kept to the branch that is
  reliable. Recorded here and in the catalog.

Still open on #140: Live Paint. Region segmentation is drag-path based (a swept area), not Illustrator's exact
per-region click model, and its faces are polygonal because they come from Divide.



## Simplify (issue #142 area, first path cleanup verb)

- **Object ▸ Path ▸ Simplify** replaces a path's anchors with a Ramer-Douglas-Peucker simplification of its
  flattened outline, at a one-unit tolerance. Corners that carry real shape survive; sampled points that lie on a
  line between their neighbours do not. One command, one undo entry, and the previous anchors come back exactly.
- **Honest note:** simplify runs on the *open* polyline, because RDP has no closing segment. A coarsely drawn
  polygon (a 12-gon) keeps all its corners - correctly, they are not redundant - while a densely sampled curve
  loses its sampled points, which is the case the verb exists for.
- **Evidence**: 331 unit tests (collinear points collapse, a real corner survives, the command reduces a 72-point
  circle and its inverse restores the count) and **157 packaged steps**; the new step inserts a 60-point circle,
  simplifies it in the packaged app, asserts the anchor count fell, and undoes.

Still open from Phase 5: Live Paint and Shape Builder region segmentation (#140), width profiles (#141), and
compound paths, offset, outline stroke, live shapes (#142).



## Curve-preserving booleans (issue #140, fifth part)

- **Unite, Intersect, Subtract, and Exclude keep their curves.** The renderer now builds each selected shape as a
  scene-space Skia path with real cubics (paths from their anchors and handles, ellipses as four cubics, rounded
  rectangles as arcs, polygons and stars as lines), combines them with path ops, and reads the result back through
  «toCmds» as anchors with handles. «booleanShapesCurved» is the same seam Pathfinder already used, so the action
  did not grow a second code path.
- **Divide stays flattened on purpose**: it needs a finite set of polygons to trim, and its faces are a
  topological split rather than an outline. That is stated in its own note.
- **Evidence**: 328 unit tests — two circles of radius 50 overlapping by half intersect to 3070.9 against an
  analytic 3070.9 (within 1%), the union matches the analytic 12637, and the result contains nonzero handles,
  proving the curves survived — and **156 packaged steps**; the new step unites two ellipses in the packaged app
  and asserts the result path carries smooth handles.

Still open on #140: Live Paint and Shape Builder region segmentation.



## Divide (issue #140, fourth part)

- **Divide** splits the selected shapes into non-overlapping faces: each new shape is intersected with every
  face already produced, the covered part of that face is trimmed away, and what remains of the new shape is
  added. Slivers below a hundredth of a square unit are dropped so an axis-aligned curve does not become a layer.
- Reachable from **Object ▸ Pathfinder** and as a fifth button in the **Pathfinder panel**.
- **Evidence**: 327 unit tests — two half-overlapping squares divide into faces of 2500, 7500, and 7500, whose sum
  is the union's 17500 exactly — and **155 packaged steps**; the new step selects the two rectangles in the
  packaged app, clicks Divide, gets three paths, and undoes back to two. The first divide run returned
  2500/7500/10000, which is how the overwrite bug in the face list was caught.
- **Declaration:** results are flattened like the other modes (rounded corners at eight steps, ellipses at 64
  points, curves at 0.25 units), and Divide is pairwise over the selection rather than a Live Paint model.

Still open on #140: Live Paint, Shape Builder region segmentation, and curve-preserving results.



## Shape Builder (issue #140, third part)

- **A fourteenth tool** on Illustrator's **Shift+M**: drag across objects and they are combined with the tool
  itself (Alt subtracts the crossed objects from the rest). The drag samples the hit test every four screen
  pixels, so a thin shape cannot slip between samples, and the marquee shows what the gesture is covering.
- **Same boolean core as Pathfinder**: the gathered ids go through «pathfinderOn», so the result is one path per
  subject, one undo entry, and the same declared flattening limits.
- **Declared limit:** this is a drag-based Shape Builder, not Illustrator's region segmentation - it merges what
  you drag across rather than detecting separately clickable regions. Recorded in the catalog.
- **Evidence**: 326 unit tests (a drag across two objects unites, Alt subtracts, one object does nothing, a
  repeated shape is collected once, cancel clears) and **154 packaged steps**; the new step selects the tool
  from the palette, drags across two rectangles, and asserts one path replaced both.

Still open on #140: Divide/Live Paint, region segmentation, and curve-preserving results.



## The Pathfinder panel (issue #140, second part)

- **A real panel**, docked with Align and Transform and reachable from the Window menu: Unite, Intersect,
  Subtract, and Exclude as buttons with their rules as tooltips. The buttons are disabled below two selected
  objects, because the commands refuse that case too.
- **Evidence**: 322 unit tests unchanged, and **153 packaged steps**; the pathfinder step now opens the panel,
  asserts its Unite button is enabled, clicks it, and then checks the single 150×150 path and the undo back to
  two rectangles. The first run of that step failed with "panel missing", which is how the missing «case
  'pathfinder'» in the dock switch was caught - the panel registered but the body did not render.

Still open on #140: Shape Builder, Divide, and curve-preserving boolean results.



## Pathfinder: unite, intersect, subtract, exclude (issue #140, first part)

- **Skia's own path ops do the clipping** («src/render/boolean.ts»), so a union cannot disagree with what the
  renderer draws. Inputs are the selected shapes' outlines flattened to polygons at the document tolerance
  (rectangles keep their rounded corners sampled at eight steps, ellipses at 64 points, curve paths at 0.25
  units); the result is read back with «toCmds» as scene-space polygons. **Results are polygonal**, and that
  limitation is stated rather than hidden — curves are sampled, not preserved.
- **Exclude is built from two differences and a union** because CanvasKit's XOR returned the full areas in a
  probe; the area tests caught it (20000 instead of 15000) before it shipped.
- **One command path**: the action computes polygons in the renderer, then dispatches one «batch» of
  insertNodes plus removeNodes, so a Pathfinder result is one undo entry and the originals come back exactly.
- **Object ▸ Pathfinder** exposes Unite, Intersect, Subtract, and Exclude.
- **Evidence**: 322 unit tests — a Node CanvasKit test asserts the area of every mode on two squares overlapping
  by half (17500 / 2500 / 7500 / 15000), disjoint subpaths, single-input passthrough, plus the polygon primitives
  (shoelace area, winding, curved-path area within 1%) — and **152 packaged steps**; the new step unites two
  rectangles into one 150×150 path and undoes back to both originals.

Still open on #140: the **Pathfinder panel** (the menu is the only UI entry), Shape Builder, and preserving
curves instead of flattening them.



## Multi-anchor selection and Average close Phase 5.3 (issue #139, 2026-10-20)

- **Shift-click picks more than one anchor.** «workspaceStore.anchorSelection» holds the set, the overlay fills
  every picked anchor, and clearing happens whenever the tool, node, or selection stops being one path.
- **Arrow nudging moves the whole picked set**, one «setPathAnchors» command per press.
- **Average** («averagePathAnchors») moves the picked anchors to their mean point in one undoable command,
  refuses fewer than two, and leaves the rest of the curve alone. It is reachable from **Object ▸ Path**.
- **Add / Delete / Convert now act on the set**: delete removes every picked anchor the path can lose, convert
  changes all of them, in one undo entry each.
- **Evidence**: 315 unit tests (multi-anchor nudge, the average command's mean and inverse, refusal of a single
  anchor) and 150 packaged steps.

Phase 5.3 is complete: paths can be drawn, reshaped, joined, and their anchors selected, nudged, added,
deleted, converted, and averaged.



## Join, and the Object Path menu (issue #139, third part)

- **Join Paths** («joinPaths»): two selected top-level open paths merge at their nearest endpoints, the second
  path's anchors converted into the first's local box (rotation and scale included), the joining endpoints
  becoming one anchor. One undo entry restores both paths and the first path's anchors exactly.
- **Object ▸ Path** now exposes Add Anchor Point, Delete Anchor Point, Convert to Smooth, Convert to Corner, and
  Join Paths (Ctrl+J), all acting on the anchor the white arrow picked. This closes the "dead verbs" gap: the
  commands are reachable from the menu, the display, and the keyboard, not only from tests.
- **Evidence**: 314 unit tests (join merges and inverts; join refuses closed paths; the add/remove/convert
  inverses from the previous part) and 150 packaged steps, all green.

Still open on #139: **average** (it needs multi-anchor selection, which the editor does not have yet) and a
packaged step that drives the new menu entries.



## Anchor selection and arrow nudging (issue #139, second part)

- **An anchor can be picked.** Direct Selection records the anchor it grabs in «workspaceStore.activeAnchor»;
  the overlay draws that anchor filled in the brand rose, and the state is cleared when the tool, node, or
  selection stops being one path.
- **Arrow keys nudge the picked anchor**, not the object: one «setPathAnchors» command per press (1 unit, 10 with
  Shift), so undo is one entry. With no active anchor the arrows keep nudging the selection as before.
- **Evidence**: 312 unit tests (a pure «nudgedAnchor» test that handles stay relative) and **150 packaged steps**;
  the new step presses ArrowRight after dragging an anchor and asserts the anchor, not the object, moved.

Still open on #139: join, average, and the menu/shortcut entry for add/delete/convert.



## Phase 5.3, first part: anchor editing (issue #139, 2026-10-20)

A selected path can now be reshaped by its own points.

- **Anchor overlay** («AnchorOverlay.tsx»): squares for corner anchors, circles for smooth ones, a line
  with a square at each end for the handles, drawn only for a single selected path. Positions come from
  «doc/pathEdit.ts», the same local→scene maths the hit test uses.
- **Direct Selection edits before it selects**: a press within six screen pixels of a handle drags that
  handle (mirroring the other unless Alt is held), within six of an anchor moves the anchor, and anywhere
  else keeps the old behaviour. The whole drag is one «setPathAnchors» transaction and one undo entry.
- **Anchor commands**: «addPathAnchor» (splits a segment at t with De Casteljau, so the curve does not
  change shape), «removePathAnchor», and «convertPathAnchor» (corner clears handles; smooth derives mirrored
  handles from the neighbouring anchors). All three return a «setPathAnchors» inverse that restores the
  previous anchors exactly.
- **Evidence**: 8 new tests (scene↔local under rotation and scale, anchor and handle picking with tolerance,
  mirrored and Alt-broken handles, the three commands with their inverses, locked refusal) — **311/311** in
  the suite — and three packaged steps: selecting a path shows its anchors, dragging one reshapes it, and undo
  restores it. The packaged run is **149 steps**.

**Still open on #139:** join and average, the menu and shortcut entries for add/delete/convert, and arrow-key
nudging of a selected anchor. The issue stays open rather than claiming the slice finished.



## Phase 5.2: the Pen tool (issue #138, 2026-10-20)

A path can now be drawn by pointer, not only created by code.

- **«src/tools/pen.ts»**: a click places a corner anchor, a press-and-drag places a smooth one whose
  handles mirror the drag, clicking the first anchor (within eight scene units) closes the path, Enter
  finishes it open, and Escape abandons the draft. Nothing is written to the document until the path is
  finished, so a whole curve is **one undo entry** and an abandoned draft leaves no trace.
- **The preview** («PathPreview.tsx») draws the anchors, the smooth anchors' handles, and a rubber band
  from the last anchor to the pointer, using the same cubic segments the renderer records.
- **The palette and the bar**: the Pen keeps Illustrator's **P** key and its own slot, and the tool options
  bar explains the gesture instead of falling through to another tool's model.
- **The tool contract** gained «setPenDraft»/«commitPenPath» on the host and an optional «finish» on a tool,
  so Escape and Enter reach the state machine through the canvas rather than a store.
- **Evidence**: 8 new unit tests (click, drag handles, close, the close radius, Enter, Enter with one anchor,
  Escape, rubber band) — **303/303** in the suite — and two packaged steps: the Pen draws a three-anchor curve
  and finishes it with Enter, and Escape leaves the document untouched. The packaged run is **146 steps**.

Verified visually with the driven packaged app: the curve renders, is selected after committing, and
Properties reads «Kind path» with its frame and anchors.



## Phase 5.1: the Bézier path node and format v5 (issue #137, 2026-10-20)

The document can now hold a curve, and the file format says so.

- **«PathNode»**: anchors with in/out handles **relative to their point** (so moving an anchor moves its
  handles), open or closed, and a «nonzero»/«evenodd» fill rule. Anchors live in the node's local box; width and
  height come from the flattened curve, so the frame includes the handles' reach.
- **«src/geom/path.ts»**: cubic evaluation, an adaptive De Casteljau flattener with an explicit tolerance
  (0.25 units), path bounds, and point-to-polyline distance. Pure L0, used by hit testing and by the tests.
- **Format version 5**, with 1-4 still opening. No migration: an old file simply has no path nodes.
- **«setPathAnchors»** edits anchors, closure, and fill rule in one validated command with an exact inverse; a
  locked path is refused with «locked», a malformed anchor with «non-finite».
- **Hit testing**: a closed path is hit by its fill, any path by its stroke within half its width plus the
  three-pixel slack the other shapes use.
- **Renderer**: a path becomes a Skia «Path» with real «cubicTo» segments and the node's fill type.
- **Evidence**: 15 new tests (flattening within tolerance, bounds including curve reach, fill and stroke hits,
  normalisation, validation, the command's inverse, and a save/reopen round trip) — **295/295** in the suite —
  plus a new packaged step: the file report saves a curve, reopens it, and asserts its three anchors and its
  evenodd rule. The packaged run is now **144 steps** across seven reports, all green.

No UI yet: the Pen tool is 5.2 and anchor editing is 5.3, so the path exists in the model, the file, the
renderer, and hit testing before anything draws one by pointer.



## 0.4.1 ships the fixes (2026-10-20)

The 0.4.0 installer was built before #156 and #143 landed, so it still had the invisible-gradient bug. A patch
release, **0.4.1**, is the honest fix: same phase, new immutable tag, its own installer built from the commit
that contains the repairs. «docs/RELEASES.md» now opens with what the patch changed, and the README and site
name 0.4.1.



## The kit's leftover class constants are gone (issue #143, 2026-10-20)

Four files carried class constants that the component-kit conversion left declared but unused:
`SEGMENT_CLASS` and `ACTION_CLASS` in the tool options bar, `TITLE_CLASS`, `ITEM_CLASS`, and
`PANEL_CLASS` in the menu bar, `PANEL_CLASS` and `ITEM_CLASS` in the context menu, and `toggleClass`
in a layer row. They were dead code, not behaviour - but styling that lives in a panel instead of the
component is what the UI rule exists to stop, and an unread constant is what gets copied next time.
All are deleted, along with an unused `isLightColor` import in the colour panel. Typecheck, **280/280**
tests, and the build are clean; no behaviour changed.



## A gradient no longer hides the shape (issue #156, 2026-10-20)

Reproduced with a driven packaged app (draw a rectangle, open Properties, switch Linear gradient on): the
rectangle became an empty outline. Two independent defects were behind it.

1. **The bucket signature ignored gradients.** «signatureOf» in the renderer listed geometry and the solid fill
   but not «gradient», «blendMode», «cornerRadius», the point-based kind parameters, or the text metrics after a
   kind change. Switching a fill to a gradient therefore never re-recorded the picture, so the canvas kept drawing
   the stale one.
2. **Shader colours were passed with an out-of-range alpha.** CanvasKit's «Color(r, g, b, a)» returns RGB divided
   by 255 but leaves **alpha at 0-255**, while «MakeLinearGradient»/«MakeRadialGradient» want all four channels in
   0-1. Every stop therefore painted clamped - white on a white page - which reads as an invisible shape. Node
   probes confirmed it: the same shader painted a solid white rectangle instead of a gradient.

**The fix:** «src/render/shaders.ts» builds normalised «Float32Array» colours, and both gradient paint paths use
it; the signature moved to the pure «src/render/signature.ts» and now covers every pixel-affecting field. A
regression test renders nothing but asserts the contract: shader channels are in 0-1, and a gradient, blend mode,
corner radius, opacity, or text change alters the signature.

**Verified:** the driven packaged run now shows the blue-to-black gradient (before: empty outline); **280/280
tests**, layer check, build, and **143 packaged steps** across seven reports. The packaged run also exposed a
strict-float flake in the ellipse Shift assertion («width === height» differing by ~1e-13); it now uses a
sub-pixel tolerance.



## The release page is a download menu (2026-10-18)

- **Releases are normal releases, not GitHub pre-releases.** A pre-release is hidden from the repository sidebar,
  which is where someone looks for a download; "alpha" now lives in the title and the notes instead.
- **The notes are download-first.** A download badge that links straight at the installer asset, a paragraph on
  what the phase changed, then the install steps, the known limits, and the evidence inside collapsed details
  blocks - extra information underneath the download rather than a wall of text above it.
- **One asset: the installer.** The workflow uploads only «Vectr-<version>-Setup.exe»; GitHub's own source archives
  are generated by the platform and cannot be removed, and no blockmap or unpacked build is attached.
- **«v0.4.0» is republished in that form** - normal, latest, titled «Vectr: v0.4.0» - from the same immutable tag.



## Versioned pre-releases replace the moving tag (2026-10-18)

The rolling «alpha» tag was the wrong shape, and the owner was right to question it. A GitHub release is always
backed by a tag; the problem was that ours **moved**, which broke the promises a download makes.

- **One version per phase, «v0.<phase>.0».** The tag is created on the commit its installer was built from and is
  **never moved**. Re-running the workflow for an existing version edits notes or re-attaches a missing installer;
  it never recreates the tag.
- **Old installers stay downloadable.** A version exists to be reproducible; pruning a phase's build defeats it.
- **The workflow decides with facts**: a new version builds, an existing version without an installer builds, a
  manual «rebuild» builds, otherwise it only refreshes notes. It is triggered by changes to «docs/RELEASES.md»,
  «package.json», or the workflow itself.
- **The number agrees in three places**: «package.json» «0.4.0», the tag «v0.4.0», and the installer
  «Vectr-0.4.0-Setup.exe»; the README, the site, and the release title say the same number.
- **Migrated:** the «alpha» release and tag are deleted, and «v0.4.0» is created from the same commit with the
  same installer.



## A Windows installer, published with the release (2026-10-18)

- **`npm run package:win` builds `Vectr-0.4.0-Setup.exe`** (NSIS, x64, per-user, ~96 MB, unsigned) through
  electron-builder. The build config now carries the installer target and its options instead of the benchmark's
  `dir` target alone.
- **The alpha workflow builds and attaches it.** It runs on `windows-latest`, and it rebuilds the installer only
  when a merge changes `docs/RELEASES.md` - the phase-close signal - or when dispatched by hand. The release is
  now **edited** rather than deleted and recreated, so its assets survive a notes refresh, and exactly one
  `Setup.exe` is kept: older ones are pruned before the new one is uploaded.
- **The version scheme is `0.<phase>.0`**: `0.4.0` at the close of Phase 4, bumped with the notes at each phase.
- **The rule is in `AGENTS.md`**: at phase close, bump the version, update the notes (which rebuilds the
  installer), regenerate the screenshot with `npx electron . --screenshot=site/screenshot.png`, and update the
  site's feature list. The installer, the notes, the site, and `docs/PROGRESS.md` must agree before a phase closes.



## The rose palette, a fixed site, and a screenshot harness (2026-10-18)

- **The brand palette is applied and documented.** Charcoal `#1B1B1F` for the chrome, `#242428` for panels, rose-vale
  `#A94A4A` for buttons and selection, rose-light `#E07C7B` for links and focus, rose-deep `#8B3A3A` for hover and
  pressed states, off-white `#F3EEE8` for text. The six roles live in `src/styles.css` as `@theme` tokens, with
  `--color-accent-deep` and `--color-accent-light` added, and the canvas pasteboard now clears to the same charcoal.
  The rule is in `AGENTS.md`: a component uses token classes, never a hex.
- **The website is repaired.** `site/index.html` carried conflict markers from a stashed change; the owner's side is
  kept - their new layout, the brand SVG logo, the hero, the feature sections, the code sample, and the fonts - and
  the stale upstream head is dropped. The page structure is balanced again (one html, head, and body, each closed).
- **The site screenshot is current.** A development harness flag, `--screenshot=path`, renders the editor in a fresh
  profile and captures the window, so the image can be regenerated whenever the interface changes. The site image
  was stale and showed the old purple accent; it now shows the rose palette.
- **Two files had the wrong format.** `vectr.png` (root and site) were JPEG bytes with a `.png` extension, which
  some viewers refuse; both are true PNGs now.
- **A brand-value module** (`src/app/ui/brand.ts`) carries the six colours for the canvas overlays that cannot read
  CSS variables; the shape preview's stroke uses the rose-light token now instead of a stray violet.



## A contribution guide (2026-10-18)

`CONTRIBUTING.md` now exists at the root, where GitHub surfaces it when someone opens an issue or a pull request.
It covers the ways to contribute, the setup and the scripts (including the `ELECTRON_RUN_AS_NODE` caveat), the
branch and commit rules, the layer and component-kit rules in plain language, the six questions a pull request
owes, what counts as evidence (real hit testing, not events fired at the canvas), the documentation and release
gates, how to report a good bug, the style expectations, and the provenance rules - MIT for contributions, no
Adobe assets or source, no VectorCraft source or branding.

The README's Contributing section now points at the guide first and at `AGENTS.md` as the binding rulebook, and
the documentation index lists it.



## Public repository, live site, and a rolling alpha release (2026-10-18)

- **The repository is public.** GitHub Pages refused the private repository's plan; making it public was the
  owner's decision and it unblocked both the site and the release workflow.
- **The site is live at <https://lleoparden.github.io/vectr/>** - Pages is enabled with the workflow source and
  the first deployment returned HTTP 200.
- **A rolling alpha pre-release** now exists at the `alpha` tag, republished automatically on every merge to
  `main` from `docs/RELEASES.md` by `.github/workflows/alpha-release.yml`. The tag is the one tag allowed to
  move; it always points at `main`.
- **The rule is in `AGENTS.md`**: a phase is not closed until `docs/PROGRESS.md`, `docs/RELEASES.md`, and the
  site agree, and the phase's final slice carries the release-notes update.



## Repository hygiene, and Phase 5 planned (2026-10-18)

- **The README is rewritten** for where the product actually is: Phase 4 complete, the layer table, the
  component kit, the real commands and their current numbers, the roadmap as it stands, and a licence.
- **MIT licence added** (`LICENSE`, and `package.json` carries it), with a trademark note about Adobe and a
  statement that VectorCraft is behavioural reference only.
- **A project site** in `site/` (one static page, no build step, the logo included) published by
  `.github/workflows/pages.yml` on every change to `site/`. It links the source, roadmap, audit, and progress.
- **Branch cleanup**: 73 merged remote branches deleted; `origin` now carries `main` alone. Three local branches
  that are genuinely unmerged are kept.
- **Phase 5 planned and issued**: the epic is #6, and the six slices are #137 (path node and format v5), #138
  (pen), #139 (anchor editing), #140 (Pathfinder and Shape Builder), #141 (width profiles) and #142 (compound
  paths, offset, live shapes), each with a plan, boundaries, acceptance, evidence, and risks. `docs/PLAN.md` now
  carries that table.

**Sweep result before planning:** typecheck clean, 272/272 tests, layer check green, build clean, packaged run
143 steps. No leftover raw controls outside the kit, no TODOs or FIXMEs in source, and the only stale document
claims (the README's "Phase 1 complete", the catalog's Align/Transform panel note) are corrected in this change.



## UI component kit, final pass - zero hand-written controls outside the kit (2026-10-18, closes #133)

The last pass took the menus, the palette, the options bar, and the dialogs, and then tightened the standard to
"anything, anywhere".

- **`Menu`** is the menu kit: a surface, a row (label, chord, disabled, popup state, trailing element, ref, tab
  index, keyboard handler), a title with the underlined mnemonic, a separator, and the dialog backdrop. The menu
  bar, the panel flyouts, the palette flyouts, and the canvas context menu all compose it, and their keyboard
  navigation stayed exactly where it was.
- **`ToolSlot`** holds the palette's three controls: the square slot with its active state, the flyout corner, and
  the member row inside the flyout.
- **`SegmentButton`** is the options bar's chip, used by the shape switch, the toggles, and the action buttons.
- **The options bar's numeric fields are `NumberField`**, so the bar's shape parameters are scrub-able and accept
  arithmetic like every other number in the product; the Preferences interval joined it too.
- **The standards test now fails on any raw `<button>` or `type="number"` outside `components/`**, across the whole
  interface (the benchmark and smoke harnesses are excluded because they build their own minimal DOM).

**A regression the packaged run caught:** replacing the options bar's number inputs made two harness selectors
stale - they looked for `input[type="number"]` - so the polygon, star, arc, rounded-rectangle, line, and Type
steps failed with "the field was not rendered". The product was right and the test was looking for the old
control; the harness now finds `input[role="spinbutton"]`. Behaviour afterwards: **272/272 tests**, layer check on
116 files, clean typecheck and build, packaged run **143 steps across seven reports**.

**The cleanup is complete:** no panel, dialog, toolbar, palette, or menu hand-writes a button or a number input.
Issue #133 closes.



## UI component kit, second pass (2026-10-18, issue #133)

The first pass unified the button, the empty state, and the field primitives. This pass takes the rest of the
panels and the dock.

- **`RowControl`** is the one row-sized icon control: the Layers panel's locate pointer, disclosure triangle, eye,
  and lock were four spellings of it, differing only in which state attribute they expose (`pressed`,
  `expanded`, `accent`).
- **`ListItem`** is the one list-row button: a layer name and a named swatch are the same idea, so they share one
  component with a data map for the selectors that tests and drag handlers rely on.
- **`SwatchTile`** is the one colour tile: the Color panel's palette and the colour popover's swatches were the
  same control written twice, including the tick that picks a readable colour for it.
- **`Tab`** is the one panel tab, with selected and expanded states and the title that says what a click will do.
- **`Button`** absorbed the remaining odds and ends: the dock's collapse control, the status bar's zoom readout,
  the About and Preferences close buttons, the popover's Done, and the swatch remove button.
- **The standards test widened** to ten converted files - six panels and four shell files - and now requires every
  kit primitive to exist.

**Behaviour is unchanged, measured:** 271/271 tests, layer check on 113 files, clean typecheck and build, and the
packaged run **the same 143 steps across seven reports**, dialogs and layers panel included.

**What is left:** `src/app/shell/ToolOptionsBar.tsx (6) · src/app/shell/MenuBar.tsx (4) · src/app/shell/ToolPalette.tsx (3) · src/app/shell/PanelFlyout.tsx (2) · src/app/canvas/ContextMenu.tsx (1) · src/app/shell/CrashRecoveryDialog.tsx (1)` - 17 raw buttons across six files, and each is a concept the kit does not have
yet: menu titles and their items (`MenuButton` across MenuBar, PanelFlyout, ContextMenu), the palette's slot
(`ToolSlot`), the colour field's trigger, and the two full-screen dismiss backdrops, which are deliberately not
button-shaped controls. Issue #133 stays open with that list.



## UI component kit, first pass (2026-10-18, issue #133)

The owner's rule is in `AGENTS.md`: one component per concept, in `src/app/ui/components/`, with variants as
parameters, and a second raw `<button>` in a panel is a review finding.

- **The folder exists** and the field primitives moved into it (`components/fields.tsx`); every importer was
  updated, and a test fails if anyone imports the retired `ui/fields.tsx` again.
- **One button** (`components/Button.tsx`): variants `panel`, `primary`, `quiet`, `danger`, `icon`, `dialog`; sizes
  `xs`/`sm`/`md`; an optional icon, a pressed state, row alignment, a block mode, and pass-through `data` and
  `ref` so dialogs adopt it without losing the attributes their tests read. `PanelButton` is gone from the codebase.
- **One empty state** (`components/EmptyState.tsx`): the three duplicated "Nothing selected." paragraphs are one
  component now.
- **Converted in this pass**: the Properties panel's artboard buttons, page rows, gradient stop remove and add
  stop; the Align panel's eight buttons; the image relink/mask buttons; the Layers panel foot's three icon buttons;
  the Color panel's Add swatch; both dialogs' buttons, data attributes intact.
- **A standards test** (`tests/uiStandards.test.ts`) enforces the mechanical half: no imports of the old module,
  no duplicated button styling outside `components/`, no raw `<button>` in the four panels cleaned here, and the
  required primitives exist in the folder.

**Behaviour is unchanged, measured:** 271/271 tests (4 new standards checks), layer check on 111 files, clean
typecheck and build, and the packaged run **the same 143 steps across seven reports**.

**What is left, so it is not mistaken for done:** 30 raw `<button>` elements remain in twelve files. Most are
*different concepts* that need their own kit component rather than `Button`: menu titles and flyout items
(`MenuButton`), the palette slots (`ToolSlot`), panel tabs (`Tab`), the options bar's segments
(`SegmentedControl`), layer row controls and colour swatch rows (`ListItem`), eye/lock toggles (`IconToggle`), and
the dialogs' full-screen dismiss backdrop, which is deliberately not a button-shaped control. Issue #133 stays open
with that list as the next pass.



## The Zoom tool (2026-10-18, issue #131)

The sweep in the previous slice found Illustrator's Zoom tool missing entirely; it exists now.

- **`src/tools/zoom.ts`** is the state machine: a press records the pointer, three screen pixels of movement
  turn it into a framed zoom, and release decides. Click zooms in by two about the click, **Alt-click** zooms out
  by half, **drag** frames the rectangle, **double-click** returns to 100% about the click.
- **The palette pairs it with the Hand**, as Illustrator does: one slot, two members, H for the hand and **Z** for
  the zoom. The Hand keeps its place directly under the selection tools as the owner asked.
- **The cursor says which way it will go**: `zoom-in` normally and `zoom-out` while Alt is held, and the options
  bar states all four gestures.
- **The viewport arithmetic stayed in the host**: `zoomAt` reuses the wheel's `zoomAtPoint`, and `zoomToBox` fits
  the dragged rectangle with an eight percent margin and clamps to the zoom bounds.

**A chord change worth naming:** bare **Z** is now the Zoom tool, so the shortcut test that asserted "bare Z must
not fire" was wrong by the new map. It now asserts bare Z is the Zoom tool and Ctrl+Z is Undo - Illustrator's own
pairing, which was the point of the change.

**Behaviour, measured:** 267/267 tests (4 new: click in, Alt out, a framed drag, and a two-pixel move that must
still count as a click), layer check on 107 files, clean typecheck and build, and the packaged run now
**143 steps** with two new steps - Z activates the tool with its cursor and zooms in then out, and a dragged
zoom frames an area before a double-click returns to 100%.



## Phase 4.6 - number fields and Illustrator conventions the build was missing (2026-10-18, issue #130)

The owner asked for scrub-able number fields, one standardized input, the Hand under the selection tools, and a
sweep for other Illustrator conventions that were missing.

- **Number fields scrub.** Dragging horizontally on a value changes it two pixels per step; **Shift** makes the
  same drag ten times finer (twenty pixels per step). A plain click focuses and selects the value, so typing
  replaces it.
- **Arithmetic is accepted on commit.** "120+30", "(2+2)*10", "10/4" evaluate; anything else is refused and the
  old value restored. Arrow keys step (Shift takes ten steps), Enter commits, Escape reverts.
- **One component, everywhere.** `NumberField` is the only numeric input left: the gradient stop position and the
  CMYK swatch entries - the last two raw inputs - now use its new inline form. The arithmetic and the scrub
  arithmetic are pure functions in `ui/number.ts` and are tested.
- **The Hand sits directly under the selection tools**, as asked: the palette order is now select, hand, lasso,
  shape, type.
- **Two more Illustrator conventions were missing and are now in**: **Alt-drag duplicates** (the drag moves a
  copy, the original stays, one undo restores both) and **Shift+wheel pans horizontally** instead of zooming.

**A real bug fell out of the Alt-drag work.** `runPlan` committed its transaction even when it had *joined* an open
one, so duplicate-plus-move produced two undo entries. It now commits only the transaction it opened, with a
regression test that batches a nudge, another nudge, and a duplicate into one entry. The packaged run caught it:
"children 3 -> 4 -> 4, undo depth +2".

**Behaviour, measured:** 266/266 tests (5 new: three arithmetic/scrub cases in `tests/number.test.ts`, the
Alt-drag ordering in `tests/tools.test.ts`, and the transaction-ownership regression in
`tests/transactions.test.ts`), layer check on 105 files, clean typecheck and build, and the packaged run now
**143 steps** with five new steps - the scrub and its Shift variant, the arithmetic, the palette order, the
Shift+wheel pan, and Alt-drag with its single undo entry.



## Phase 4.5 - layer panel polish, and Phase 4 is complete (2026-10-18, issue #123)

- **The locate column** (`editing/locate.ts` + the row): a row that *contains* the selection shows a small
  accent pointer that selects it, and the document root is never a target because it has no row. The rule is
  pure and tested: ancestors of selected nodes, minus the selected themselves, minus the root.
- **Nested rows are previewed too.** The thumbnail pass now considers the first rows at any depth rather than the
  first top-level layers, and a row whose bucket is shared states the refusal in its tooltip instead of showing a
  picture that would be misleading.
- **Dragging a layer into a group already shipped** in issue #20 (`layerDrag.placementFor` puts the middle of a
  group row inside it, with before/after quarters and a live indicator). The panel's header comment claimed
  otherwise and was wrong; the audit repeated it. Both are corrected here rather than adding a second
  implementation of something that exists.

**Behaviour, measured:** 261/261 tests (2 new in `tests/locate.test.ts`: the ancestor rule including the root
exclusion, and unknown ids ignored), layer check on 105 files, clean typecheck and build, and the packaged run now
**138 steps** with two new steps - the locate pointer appearing on the containing group and selecting it, and a
nested row either drawing a preview or stating why it will not.

## Phase 4 complete

Five slices, all merged, all verified: the scale gesture became a tool (#125), rotation shipped and is rendered,
hit-tested, framed, gesture-driven and frame-aware when scaled (#126), the canvas gained hover outlines, per-tool
cursors and a live rotation readout (#127), Align and Transform got their Illustrator panels (#128), and the layer
panel gained its locate column and nested previews (#129).

The phase's exit criteria asked for a scripted interaction pass over every tool recorded in the packaged run: the
run now carries cursor checks per tool, hover, a real rotation drag with its readout, the hand and space borrow,
the wheel, real hit testing, the align button and the transform field, and the layer panel's locate pointer.



## Phase 4.4 - Align and Transform panels (2026-10-18, issue #122)

The commands and fields already existed; they now have the panels an Illustrator user reaches for.

- **An Arrange group** joins the dock (`workspaceStore`): Align and Transform as tabs, the Window menu offers both,
  and the dock, the menus, and the panel flyouts all read the same panel registry.
- **The Align panel** puts the six alignments and two distributions on buttons that run the **existing commands**
  and are disabled exactly when those commands cannot act. Its caption states the reference the commands actually
  use - the selection's own box - because there is no key object yet and a panel must not imply one.
- **The Transform panel** edits X, Y, W, H, and rotation live, on the same commands the Properties panel uses.
- **The rules are data**: `alignAvailability` (two unlocked objects to align, three to distribute) and
  `selectionTransform` (the shared box and common rotation) are pure and tested, so the panel's disabled states are
  the commands' own rules rather than a parallel guess.

**One defect found and fixed on the way:** panel buttons carried no accessible name - `PanelButton` dropped anything
it was not told about, so a button whose visible text is "left" had no label. It forwards `aria-label` now, which
is both what the packaged run needs and what a screen reader needed all along.

**Behaviour, measured:** 259/259 tests (2 new in `tests/panels.test.ts`: the availability rule including locked
objects, and the shared selection transform with a common and a disagreeing rotation), layer check on 98 files,
clean typecheck and build, and the packaged run now **136 steps** with three new steps - the Align panel aligns
through a real button click, its button disables exactly when the command would refuse, and the Transform panel
edits X live with one undo entry.



## Phase 4.3 - hover, cursors, and a live rotation readout (2026-10-18, issue #121)

The visible half of "feels good": the canvas now says what a click will do before it happens.

- **The cursor vocabulary is data** (`src/app/canvas/cursor.ts`): shape tools and the lasso draw with a
  crosshair, Type with an I-beam, the Hand with a grab, the arrows with the default pointer, and a drag overrides
  the tool cursor while it lasts (move, marquee, grabbing). Kept as a pure function so the packaged run can
  assert the mapping instead of describing it.
- **Hover outlines** (`HoverOverlay.tsx`): the object a click would select is outlined with the **same hit test
  the tools use**, so the outline and the selection cannot disagree; it follows the object's rotation and clears
  on pointer down or when the pointer leaves.
- **A live rotation readout**: the angle is shown while a rotation drag is in flight and cleared when it ends.
- **The rotation zone now checks the side it starts on**: a press just *inside* the frame near a corner is a
  scale, not a rotation - the divergence recorded in 4.2 is closed.

**Behaviour, measured:** 257/257 tests (2 new in `tests/cursor.test.ts`: every tool's cursor and the
drag overrides), layer check on 98 files, clean typecheck and build, and the packaged run now **133 steps** with
three new steps - each tool's cursor read from the live canvas, the hover outline appearing over an object and
clearing when the pointer leaves, and a real rotation drag showing its angle, clearing it, and turning the
object.

**A harness lesson, recorded:** the rotation step failed four times for a reason that was not the product - the
smoke helper captured the viewport in a closure *before* pinning it, so the synthetic press landed at the wrong
scene point. Converting with the pinned viewport fixed it. A packaged step that fails is worth debugging to
"which of the two is wrong" before touching the feature.



## Phase 4.2 - rotation (2026-10-18, issue #120)

Rotation is real: it renders, it hit-tests, it has a frame, a gesture, a number, and an undo entry.

- **The model**: `Transform.rotation` in degrees about the node's own box centre. It was already a validated
  field in format v4, so older files open unchanged with rotation 0 - no format bump.
- **The renderer** turns each shape about its own world centre before the translate and scale, so the same code
  works at any scale; the record signature includes rotation, so a rotated bucket re-records.
- **Hit testing** rotates the query point back into the node's frame, so a click lands where the object looks,
  and a rotated leaf's bounds are the box around its four rotated corners for marquee and lasso.
- **The frame turns with the object** (`SelectionOverlay` takes a rotation and rotates border and handles about
  the box centre), and the field is a live number in Properties.
- **The gesture**: a press just outside a corner (18 screen pixels) turns the selection about its centre,
  Illustrator's rotation zone; Shift snaps to 15 degree steps; the whole gesture is one undo entry and Escape
  cancels it.
- **Scaling is frame-aware**: the scale tool brings the pointer into the frame's own axes, so a rotated selection
  scales along its own sides rather than along the world axes.

**Recorded limits:** rotation lives on leaves - rotating a group rotates its leaves (rigidly, which is the visual
result) rather than storing a group-level rotation; a selection whose members disagree on rotation draws its frame
at 0 degrees; and marquee/lasso use the rotated bounding box, so a rotated click is exact while a rotated marquee
is conservative.

**Behaviour, measured:** 255/255 tests (5 new in `tests/rotation.test.ts`: turning about a centre, orbiting a
pivot, normalising angles, hit testing before and after a 90 degree turn, the scene carrying rotation, numeric
normalisation with one undo entry, and a non-finite rotation refused), layer check on 98 files, clean typecheck
and build, and the packaged run now **128 steps** with two new rotation steps passing - the object turns, the
scene agrees, a point that missed before the turn hits after it, and undo puts it back.



## Phase 4.1 - the scale gesture is a tool (2026-10-18, issue #119)

The last direct-manipulation path that lived in the canvas moved behind the tool layer.

- **`src/tools/transform.ts`** owns the gesture: it captures the selection's box and every original transform
  once, computes factors from the gesture's start (not compounded), applies each node's transform through the
  host, and ends or cancels the transaction. The canvas's three overlay callbacks are now three one-line
  adapters onto it, and `scaleRef` is gone.
- **The transform math moved down a layer.** `unionBounds` walks the document tree, so it now lives in
  `src/doc/transform.ts` (L1); the pure algebra - `scaleFactors`, `scaledTransform`, `handlePoints`,
  `anchoredEdge`, `nudgedTransform` - lives at L0 in `src/geom/transform.ts`. Without that split the new tool
  could not have used it without importing upward.
- **The handles stay where they are** (the DOM overlay), and that is deliberate: they are the input surface for
  this gesture, and Phase 4.3-4.4 may draw them on the canvas. The gesture, the state, and the math are in the
  tool either way.

**Behaviour frozen:** 250/250 tests (4 new in `tests/scaleTool.test.ts`: scaling from the gesture's start about
the opposite corner, an absolute not compounded move, Shift on a corner giving equal factors, Alt from centre
applying a transform, a drag that never started, and Escape cancelling instead of committing), layer check on 98
files, clean typecheck and build, and the packaged run **unchanged at 126 steps across seven reports**.



## Phase 3.5 - the architecture is recorded, and Phase 3 is complete (2026-10-18, issue #111)

- **`AGENTS.md` carries the review checklist**: every pull request answers six questions - which layer and which
  imports, which architecture rule and why it holds, which evidence is owed (including identical packaged results
  during a retrofit), which catalog row moves, what is deliberately left undone, and the residual doubt. A new
  user-visible action must be one registry entry reachable from menus, palette, and keyboard.
- **The canvas carries two gesture kinds, not six**: `move`, `marquee`, `lasso`, and `create` are gone from its
  union, and the lasso's sample cap moved into the lasso tool.
- **A cancelled pointer drops the gesture**: `onPointerCancel` calls the active tool's `cancel`, so a cancelled lasso
  cannot select and a cancelled drag cannot move - the doubt recorded in Phase 3.3 is closed.
- **Deliberately still outside a tool**: the scale handles, which Phase 4 rebuilds anyway (proportional handles,
  rotation); porting them now would mean porting them twice.

**Phase 3 exit criteria met:** the layer check runs in `npm test` and passes on 96 files; every tool is a state
machine; one command registry; every slice left the unit suite and the packaged run reporting the same results;
no document-format change. 246/246 tests, clean typecheck and build, packaged run **126 steps across seven
reports**.



## Phase 3.4 - one command registry (2026-10-18, issue #110)

A command's identity, its label, and its chord lived in three files; they live in one now.

- **`src/app/commands/registry.ts`** (L5) owns `ACTION_IDS`, `ACTION_LABELS`, and the `SHORTCUTS` table, and
  exposes `COMMANDS` (id, label, chord, whether it is Illustrator's default, and why when it is not),
  `labelFor`, and `chordFor`. It is data only - no React, no document - which is what lets it sit at the engine
  layer where both the interface and the action hub may read it.
- **`actions.ts`** keeps the implementation (`runEditorAction`) and now *re-exports* the ids and labels instead of
  defining them; `shortcuts.ts` keeps key handling and re-exports the chord table. Neither owns a copy.
- **The menus read their labels from the registry.** All 57 command items in `menuModel.ts` are built by a
  `command(id)` helper that calls `labelFor`, so a menu can no longer rename a command and disagree with the
  palette. Menu *placement* - which menu, which order, which separators - deliberately stays in `menuModel.ts`:
  it is layout, not identity, and Phase 3 freezes behaviour.
- **Five new tests** (`tests/commands.test.ts`) hold the table together: every id has a non-empty label and a
  `COMMANDS` record; every chord belongs to a real command and no chord is claimed by two commands; every
  divergence from Illustrator carries a note; every menu item's label equals the registry's and each command
  appears in the menus once; and Illustrator's tool wording is pinned.

**Behaviour frozen:** 246/246 unit tests, layer check on 96 files, clean typecheck and build, and the packaged run
reports the **same 126 steps across seven reports** - which is the check that matters here, because the menus now
print registry labels and the UI suite asserts those exact names.



## Phase 3.3 - every tool is a state machine (2026-10-18, issue #109)

The canvas now contains no gesture logic at all: it routes pointer input to a machine and supplies the host.

- **The lasso** (`tools/lasso.ts`) collects a freehand path (capped at 2,000 samples), decides nothing until
  release, and commits through the host - which applies the same rule as before: Shift merges with the selection,
  otherwise isolation filters the result.
- **All seven shape tools** (`tools/shapes.ts`) are one machine: the tool id decides the kind, Shift is read on
  every move so the preview updates live, and the host turns the drag into an object on release. **That includes
  the rounded rectangle and the arc**, which the first attempt missed.
- **The Type tool** (`tools/type.ts`) places a text object where the click landed and opens its editor; the canvas
  still prevents the default focus change so the editor cannot be blurred before the first keystroke.
- **The registry** (`tools/index.ts`) now holds all twelve tools the palette offers, and `isStateMachineTool`
  answers for every one of them, so nothing falls through to dead code.

**The packaged run caught a real regression, which is the point of it.** The first version registered five shape
tools and forgot `roundedRect` and `arc`: those tools became no-ops and the run reported *created star* for a
rounded-rectangle drag and *created line* for an arc drag. Registering the missing two restored all seven, and the
run went green again - 126 steps, unchanged. The lesson is recorded in DECISIONS: the registry must be checked
against the palette's tool list, not against the tools that happened to be ported.

**Behaviour frozen:** 241/241 unit tests (5 new: lasso path and release semantics, the cap and Escape, live Shift
in the shape preview, cancel leaving no object, Type placement), layer check on 95 files, clean typecheck and
build, and the packaged run's **same 126 steps across seven reports**.



## Phase 3.2 - Selection, Direct Selection, and the Hand are state machines (2026-10-18, issue #108)

The canvas stopped owning gestures. `src/tools/` now holds a tool contract and three machines.

- **The contract** (`tools/types.ts`): a tool receives a pointer position in **both** coordinate systems
  (scene units for hit testing and drawing, screen pixels for panning), the current selection, and an injected
  `ToolHost` with the dozen operations a tool may perform - hit test, select, toggle, begin/move/end/cancel a
  move, marquee preview and commit, viewport read and set. **Tools never touch the document**; the host does,
  which is what makes them testable without a canvas.
- **One machine, two arrows** (`tools/select.ts`): the black and white arrows are the same state machine with a
  `deep` flag, so a click, a shift-click, a drag, and a marquee behave identically for both - the difference is
  only which node the hit test resolves to.
- **The Hand** (`tools/hand.ts`) measures in screen pixels and sets an absolute pan from the pan it started at,
  because a scene-space delta would feed back on itself as the view moves.
- **The canvas is a host**: it routes pointer down/move/up to the active machine, supplies the host built from
  the same store calls the inline gestures used, and keeps the marquee preview through its existing overlay.

**Behaviour frozen:** 236/236 unit tests (8 new in `tests/tools.test.ts`: click selects and begins a move, shift
toggles, clicking an already-selected object does not deselect, an empty press starts a normalised marquee that
commits with the deep flag, Escape rolls a move back, the Hand pans by screen delta from its origin and stops on
release, and the registry exposes exactly the three machines). Typecheck, layer check (92 files), and build are
clean; the packaged run reports the **same 126 steps across seven reports** as before the port.



## Phase 3.1 - the layer rule, enforced (2026-10-18, issue #107)

The first slice of the realignment: the architecture stops being a document and becomes a check.

- **`scripts/check-layers.mjs`** assigns every source file one of the eight layers (L0 `src/geom/`, L1 `src/doc/`,
  L2 `src/ops/`, L3 `src/render/` and `src/file/`, L4 `src/tools/`, L5 `src/state/` and the engine-ish parts of
  `src/app/`, L6 the rest of the interface, L7 shells and harnesses) and fails when a runtime import points
  upward. **Type-only imports may cross layers**, because they vanish at compile time and exist precisely so a
  lower layer can name a shape it does not own.
- **`src/geom/` exists**: `shapeGeometry`, `color`, `cmyk`, and `viewport` (with `Viewport`, `ZOOM_STEPS`,
  `ZOOM_MIN`, `ZOOM_MAX`, and `FIT_PADDING` - the viewport's parameters belong with its math, not with the
  theme). `Cmyk` moved to `geom/types.ts` so L0 no longer depends on L1; `doc/types` re-exports it.
- **It found real violations on its first run** - `actions.ts` importing `ui/cmyk` and `canvas/viewportOps`, both
  interface-layer modules used by the engine layer - which is exactly why the check exists.
- **`npm test` runs it first**, so an upward import fails the suite before a single test runs.

**Behaviour frozen, as the phase requires:** 228/228 unit tests pass, typecheck and build are clean, and the
packaged run reports the **same 126 steps across seven reports** as before the refactor (smoke 39, file 20,
text 12, ui 27, path 9, memory 11, stress 8). The layer check reports 88 source files respecting the direction.
No document-format change; no user-visible change.



## Project replanned around the reference architecture (2026-10-18, owner-approved)

The owner judged the build "not good enough" in feel and proposed using VectorCraft as a guideline. Reading that
repository produced a better plan than either "keep going" or "fork it":

- **Its most valuable artefacts are documents, not code.** `docs/gaps.md` is a ranked work list against
  Illustrator with estimates, and **gap 1 is interaction fidelity (60-90 agent hours)** - exactly the felt
  problem. `docs/architecture.md` prescribes an L0-L7 layering enforced by a build check.
- **We adopt the architecture, not the source.** The layers, the import direction, tools as state machines, and
  one command registry become ours; no Rust is ported, and the no-copy rule stands.
- **A new Phase 3 retrofits what exists** - layer check, `src/tools/` state machines, command registry - with
  behaviour frozen: identical tests and packaged run, no format change.
- **The phases were resequenced**: 3 realignment, 4 interaction fidelity, 5 path model and booleans, 6 type,
  7 appearance and effects, 8 files/interoperability, 9 parity gate, 10 compiler, 11 MCP, 12 cloud, 13 distant.
  The compiler keeps its position after the parity gate rather than being used to skip it.

**Recorded in:** `docs/MASTER_PLAN.md` (rewritten), `docs/PARITY_ROADMAP.md` (new, approved),
`docs/PLAN.md` (Phase 3 checklist), `docs/DECISIONS.md`, and `AGENTS.md` (the layer rule). No product code
changed in this replan.



## Issue #70 — radial gradients, stop editing, gradient strokes, full blend set (2026-10-18)

- **Radial gradients** on the same definition as linear ones (centre + radius), switchable without losing
  stops.
- **A stop editor**: colour and position per stop, add up to eight, remove down to two, always ordered by
  offset.
- **Gradient on fill, stroke, or both** — a gradient stroke keeps its dashes, caps, joins, and alignment.
- **All sixteen standard blend modes**, including hue, saturation, colour, and luminosity, applied to fills
  **and strokes**.
- **Recorded as unsupported:** freeform gradients, patterns, mesh, and recolour, because they need vector
  geometry or a pattern/mesh model the document does not have.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **228/228** (4 new in
`tests/gradients2.test.ts`: radial needs a radius, unknown types and targets refused, stop add/move/remove
keeping two, the scene carrying the target, and all sixteen blend modes accepted with an unknown one
refused); packaged run **126 steps across seven reports**, `[vectr-ui]` **27/27** with a new step creating a
radial gradient with three stops, painting the stroke, and compositing with a non-separable blend mode.



## Issue #69 — stroke alignment and the colour system (2026-10-18)

- **Stroke alignment**: centre (default), inside, or outside, in the Properties stroke section. Inside and
  outside clip to the outline and draw at double width, so the visible half is on the requested side.
- **Named swatches with CMYK and spot definitions**: create from the selection's fill or from CMYK values,
  apply with one click, and remove without touching objects already filled with that colour. Swatches are
  document data, validate at the boundary, and survive save/reopen.
- **CMYK** is stored exactly as entered and converted to RGB for display by a documented plain arithmetic
  conversion (`ui/cmyk.ts`); there is no ICC profile yet, and the record says so. `spot` marks a named ink
  without claiming separations.
- **Width profiles are recorded as unsupported** rather than faked: they need stroke-to-outline geometry,
  which this build does not have.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **224/224** (5 new in
`tests/swatches.test.ts`: CMYK↔hex round trips, add/set/remove with exact inverses, save/reopen of swatches,
the boundary refusals including CMYK outside 0–100, applying a swatch and storing stroke alignment, and an
unsupported alignment refused); packaged run **125 steps across seven reports**, `[vectr-ui]` **26/26** with
three new steps — a CMYK swatch is created and listed, applying it fills the selection, and stroke alignment
is stored.



## Issue #67 completed — rulers, grid, and guides (2026-10-18)

- **Rulers** along the top and left in scene units, with labelled major ticks that re-step as you zoom, and
  a corner box, so a position on the page has a number.
- **Guides are document data.** Drag off a ruler to place one, drag the line to move it, double-click to
  remove it, or View ▸ Clear Guides to empty them. They save with the document and reopen with it, and
  **Smart Guides snap to them**.
- **Grid** drawn inside each page under the artwork — 10-unit lines with a stronger line every 100 —
  toggled with Ctrl+'.
- Shortcuts follow Illustrator: **Ctrl+R** rulers, **Ctrl+'** grid, **Ctrl+;** guides, **Ctrl+Alt+;** clear
  guides. All of it is view chrome except the guides themselves.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (4 new in
`tests/guides.test.ts`: add/move/remove with exact inverses, validation of duplicate ids, unknown axes and
non-finite positions, a save/reopen round trip, the guide as a snap target, and the action path through the
store); packaged run **122 steps across seven reports**, `[vectr-ui]` **23/23** with three new steps — a
guide is drawn beside the rulers, removing it takes it off the canvas, and the grid toggles.



## Fixed: the canvas was covered, so the wheel and the Hand tool did nothing (2026-10-18)

The owner reported that the Hand tool did nothing and the scroll wheel had stopped zooming. Both were
one bug: the artboard chrome overlay's root div had lost `pointer-events-none` when the Artboard tool was
added, so it covered the whole canvas and swallowed every real wheel event, click, and drag.

- **Fixed:** the overlay root is `pointer-events-none` again; only its own labels remain, which never take
  input.
- **The Artboard tool is removed**, as the owner asked: tool id, action, palette slot, Shift+O, canvas
  gesture, preview, resize handles, and the drag maths module with its tests. Pages are still created,
  resized, and named from the Properties panel, with labels on the canvas and an outline on the active
  page.
- **Why the packaged run missed it:** it dispatched wheel and pointer events straight at the `<canvas>`
  element, which bypasses hit testing. The run now asks `document.elementFromPoint` what is on top of the
  canvas and drives the wheel and the hand **through that element**, and it asserts the canvas is the
  topmost target. A synthetic event is only evidence when it arrives the way a user's does.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **215/215**; packaged run **119
steps across seven reports**, `[vectr-ui]` **20/20** including three new steps — nothing covers the canvas,
the wheel zooms (1.00 → 1.43), and the Hand drags the view through the real target (panX −120, panY −80) —
plus the Space borrow/release round trip.



## Hand tool — drag to move the camera (2026-10-18)

- **`H`** activates the Hand tool in its own palette slot with an original palm icon. Dragging the canvas
  moves the view in the opposite direction, the way grabbing a sheet of paper does; the cursor is a grab
  hand, and a closed one while dragging.
- **Holding Space borrows the hand in any tool** and releasing it gives the previous tool back, so a pan
  never costs you the tool you were working with. Space is swallowed while it would scroll the page, and it
  still types a space inside a text field.
- The drag reuses the same `pan` gesture the middle mouse button uses, so the viewport has one code path.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (palette and chord
assertions for the new slot); packaged run **119 steps across seven reports**, `[vectr-ui]` **20/20** with
two new steps: pressing `H` and dragging the real canvas moves `panX` by exactly the drag distance, and
holding Space reports the hand while held and the previous tool after release.



## Artboard tool with its shortcut (2026-10-18)

- **Shift+O** activates the Artboard tool, in its own palette slot with an original page icon.
- **Drag on the pasteboard** to make a page exactly where you drag: it keeps the dragged size and corner,
  becomes active, and is one undo entry.
- **Click a page** to make it active; **drag its right, bottom, or corner handle** to resize it. The whole
  resize is one undo entry, and only the three growable edges are offered because a page's placed corner is
  its anchor.
- A dragged rectangle smaller than the minimum is ignored rather than creating a 1×1 page.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **219/219** (4 new in
`tests/artboardTool.test.ts`: normalised drag rectangles with the minimum, the three resize edges, dragging
creating an active page where it landed and undoing in one step, and a live resize drag as one entry);
packaged run with a new `[vectr-ui]` step that presses Shift+O and drags the real canvas, asserting the
preview element appears and a 300×200 page is created.



## Canvas pass — sized artboards on a grey pasteboard, with presets (2026-10-17)

The owner asked for artboards with sizes to choose from and a canvas that is a set sheet with grey around
it, not an infinite white board. This is that pass.

- **Grey pasteboard, white page.** The viewport now clears to the pasteboard grey; each page paints white
  with a soft shadow and a one-screen-pixel edge, so the sheet is visibly a fixed size.
- **Bug fixed: pages follow pan and zoom.** They were drawn before the viewport transform, so they sat
  still while the artwork moved — only invisible at the default view.
- **A size menu with real presets:** Default 1200 × 800, HD 1920 × 1080, Square 1080 × 1080, Story
  1080 × 1920, Portrait 1080 × 1350, A4 and Letter at 300 dpi, plus Custom for any typed size.
- **Page chrome:** every page shows its name and size above its top-left corner; the active page carries an
  accent outline. A new page copies the active page's size.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **215/215** (one new case: presets
are real sizes, an exact match names its preset, anything else is Custom); packaged run **115 steps across
seven reports**, `[vectr-ui]` **16/16** with two new steps — a preset resizes the page to 1920 × 1080 and
each page is labelled on the canvas.



## UI pass, second half — Appearance, Color, status bar, Control panel (2026-10-17)

The rest of the shell now matches the Properties rebuild.

- **Appearance** edits the selection's fill, stroke colour and weight, opacity, and blend mode live, using
  the same actions as Properties — a view of one appearance model, not a second one.
- **Color** opens with the same live colour control (wheel, hex, recents), then the named Vectr palette and
  the colours this document already uses, with the active colour marked by a pressed state and a check.
- **Status bar** rebuilt: the tool is named in words (Direct Selection, not `directSelect`), separation is
  visual, the saved/unsaved state has a dot, the zoom readout is clickable and prints its chord, and the
  **isolation chip is back** — a merge resolution had dropped it while leaving the variable behind.
- **Control panel** reads as chrome instead of text: labelled controls, readouts in chips with tabular
  numbers, and the tool switch as one segmented control.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **214/214**; packaged run **113
steps across seven reports**, `[vectr-ui]` **14/14** with two new steps — the Color panel lists its palette
and applying a swatch changes the fill, and the Appearance panel's opacity slider updates the object live.



## UI pass — live Properties, a real colour control, and a layout that stays put (2026-10-17)

The owner asked for a Properties panel that updates in real time, a colour control with more options, and a
UI that looks and behaves better. This is that pass.

- **Everything is live.** Typing a number, dragging the opacity slider, and turning the colour wheel all
  reach the document on the change itself — no blur required. The edit session is the undo unit: focusing a
  field opens a transaction and blurring closes it, so a wheel drag is still one step to undo.
- **A colour control with options.** The swatch opens a popover holding the platform **wheel**, a **hex**
  field that accepts `#abc`, `abcdef`, or `#abcdef`, the **document's own colours**, a fixed twelve-colour
  **palette**, and **recently used** colours. Swatches show a check on the active colour and stay readable
  via Rec. 709 luma.
- **Shared field primitives** (`ui/fields.tsx`): one height, radius, focus ring, and label column for every
  input, a switch for toggles, a slider for opacity, and consistent buttons — so the panel reads as one
  surface instead of a pile of inputs.
- **Layout fixed.** Sections with headers, a fixed label column, controls that shrink, and
  `overflow-x-hidden` on every panel body: Properties scrolls vertically only. Scrollbars, range thumbs,
  colour swatches, number spinners, and keyboard focus are styled once in `styles.css`.

**Evidence:** `npm run typecheck` and `npm run build` clean; `npm test` **214/214** (5 new in
`tests/fields.test.ts`: hex forms, RGB/readability, the gradient-angle round trip, a live session as one
undo entry, and a focus that changes nothing recording no history); packaged run **111 steps across seven
reports**, `[vectr-ui]` 12/12 with three new steps — the colour popover opens with wheel/hex/swatches,
clicking a swatch applies it immediately, typing in a number field updates the object **before blur with
focus kept**, and the panel's `scrollWidth` never exceeds its `clientWidth`.



## Phase 2 — exit audit (2026-10-17)

Every slice of Phase 2 has shipped a pull request with its own branch, tests, typecheck, build, packaged
evidence, catalog update, and self-review. This audit checks the epic's exit criteria against what is
actually on `main`, and names the gaps instead of rounding them up.

### Slice by slice

| Slice | Issue | Merged | Verified |
| --- | --- | --- | --- |
| 2.1 selection modes | #64 | #75 | 156 tests · packaged 94 steps · lasso rule follow-up #76 |
| lasso encloses like Illustrator | #64 follow-up | #76 | 156 tests · unit cases for enclosed vs crossing |
| 2.2 transforms (move/scale) | #65 | #77 | 165 tests · packaged 101 steps · rotate/reflect/shear recorded as remaining |
| 2.3 align, distribute, clipboard | #66 | #78 | 173 tests · packaged 100 steps · packaged run caught two wrong assertions first |
| 2.4 artboards | #67 | #80 (contract #79) | 177 tests · packaged 102 steps · no artboard tool, rulers, grid, or guides yet |
| 2.5 snapping | #68 | #83 (contract #81) | 186 tests · packaged 105 steps · drags only |
| 2.6 paint (fill, weight, colour, opacity, caps, joins, dashes) | #69 | #82, #84, #85, #88, #91 | 206 tests at #91 · packaged 107 steps · stroke alignment and width profiles remain |
| 2.7 gradients and blend modes | #70 | #90, #92 | 209 tests · packaged 107 steps · linear two-stop gradients and six blend modes; radial, multi-stop editor, stroke blending remain |
| 2.8 isolation and clipping | #71 | #86, #89 (contract #87) | 200 tests at #89 · packaged 107 steps · one clip per shape, sampled curves |

### The epic's exit statement, honestly

Phase 2's stated exit is *"users can create polished layered vector artwork with standard tools"*. On
`main` today a user can: draw seven shape kinds; select objects, nested leaves, lasso-enclosed sets, and
drill into groups; move, scale, nudge, align, and distribute; copy, cut, and paste; work across multiple
artboards; snap to pages and objects with Smart Guides; edit fill, gradient, stroke weight, colour, caps,
joins, dashes, opacity, and blend mode; isolate a group; and clip a group to one of its objects — with
every edit one undo entry, saved and reopened byte-stably, at format version 4.

**That is substantially the exit, with five named gaps rather than silent ones:**

1. **No rotation, reflect, or shear.** `SEL-02` stays `building`: the scene builder carries no rotation and
   the hit test is axis-aligned, so those need a rotation slice (scene matrix, inverse-rotation hit test,
   rotated bounds and outline) before a control can be honest.
2. **No artboard tool, rulers, grid, or placeable guides.** `CAN-01` stays `building`; pages exist and are
   editable from Properties, but the precision-canvas surface is not there.
3. **Gradients are linear and two-stop in the UI.** `PAINT-03` stays `building`; the model accepts up to
   eight stops and the compiler will want them, but the panel offers start/end plus an angle.
4. **Blend modes apply to fills only**, and only six of them (`APP-01` `building`). Stroke and text blending
   need an isolation group.
5. **No swatch libraries, CMYK, or spot colours.** `PAINT-02` is still `planned`: colours are hex strings.

### Recorded limits a user can run into

- Marquee and lasso ignore clipping masks (a click does not): selecting by area can catch a clipped-away
  object, while clicking its hidden part selects nothing.
- One clip is in force per shape: an inner clipped group replaces an outer clip instead of intersecting.
- Clip curves are sampled (ellipse 64 points, four per rounded corner), and text/image clips use the box.
- A nested node inside a *scaled* group would scale in local units; nothing can create such a group yet.
- Snapshots and budgets are unchanged from Phase 1: 600 MiB idle, 1,200 MiB stress, Windows-only testing.

### Verification of the audit itself

Read from `main` at `5d0fffe` with `npm test` (**209/209**), `npm run typecheck`, and `npm run build` clean.
The packaged run each slice cited is the `electron . --smoke=stress` pass recorded in its pull request; the
most recent is **107 steps across seven reports**, `[vectr-smoke]` 39/39.




## Phase 2.1 — selection modes, lasso, and a live corner radius (2026-10-17, issue #64)

Phase 2 is under way. The owner's instruction was to start it, ship each issue as its own pull
request, and merge what has been reviewed properly. This is the first slice of the dependency order
in `docs/PLAN.md`; it needs none of the four open Phase 2 decisions.

**What now works**

- **Direct Selection (`A`)** selects the deepest leaf under the pointer, and its marquee selects
  leaves rather than whole groups. Selection (`V`) still returns the top-level object. The two share
  Illustrator's black/white arrow palette slot with a flyout.
- **Double-click nests one level at a time.** `hierarchySelection` walks the top-level-to-leaf chain
  and descends one step, so a second double-click reaches the child and a leaf stops. A double-click
  that lands on a text object still opens the inline editor.
- **Lasso (`Q`)** selects every visible, unlocked object its freehand path touches — corner inside
  the path, path vertex inside the object, or an edge crossing — with Shift adding to the selection.
  Its own palette slot, its own preview, and Illustrator's own key.
- **The corner radius is now editable on an existing rectangle.** `setCornerRadius` is a document
  command with an exact inverse; the Control panel's `Corners` field and a new Properties field edit
  it, both clamped to half the shorter side. A locked rectangle, a non-finite value, a negative one,
  and one past the clamp are all refused by the command with their own codes.

**Evidence**

- `npm run typecheck` clean, `npm run build` clean, `npm test` **156/156** (11 new in
  `tests/selection.test.ts`: polygon containment including a concave path, the lasso's touched-bounds
  rule with deep/collapsed/locked/hidden cases, hierarchy drilling at four depths, the radius command
  with every refusal and an exact inverse, the clamp-and-undo control path, the palette grouping, the
  two chords, and the radius field's presence/absence rules).
- Packaged `electron . --smoke=stress` on the production bundle, with `ELECTRON_RUN_AS_NODE` cleared:
  **94 steps across seven reports, all passing** — `[vectr-smoke]` 26/26 (five new: direct selection
  reaches a nested leaf, double-click drills one level, the lasso selects what its path touches,
  corner radius clamps as one entry, undo restores the previous radius), `[vectr-file]` 20/20 (new:
  reopen restores the edited corner radius 24), `[vectr-text]` 12/12, `[vectr-ui]` 8/8 (the palette
  slot assertion now expects four slots and the Lasso's `Q`), `[vectr-path]` 9/9, `[vectr-memory]`
  11/11, `[vectr-stress]` 8/8.
- The run also settles the environment question from the records correction: `npm run smoke` does
  work here once `ELECTRON_RUN_AS_NODE=1` is cleared; the earlier attempt was Electron running as
  Node, and a second attempt without that flag had simply not finished before it was sampled.

**Recorded limits** (also in `docs/DECISIONS.md` and `PATH-02`): no anchor-level selection or Group
Selection tool, no corner widget on the canvas, and the lasso's rule is the touched-bounds test
rather than Illustrator's enclosed-path test.

## Records corrected: stale Phase 1 statements, and no more divergence counting (2026-10-17, docs)

The owner asked for a read-through of the rules, plans, and progress records. Reading them against
the code found six statements that had drifted; this pass corrects the record only. No product
code, document format, command, or behavior changed.

1. **The UI-01 entry said the shell refinement was still unmerged** — "normal/high-DPI desktop
   inspection remains required before the slice is merged". It was merged as PR #63. The entry now
   records the merge, the checks that actually ran at the branch head, and the one check that did
   **not** run: the desktop visual pass PR #63 itself lists as unavailable.
2. **The "Known issues" block was Phase-1-era.** It claimed nothing was persisted, the layer tree
   was read-only, `cornerRadius` was modelled but not drawn, and the File menu was absent; all four
   had shipped. It is rewritten to the product's actual limits, split into what is not built yet,
   verification gaps, and accepted limits.
3. **`README.md` advertised 119 unit tests and a 37-step smoke run.** `npm test` is 145/145 as of
   this pass, and the hard-coded smoke step count is gone: it changes whenever a slice adds a step,
   and the README is not where that number is maintained.
4. **The catalog** listed `duplicate` as still planned on `SEL-03` although `object.duplicate` ships
   from four surfaces as one undo step, and recorded `Escape` as a deselect after the conformance
   pass made it a cancel key.
5. **`DOC-01` still said format version 2 was current.** `FORMAT_VERSION` is 3 after IMAGE-01 added
   the link mode, normalized crop, and mask reference; documents at v1, v2, and v3 all open.
6. **Divergence counts contradicted each other** — sixteen in `DECISIONS.md`, nineteen in the
   catalog, fourteen and eighteen in different parts of this file. Rather than compute a seventh
   number that would drift the same way, the catalog, this record, and the decision log now point
   at the per-slice lists in `docs/DECISIONS.md` as the authority.

**Verification.** `npm run typecheck`, `npm run build`, and `npm test` (**145/145**) all passed in
this session on this branch's tree. `npm run smoke` was
attempted and **did not complete**: `ELECTRON_RUN_AS_NODE=1` is set in this shell, so `electron .`
ran as plain Node, and with that cleared the app launched and rendered but had not finished the run
after several minutes here. No packaged evidence is claimed. The README now documents the
`ELECTRON_RUN_AS_NODE` trap and no longer quotes a step count.

## Autosave, crash recovery, preferences, and the memory budget (2026-10-14, owner spec)

The owner set the autosave rules, delegated the memory number, and approved the next capability
slices. This is the first of them (`feat/recovery-preferences`, issue #56).

**The rules, as implemented**

| Owner's rule | What it means here |
| --- | --- |
| "should save as .vectr folder in the user folder for recovery" | The snapshot is `userData/recovery.vectr/`: `manifest.json` + the content-addressed `assets/` + a `recovery.json` sidecar. Written with the same failure-safe write a normal save uses, outside any project. |
| "if vectr crashes it brings up the old file saying it closed in a wrong way" | An orderly quit writes a clean-exit marker; a crash cannot. At launch, a snapshot with no marker opens a dialog: "Vectr closed unexpectedly", the document's name, when the copy was taken, and Restore / Discard. Restoring reopens the document **at its own path**, so Save goes back to the user's file, and restores the revision the file matched so the recovered work is correctly dirty. |
| "auto save should only work when a file is already saved" | `shouldWriteSnapshot`: an interval snapshot needs a dirty document that already has a file. An untitled document is never autosaved. The close path is a different net — it fires as unsaved work is dropped, so it covers an untitled document too. |
| "the user can change the interval on the settings" | `settingsStore` persists `autosaveEnabled` and `autosaveIntervalMinutes` (1–60, default 10 minutes like Illustrator) in `localStorage`; Edit ▸ Preferences… (Ctrl+K) edits them; the timer follows the setting. |

**Why the folder matters, not just the shape of it:** the old snapshot held only the manifest, so a
crashed document with placed images would have come back with empty frames. The snapshot now carries
the bytes, and restoring refills the asset registry from the manifest's own references.

**The memory budget is decided (the owner delegated it).** Whole-app working set, all processes:
**600 MiB** for an idle editor (measured **369.1 MiB** with nothing open in this run; ~453 MiB in the
Phase 1 audit) and **1,200 MiB** for 1,000 shapes + 48 images (measured **703.5 MiB** peak, 0 decoded
images after close). Both are asserted in the packaged `[vectr-memory]` report, alongside "decoded
images back to 0 and registry empty after close". The reasoning and the two honest limits — budgets
apply to a fresh window and a single peak, and CanvasKit does not return its WASM/GPU memory promptly
(703.4 MiB after close in the same session) — are in `docs/DECISIONS.md`. **The idle budget was
originally asserted in the wrong place** (after a stress document, where it read 680 MiB and failed);
the run's own failure caught that, and it is now measured where "idle" means something.

**Evidence**

- **143/143 unit tests**, including a new `tests/autosave.test.ts`: the autosave rule (saved vs
  untitled, dirty, enabled, close-vs-interval), the interval range and clamping, settings persistence
  and foreign-data refusal, and the crash copy (it says it closed unexpectedly, names the document and
  the file, and admits an unusable timestamp rather than faking one). The recovery suite now proves a
  folder snapshot carries asset bytes, that what the manifest references is what comes back, and that
  a manifest without a sidecar, a corrupt sidecar, or a missing manifest all count as **no** snapshot.
- **`[vectr-file]` grew to 19 steps** with four new ones, all passing in the packaged app: the
  snapshot is a project folder carrying the document's assets; an unclean exit is reported as a crash
  *by name* (the dialog is real DOM, `data-crash-dialog`); restoring brings the work back **and keeps
  it attached to its file**; and an interval snapshot is refused for a document that has not been
  saved yet.
- **`[vectr-memory]` grew to 11 steps**: the idle budget, the stress budget, the bounded decoded-asset
  cache, and an explicit record of the post-close working set so the high-water mark is neither
  presented as idle behavior nor mistaken for a leak.
- Packaged totals: **87 steps across seven reports**, all passing.


## The inline text editor now grows as you type (2026-10-14, owner report)

"I told you the text box that appears when you click for the first time [should] expand when you
write more, as it's too small and nothing fits in it." Correct, and this is what was wrong: the
editor was sized from the node's **stored** box — the text's size at its last commit — so a new empty
object started at 32 px and stayed there, clipping everything after the first glyphs.

**Fixed** (`fix/text-editor-grows`, issue #54):

- `src/app/canvas/textEditorBox.ts` (new, pure, unit-tested): the sizing rule — measured size, a
  32 px × one-line minimum so an empty object is still clickable, 2 px for the border that sits inside
  the box, whole pixels.
- `TextEditor` takes a `measure` callback and re-measures on **every** keystroke with the same
  function the commit uses, so the box you type in is the box the canvas stores and draws.
- `wrap="off"` + `white-space: pre` + the node's font family: the canvas never wraps text, so the
  editor must not either.

**Evidence:** one new unit test (138 total, all passing) and five new packaged steps in
`[vectr-text]` (12 there now, 79 across the seven reports) that measure the real textarea's bounding
rect: the editor was **34 px** wide on the first click and **312 px** after a long line was typed,
grew **19 px → 36 px** tall when a second line was added, and the committed object stores the box the
editor had grown to (354×38 document units at that zoom).

Still a documented difference: the canvas underneath shows the previous box until you commit, because
a text edit must stay **one** undo step (issue #16) rather than issuing a command per keystroke.


## Shape tools complete, honest drag previews, and autosave/recovery answered (2026-10-14, owner request)

The owner reported that an ellipse drag previewed a rectangle, that Shift did nothing, and that
"line, polygon, star, arc, rounded corners they are all missing" from the phase table's PATH-01 row.
All three are closed, and the rest of the owner's list is answered below with its real status.

**What changed (issue #52, `feat/path-shapes`)**

- **The preview is now the shape.** `src/doc/shapeGeometry.ts` is the single source for every
  outline; the renderer builds its Skia path from it and the canvas builds the drag preview from the
  same points, so a preview can no longer disagree with what gets drawn. The old overlay was a
  bordered `<div>`, which is exactly why an ellipse looked like a rectangle.
- **Shift constrains** (`src/app/canvas/shapeDrag.ts`): square for rectangle/rounded rectangle/
  polygon/star, circle for ellipse/arc, 45° snap for a line, read on every move.
- **The missing shapes exist**: `line`, `polygon` (3–60 sides), `star` (3–60 tips + inner radius),
  `arc` (start, sweep, pie), and `rect.cornerRadius` is now **drawn** rather than only modelled. Each
  has its own tool in the shape slot, which now holds seven members behind one flyout (Rectangle `M`,
  Rounded Rectangle, Ellipse `L`, Polygon, Star, Line Segment `\`, Arc).
- **The options bar follows the member**: Corner radius, Sides, Points + Inner radius, Stroke weight,
  Start angle + Sweep + Pie — each setting what the next shape draws.
- **Format version 2** with `[1, 2]` supported: old files still open, no migration needed, and the
  validation boundary checks the new parameters (sides, tips, inner radius, sweep, corner radius,
  line corner) so a hand-edited file is refused with a reason.

**Evidence**

- **137/137 unit tests**, including a new `tests/shapes.test.ts` (geometry exactness, arc angle
  conventions, corner clamping, drag constraints and normalisation, creator parameters, boundary
  validation of all six shape kinds, scene parameters, marquee selection, a byte-identical v2 round
  trip, and one-entry undo of a created shape) plus a v1-manifest test proving old files still open.
- **New packaged report `[vectr-path]`, 9 steps**, driving the real palette, the real options bar, and
  real pointer drags: the flyout lists seven members; an ellipse drag previews an `<ellipse>` element
  and creates an ellipse; Shift draws a 137×137 circle; Polygon 8 sides; Star 7 points at 30% inner
  radius; Rounded Rectangle radius 24 reaching the scene; a Shift line segment snapping to a 45° step
  with the stroke weight set; a 180° pie arc.
- Packaged totals are now **74 steps across seven reports** (smoke 21, file 15, text 7, ui 7,
  path 9, memory 7, stress 8).
- The report caught a real defect on its first run: the shape switch in the options bar still
  hardcoded `rect`/`ellipse`, so picking Polygon/Star/Line/Arc activated Rectangle. Fixed, and now
  proven per member.

**The owner's question: "auto save and crash recovery — how are they?"**

They are implemented and evidenced. This is exactly what exists (`DOC-04`, issue #19):

| Behavior | Status |
| --- | --- |
| Rolling recovery snapshot while the document is dirty | **Yes** — every 30 s (`RECOVERY_INTERVAL_MS`), written only when `isDirty()` |
| Snapshot before the window unloads | **Yes** — `beforeunload` handler |
| Snapshot before unsaved work is discarded (close → discard, New, Open) | **Yes** — taken before the old document is dropped |
| Recovery data kept outside the project, so a failed save cannot corrupt it | **Yes** — `userData/recovery` |
| Checked at launch and offered in the File menu | **Yes** — `File > Recover Unsaved Work`, enabled only when a snapshot exists |
| Consumed once used | **Yes** — cleared after a successful recover or save |
| Proven end to end | **Yes** — `[vectr-file]` writes a snapshot, refreshes availability, recovers the unsaved rename, and asserts it clears |

Not yet built, stated plainly: an autosave that writes **into the open project** (Illustrator does not
do this either — its "Automatically Save Recovery Data" writes recovery data and Save stays manual),
a Preferences UI for the interval (30 s is a constant), and a visible "recovery available" badge
beyond the File menu item. If the owner wants an in-place autosave or a preferences control, that is a
small slice — it needs a decision on the interval and on whether writing into the user's file without
an explicit Save is acceptable.

**The rest of the owner's list, with its real status** (the phase table's own wording is quoted):

| ID | Expected at phase exit | Real status |
| --- | --- | --- |
| PERF-01 | verified, or blocked with recorded evidence | **Open, gate amended, not met.** CanvasKit recorded-picture measured; no candidate meets 33 ms on 10,000 loose primitives. The budget still needs an owner decision. |
| DOC-01 | verified | **building.** Model, ids, ordered tree, artboards, revision, and now format v2 are implemented and tested; `verified` needs the save/reopen + platform recording that `DOC-04`'s evidence partly supplies. |
| DOC-02 | verified | **building.** Tree, nesting, lock/hide with inheritance, drag reorder, group/ungroup, Arrange, duplicate, thumbnails. Missing: isolate mode, the target/locate column, nested thumbnails, layer-into-layer drag. |
| DOC-03 | verified | **building.** One validated command path, transactions, undo/redo with exact inverses, refusal codes. Nothing known is missing; it lacks the acceptance fixture that `verified` requires. |
| DOC-04 | verified, or partial with recorded limits | **building, close to partial.** Save/open/recover/save-as, asset portability, autosave snapshots, and crash recovery all work and are evidenced; missing an explicit limits statement and the in-place autosave question above. |
| PATH-01 | building (rectangle and ellipse) | **building, now the full list** — rectangle, ellipse, line, polygon, star, arc, and drawn rounded corners. Missing: spiral, grid, flare, and live corner reshaping. |
| SEL-01 | building (pointer and keyboard object selection) | **building.** Click, shift-click, marquee, select-all, Escape, inherited locks. Missing: direct selection, lasso, anchor-level selection. |
| SEL-03 | building (reorder, group, ungroup) | **building.** Reorder, group, ungroup, arrange, duplicate, new layer, locked-aware delete. Missing: **distribute, copy/paste, and global edit**. |
| TYPE-01 | building (plain point text) | **building.** Point text with exact-inverse commands, a measured box, alignment, size, colour. Missing: **area text, text on a path, threaded text**, and typography UI beyond the options bar. |
| IMAGE-01 | building (place, embed, link, relink, crop, masks) | **building.** PNG/JPEG Place and Place Linked, content-addressed embedded assets, external linked sources, missing-link placeholder/relink, non-destructive crop, and raster alpha masks with exact-inverse commands. Still missing: clipping masks, tracing, generic mask editing, and colour management. |

The honest summary: the phase table is accurate about what was expected, and PATH-01 was the only row
on the owner's list whose content was actually absent; the others are missing *parts* of rows already
marked `building`. The largest genuinely unbuilt items are area/threaded text, link/relink and masks,
distribute and copy/paste, isolate mode, and the PERF-01 budget decision — each needs an approved
slice, and none of them is a one-file change.

**Next, in the order I would take them** (each still wants the owner's approval before it starts):

1. `SEL-03`: copy/paste (Ctrl+C/X/V, with Illustrator's paste offset) and distribute.
2. `TYPE-01`: area text (a box that wraps), then threaded text between boxes.
3. `IMAGE-01`: link/relink (a link is already content-addressed, so relink is a swap) and a crop
   rectangle that clips an image.
4. `DOC-02`: isolate mode and the target/locate column, which the Layers panel still lacks.
5. `PERF-01`: the memory budget decision, which is the only Phase 1 item that cannot be closed by work.

## Tool options bar and the grouped shape tool (2026-10-14, owner request)

The owner asked for a small horizontal bar that changes with every tool, "like the one in
Illustrator", and for the rectangle and the ellipse to be one shape tool. Both are Illustrator
conventions, and both are now in the shell (`feat/tool-options-bar`, issue #50).

**What was built**

- `src/app/ui/toolOptions.ts` (new, pure): `TOOL_GROUPS` — the palette as three slots
  (Selection, Shape, Type) with Rectangle and Ellipse as two members of the shape slot — plus
  `displayToolFor` (the slot shows the member in use, or the one last picked),
  `hasSelectedText`, and `toolOptionsModel(tool, selection, document, defaults, canRun)`, which
  returns the bar's controls as data.
- `src/app/shell/ToolOptionsBar.tsx` (new): Illustrator's Control panel in Vectr's chrome, under
  the menu bar. Selection tool → X/Y/W/H readouts and the object commands the state allows; shape
  tool → the Rectangle/Ellipse switch, the next shape's fill, a Stroke readout; Type tool → size,
  horizontal alignment, colour, and a hint saying whether they apply to the selection or the next
  text object.
- `src/app/shell/ToolPalette.tsx`: rewritten around the groups, with the corner-triangle flyout
  (also on right-click) listing the members and their `M` / `L` keys.
- `workspaceStore.creationDefaults`: the shape the slot shows and the fill, size, alignment, and
  colour the tools draw with, so the bar's controls actually mean something.
- `setToolShapeMember`, `setToolShapeFill`, `setToolTextFill`, `setToolTextSize`,
  `setToolTextAlign` in `src/app/actions.ts`: each edits the selection when it can take the change
  (one undo entry, like any style or text edit) and otherwise sets what the next object uses.
  `tool.rect` / `tool.ellipse` route through `setToolShapeMember`, so the palette, the flyout, the
  bar's switch, and the keyboard shortcuts always leave the slot showing the same tool.
- `createRect` / `createEllipse` take the fill to draw with, and `CanvasView` reads the defaults
  when it creates a shape or a text object.

**Evidence**

- 129/129 unit tests pass, including three new cases: the group table and member memory, the bar's
  per-tool model (empty state, shape row, type row, selection row, gated commands), and that
  picking a member anywhere remembers it.
- New packaged report `[vectr-ui]`, 7/7 steps: the palette shows three slots with a shape flyout,
  clicking the Type slot changes the bar, the Type tool draws with size 42 / centre / `#7c6cf5`,
  the bar's switch activates the member it names, a drag draws one ellipse with the chosen fill, the
  Selection row reports X/Y/W/H and enables Duplicate, and the flyout switches members.
- Total packaged evidence is now **65 steps across six reports**.

**Two things the work exposed, both fixed**

1. `runEditorAction('tool.ellipse')` set the tool but not the remembered member, so picking Ellipse
   from the flyout and then switching tools made the shape slot fall back to Rectangle. Every tool
   entry point now goes through `setToolShapeMember`.
2. The new smoke report first failed because its synthetic drag used `pointerId: 2`;
   `setPointerCapture` rejects an id that is not an active pointer, so the gesture never started.
   A mouse is pointer id 1, and the harness now drags as one — the same class of lesson as the Type
   tool bug: a scripted event is only evidence when it goes through the browser's real path.

**Divergences** are recorded in `docs/DECISIONS.md` (read-only geometry readouts, no
Appearance/Align/Transform sections, no corner-radius control because the renderer does not draw
rounded corners, stroke as a readout, and a fixed quick-fill palette).


## Phase 1 — exit audit (2026-10-14, after the owner asked whether it is really done)

The owner asked for the epic's exit criteria to be checked one by one rather than taken on trust.
Each criterion below was verified against evidence produced on `main`, and the two shortfalls found
were closed in the same session (`fix/phase-1-exit-evidence`).

| Epic exit criterion | Verdict | Evidence |
| --- | --- | --- |
| A user can create, edit, save, reopen, and recover a layered document with rectangles, ellipses, groups, text, and **images** | **Met** | `[vectr-file]` 11/11 saves and reopens a document containing a nested group, text and a placed image, then resaves it byte-identically; images shipped as issue #17 (`IMAGE-01`) and are drawn from their asset in `[vectr-stress]` |
| Every visible edit is one bounded transaction, and no failed command leaves a partial mutation | **Met** | `[vectr-smoke]` asserts one-entry drag, group, text edit; `runPlan` rolls back a refused plan; the command path returns a code without mutating |
| Save/reopen preserves stable IDs, layer order, nesting, and asset bytes | **Met** | Round-trip fidelity test over every node kind; asset bytes verified by content hash on open; `[vectr-file]` resave is byte-identical |
| Canvas paint order equals layer-tree order at every moment | **Met** | `buildScene` walks the tree once; tests assert scene order equals tree order after grouping and arranging |
| The spike records total-process, JS, WASM, and GPU memory plus redraw, resize, **zoom**, replacement, and repeated load/unload, with an explicit verdict | **Met (verdict: amended, not met)** | `.ecc/benchmarks/phase-one/summary.json`: working set 817 MiB, private 995 MiB, **GPU 280 MiB**, `wasmBytes` 7.3 MB, `maxHeapBytes` per entry, scenarios `fixture`/`resize`/`replace`/`unload`, leak verdict "retained scene objects returned to zero". **Zoom was missing** and is now recorded in `[vectr-memory]`: 0.25× 7.6 ms · 1× 1.0 ms · 2× 0.6 ms · 4× 0.1 ms |
| Memory behavior on representative **and stress** documents is recorded | **Met, budget undefined** | Representative: 453.5 MiB (`[vectr-file]`). Stress: **792.6 MiB working set** with 1,000 shapes + 48 distinct images (157 KiB of PNG bytes, ~27 MiB decoded), 795.6 MiB after save, 799.8 MiB after reopen, 799.3 MiB after close with **0 decoded images held**. No owner-approved budget exists to test against (see below) |
| Catalog entries and `docs/PROGRESS.md` are updated in the same pull request as each behavior change | **Met** | Every slice PR carried its catalog and progress update |

**The two shortfalls, now closed:**

1. **Zoom had no recorded evidence** in any run, although the criterion names it. `[vectr-memory]`
   now draws the stress scene at four zoom levels and records each time.
2. **The decoded-asset cache was unbounded per asset id.** The epic's own architecture constraint
   says renderer caches must be "derived, bounded, and explicitly disposed", and a session that
   opened several documents would have accumulated their pixels. `EditorRenderer.retainAssets()`
   now releases every decoded image the current document does not need, the canvas calls it whenever
   the asset set changes, and `RenderStats.decodedAssets` makes the bound observable — the packaged
   run asserts it returns to 0 when the document is closed.

**One owner decision is still open, and it is not something I should invent: there is no approved
memory budget.** `docs/DECISIONS.md` records that "the exact budgets need owner approval in the
benchmark", and no approval is on file. The numbers above are therefore recorded against an
undefined target. Measured behavior worth deciding against:

- An empty editor with a small document sits at ~**453 MiB** whole-app working set.
- The stress document (1,000 shapes + 48 images) adds ~**340 MiB**, reaching ~**793 MiB**.
- Closing the document releases the decoded cache (48 → 0 images, registry empty) but the process
  working set does **not** fall back to the baseline within the measured window (~799 MiB): CanvasKit's
  WASM and GPU allocations are not returned to the operating system promptly. A fresh window starts
  clean, which is why this is recorded as a behavior to budget around rather than a leak — the
  leak check in the spike verdict passes, and retained scene objects return to zero.


## Phase 1 — complete

**Product statement, demonstrated on the packaged Windows build: a user can create, edit, save,
reopen, and recover a layered document.**

All six approved slices are merged to `main` — editable shapes (#18), layers and groups (#20),
plain text (#16), images (#17), durable local documents (#19) — on top of the renderer spike (#15,
optimized in #23) and the workspace shell (#28), with the aggregate-inverse command work (#34) that
makes a composed gesture one undo step and a UI conformance pass (#36).

Exit evidence, all produced in this session on `main`:

- `npm run typecheck` clean, `npm run build` clean, `npm test` **119/119**.
- `electron . --smoke=stress` on the production bundle passes **37/37** recorded steps across three
  reports:
  - `[vectr-smoke]` **18/18** — create, select, drag as one history entry, undo/redo, marquee, a
    rejected command, delete with selection pruning, group as one entry, undo-ungroups, text
    creation and one-entry editing, an invalid text style rejected, and a missing font retired.
  - `[vectr-file]` **11/11** — save, dirty-state clearing, an edit after save, reopen restoring the
    layer tree, geometry, text and the image, a byte-identical resave (3208 bytes), a clean
    reopened document, recovery snapshot written, recovery restoring unsaved work, recovery
    cleared, and a memory record of **453.5 MiB whole app** with one image asset.
  - `[vectr-stress]` **8/8** — a real PNG imported and drawn from its asset, undo/redo of the
    placement, an unavailable font reported rather than silently drawn, and **1,004 shapes in 16
    buckets at render p95 1.0–1.3 ms over 60 frames** against the 33 ms interaction target.

Exit criteria from the epic, with where each is proven:

| Criterion | Evidence |
| --- | --- |
| One authoritative versioned document with stable ids and an ordered tree | `DOC-01`; 119 tests; manifest round trip |
| One validated, serializable, undoable command path for every mutation | `DOC-03`; every rejection has a code; `batch`/transaction history |
| Bounded transactional undo/redo, a drag or text edit as one entry | `DOC-03`; the smoke's one-entry steps |
| Layer list, multi-selection, reorder, group/ungroup, nesting, paint order | `DOC-02`/`SEL-03`; the smoke's group steps; paint-order tests |
| Plain text with content, position, size, color, multiline, missing-font behavior | `TYPE-01`; the substitution report in the smoke |
| Images into content-addressed assets that join selection, movement, ordering, history | `IMAGE-01`; the smoke's import/undo/redo/draw steps |
| New/open/save/save-as, manifest plus asset directory, validation, dirty state, failure-safe writes | `DOC-04`; the `[vectr-file]` report and the file tests |
| Crash recovery offered explicitly, discarding the only lossy path | `DOC-04`; one rolling snapshot, tested |
| No JSON-embedded base64 assets and no whole-document undo snapshots | Asserted by test; history stores inverses |
| Memory recorded for a stress document after save, reopen, and close | `[vectr-memory]` 6/6: 792.6 MiB stress working set, 799.8 MiB after reopen, 799.3 MiB after close with 0 decoded images held — see the exit audit above |

Recorded gaps and limitations, so Phase 2 starts from an honest baseline:

- **Platform coverage is Windows only.** macOS and Linux build and launch are still unverified, which
  is why the catalog entries stay `building` rather than `verified`.
- **No GUI automation.** Drag, the inline text editor's overlay, the native dialogs, and the window
  close guard are verified by their pure logic, by the store-level steps, and by construction — not
  by driving the real window.
- Documented divergences from Illustrator remain (`docs/DECISIONS.md`), including read-only
  geometry/stroke fields, no rulers/guides/workspaces, no isolation mode, no duplicate/copy-paste,
  no vector clipping masks or image tracing, no area text or character styles, and Layers thumbnails.
- One editor window and one document at a time; no tabs or multiple documents.
- The recovery snapshot keeps one rolling copy with no merge, so a crash after a long unsaved
  session can lose the state from before that session's last snapshot.
- **The renderer gate is not fully closed.** `PERF-01` stays open with the recorded numbers: the
  frozen 1,000-shape stress document renders at p95 1.0–1.3 ms, but the #25 comparison's
  **10,000 loose primitives** case still misses the 33 ms target at 89.8 ms for CanvasKit
  (and 125.6 ms for the Vello candidate). That is a Phase 2 decision with revisit triggers
  (wasm threads with COOP/COEP, a retained-scene renderer, or a different runtime), not something
  this phase resolved.

Phase 2 inherits a versioned document with stable ids, a single validated command path, a measured
renderer, a working layer tree, and a project format the compiler can read.

## Done

- Documentation-only repository setup.
- Agent rules, planning record, decision log, and GitHub templates prepared.
- Stack-neutral agent roles, hooks, and planning/tracing workflows prepared.
- Agent-first delivery, branch naming, and progress-tracking policies recorded.
- Private GitHub repository created and configured as `origin`; the initial
  governance and planning branches were pushed. Later planning changes are
  currently local and unpushed.
- Master delivery plan revised: core reconstruction first; compiler next; MCP,
  cloud services, and proposal extensions afterward.
- Core architecture constraints for future MCP and built-in-agent support
  recorded before implementation begins.
- IDE work explicitly deferred beyond core parity, compiler, known extras, and
  future owner-selected expansion.
- Mandatory catalog and progress-update rules recorded for every capability
  change and handoff.
- Phase 0 direction approved pending a bounded renderer/memory benchmark:
  Electron + React + TypeScript, Windows-first testing, early macOS/Linux
  launch checks, renderer-independent document/command model, and TSX/Tailwind
  compiler contract.
- Memory efficiency elevated to a product requirement and future release gate.
- Repository stays private until the main Illustrator/compiler project is
  complete; no visibility change is authorized before then.
- Independent architecture review conditionally supports Electron, subject to
  the renderer/memory benchmark; no benchmark measurement or platform launch
  has been completed.
- Parity catalog v1 created with stable capability IDs, status definitions,
  minimum acceptance behavior, compiler support states, and the first proposed
  implementation slice.
- Phase 0 planning, catalog, and the benchmark harness were consolidated into
  `main`; Phase 0 itself remains open until the blocked benchmark produces
  evidence for the Electron/SVG decision.
- Benchmark harness started on `chore/renderer-memory-benchmark`: source test
  and UI production build pass. An initial Electron Builder runtime-packaging
  stall was repaired before the packaged Windows evidence run.
- Packaging was repaired and five packaged Windows synthetic-renderer runs
  completed. They show full-document SVG misses the stress interaction target;
  they do not verify real edited-document save/reopen, undo/redo, or recovery.
- Tauri comparison setup reached Rust, WebView2, Vite, and Cargo dependency
  compilation. It cannot yet produce an executable because the benchmark
  machine has no MSVC `link.exe`; two approved Build Tools installation attempts
  exited without registering Build Tools or installing that linker.
- Phase 0 platform decision completed after independent review: Electron +
  React + TypeScript + Tailwind + Vite is the development baseline; the
  full-document SVG renderer is rejected. CanvasKit/Skia is the next renderer
  candidate and must pass a bounded measured spike before editor work.
- Agent completion rule added: owner review/testing happens only after agents
  complete the approved outcome and their planned validation.
- Issue and pull-request workflow adopted (PR #21): every phase owns an epic
  issue created up front (#1–#14), sub-issues are generated when a phase starts,
  agents choose the phase's pull-request strategy, and the owner reviews, tests,
  and decides every merge. Phase 1 sub-issues #15–#20 are linked to epic #3.
- Tailwind installed as approved; `npm run typecheck` added; the Phase 0 harness
  identity is scheduled to move to the Vectr app identity in slice 2.
- Phase 1 slice 1 delivered (issue #15, branch `feat/canvaskit-renderer-spike`):
  frozen document-shaped fixtures for primitives, text, images, and nested groups
  at empty/representative/stress sizes; a WebGL CanvasKit renderer with retained
  objects, shared content-addressed fixture assets, and explicit disposal; a
  defined interaction methodology; and five packaged runs recorded in
  `.ecc/benchmarks/phase-one/`.
- Bundled Inter (SIL OFL 1.1, license included) because `canvaskit-wasm@0.42`
  exposes only `FontMgr.FromData` and no system font manager.
- Renderer spike verdict: **FAIL** — worst stress interaction p95 99.9 ms against
  the retained 33 ms target, with draw submission alone at 74.6 ms. Leak check
  passed (retained paths/images/paragraphs returned to zero after 10
  build/draw/release cycles); peak whole-app working set 817 MiB, private bytes
  995 MiB, GPU process 280 MiB across four processes. Full numbers and the gate
  definition are in `docs/PARITY_CATALOG.md` ("Renderer evidence (PERF-01)").
- Phase 1 slice 1b delivered (issue #23, branch `enhance/renderer-picture-replay`):
  a recorded-picture draw path (at most 16 Skia pictures over buckets of
  consecutive top-level roots), per-bucket invalidation for edits, cached paints
  with batch eviction, an edit scenario in the suite, per-mode verdicts, and a
  `--directory=`/`--contents=` runner for scoped evidence runs and quick checks.
  Renderer diagnostics now forward to stdout so a failed or hung run is visible.
- Optimization verdict: still **FAIL**, but the worst stress interaction dropped
  from 99.9 ms to 82.2 ms across five packaged runs. Nested groups at 10,000
  leaves now pass (34.8 → 21.4 ms), text at 1,000 nodes 32.2 → 12.4 ms, images
  3.6 → 2.5 ms, 1,000 primitives 7.5 → 7.3 ms. Text at 10,000 nodes is marginal
  (35.0 ms); 10,000 loose primitives remain the failing case. The remaining cost
  is GPU-side per-draw overhead across roughly 20,000 anti-aliased path draws per
  frame, not JS-to-WASM work. Edit cost (re-record one bucket): 1–7 ms at 1,000
  nodes, 22 ms at 10,000 text nodes, 54–61 ms at 10,000 loose primitives. Leak
  check passed in both modes; peak whole-app working set 861 MiB across four
  processes.
- The workflow and renderer stack merged into `main`: #21 (workflow), #22 (slice 1,
  `8c8f72c`), #24 (slice 1b, `325508e`), #26 (slice 1c comparison, `601c32e`), and
  #27 (small-vs-big merge policy plus mandatory self-review, `c0613de`).
- Phase 1 slice 2 delivered (issue #18, PR #30, branch `feat/document-command-core`):
  versioned document model with structural sharing (`src/doc/types.ts`,
  `document.ts`), stable rejection codes (`validate.ts`), one validated command
  path with inverse commands (`commands.ts`), bounded history with single-entry
  drag transactions (`history.ts`), pure hit testing (`hitTest.ts`), a
  paint-order scene builder (`src/render/scene.ts`), the editor renderer on the
  accepted recorded-picture path with per-bucket invalidation
  (`src/render/EditorRenderer.ts`), the editor store with one `dispatch` entry
  point (`src/state/documentStore.ts`), and the editor shell (toolbar, canvas with
  rect/ellipse tools, marquee, drag transactions, zoom/pan, layer list, shortcuts).
- The app identity is now `vectr` / `Vectr` / `com.vectr.app`, the benchmark
  runner targets `Vectr.exe`, and the Phase 1 benchmark harness stays reachable
  with `?benchmark` inside the same app.
- Slice 2 evidence: `electron . --smoke=stress` passes all nine command-path steps
  and measures 1,001 shapes in 16 recorded buckets at **render p95 1.10 ms** over
  60 frames (scene build 4.4 ms), with 48 unit tests passing and clean typecheck
  and build.
- Bugs found and fixed while building the slice: `replaceNode` never matched the
  document root (root-level inserts silently did nothing); `History` used a
  TypeScript parameter property that Node strip-only mode rejects; a locked group
  did not lock its subtree in hit testing; and a PowerShell rewrite of
  `package.json` added a UTF-8 BOM that broke the Vite build.
- Phase 1 slice 2b, the UI shell alignment (issue #28, PR #33, branch
  `feat/ui-shell-alignment`, stacked on #18): the shell is now a modern Illustrator
  rather than a placeholder — menu bar with Illustrator's menu structure
  (`src/app/MenuBar.tsx`, `menuModel.ts`), docked left tool palette with V/M/L and
  original icons (`ToolPalette.tsx`, `icons.tsx`), right panel dock with collapsible
  tabbed groups (`src/app/panels/PanelDock.tsx`), Layers panel with disclosure, eye,
  lock, and a reserved thumbnail slot (`panels/LayersPanel.tsx`), read-only
  Properties, Appearance, and Color panels, status bar, theme tokens
  (`src/styles.css` `@theme` plus `src/app/theme.ts`), one action table shared by
  menus, palette, and keyboard (`src/app/actions.ts`), an Illustrator-default
  shortcut map (`src/app/shortcuts.ts`), pure viewport arithmetic
  (`src/app/viewportOps.ts`), and workspace state split out of the document store
  (`src/state/workspaceStore.ts`) so layout changes stop waking document subscribers.
- Slice 2b evidence: `electron . --smoke=stress` passes all nine command-path steps on
  the new shell and measures 1,001 shapes in 16 recorded buckets at **render p95
  1.10 ms** over 60 frames (scene build 3.5 ms), WebGL; 64 unit tests pass (16 new
  shell tests) with clean typecheck and build.
- Slice 2b bug found and fixed by the new tests: Hide/Lock over several selected nodes
  first shared one transaction, and a transaction keeps only the first inverse, so
  undo restored one layer and left the others hidden. Flag changes now record one
  entry per node, and the aggregate-inverse fix is logged as a follow-up instead of
  changing the command model inside a UI slice.
- Phase 1 slice 2c, the aggregate inverse (issue #34, branch `feat/aggregate-inverse`):
  a transaction may contain many commands and undo/redo as one history entry. New
  `batch` command variant with an atomic fold and an inverse of the step inverses in
  reverse order (`src/doc/commands.ts`), `transactionEntry()` choosing plain, compact,
  or aggregate entries with `peekUndo()`/`peekRedo()` for the Edit menu and tests
  (`src/doc/history.ts`), and multi-object Hide/Lock back to one transaction
  (`src/app/actions.ts`) so they are one undo step as they are in Illustrator.
- Slice 2c evidence: `electron . --smoke=stress` passes 9/9 command-path steps with the
  drag still one entry and 1,001 shapes in 16 buckets at render p95 1.00 ms over 60
  frames (scene build 3.5 ms); 74 unit tests pass (10 new aggregate-inverse tests);
  clean typecheck and build.
- UI conformance pass (branch `enhance/ui-conformance`), after the owner's direction that the
  shell was drifting from Illustrator: Electron's default application menu is removed so the
  window has one menu bar instead of two, Alt+letter opens menus by mnemonic with the letter
  underlined in the title, Escape cancels instead of deselecting (Deselect stays
  Ctrl+Shift+A), panel groups gained Illustrator's flyout menu (the Layers flyout runs the
  object commands), the tool palette's invented corner letter and the status bar's revision
  counter are gone, and panel tabs are sentence case. Sixteen divergences remain live, all of
  them features Vectr does not have yet rather than styling chosen differently.
- Phase 1 slice 3, layers, groups, and ordering (issue #20, branch `feat/layers-groups`,
  PR #37): Group, Ungroup, the four Arrange commands, and Layers-panel drags are plans
  composed from `insertNodes`/`moveNode`/`removeNodes` (`src/app/arrange.ts`,
  `src/app/layerDrag.ts`), so no document command was added and each gesture is one undo step
  through the #34 aggregate inverse. The Layers panel became interactive (drag reorder and
  drop-into-group with Illustrator's before/inside/after targets, Shift range selection,
  double-click/F2 rename, Delete, arrow-key navigation) and both the canvas and a layer row
  gained Illustrator's right-click object menu (`src/app/ContextMenu.tsx`,
  `contextMenus.ts`). Object and Type menus gained a real submenu (Object > Arrange). The
  deferred `locked` validation code now exists and is inherited from ancestors, so a locked
  layer refuses transform, style, move, delete, and drops into it; `isLocked` replaces the
  `invalid-parent` wart recorded in #18.
- Phase 1 slice 4, plain text (issue #16, branch `feat/plain-text`, PR #38): `TextNode` is a
  fourth node kind with content, a stored measured box, font family, size, alignment, and
  leading (`src/doc/types.ts`, `document.ts`), reached through two new commands (`setText`,
  `setTextStyle`) with exact inverses and validation, plus `estimateTextSize` as the pure
  fallback measurement. The renderer loads the bundled Inter face once
  (`Typeface.MakeTypefaceFromData`), caches one Skia font per family/size, measures lines from
  glyph advances, draws multiline text with alignment, and reports any unavailable family as a
  substitution instead of failing silently (`[vectr-font]` on the console,
  `RenderStats.substitutedFonts` in the canvas notice, a warning row in Properties, and a
  packaged smoke step). The Type tool (T) places and edits text in place through a real labelled
  textarea; double-clicking a text object edits it; the Type menu (align L/C/R, size up/down),
  the Properties font-size field, and clickable Color swatches that apply a fill to shapes and
  text all ship with it.
- Phase 1 slice 5, images (issue #17, branch `feat/images`, PR #39): an `ImageNode` holds only
  a content-addressed `assetId` and its box; the bytes live in a runtime asset registry
  (`src/state/assetRegistry.ts`) keyed by `sha256-<hex>`, and the document carries an `AssetRef`
  in its existing `assets` list. Import rules (PNG/JPEG, ≤ 20 MiB, ≤ 40 MP, ≤ 512 assets) run
  before anything is decoded or dispatched and report a reason through a new
  `documentStore.reportError`. `placeImage` inserts the node and registers the asset in one
  undoable step whose inverse removes both as a batch (and leaves a shared asset alone);
  `addAsset`/`removeAsset` cover the other direction and `removeAsset` refuses an asset an image
  still uses. The scene carries the asset id, the renderer decodes once per asset, draws with
  `drawImageRect`, and reports an asset it never received through `RenderStats.missingAssets`.
  `File > Place…` (Ctrl+Shift+P) opens the platform dialog through the preload bridge — the main
  process reads the file — and dropping image files on the canvas places them too.
- Slice 5 evidence: `electron . --smoke=stress` passes **25/25** steps, including `image
  imported` (8×8 pixels, 89 bytes, content key `sha256-ab57fee…`), `image undo removes node and
  asset`, `image redo restores both`, and `image drawn from its asset`, with 1,004 shapes at
  render p95 1.30 ms; 107 unit tests pass (10 new) with clean typecheck and build.
- Bug fix, owner-reported: **the Type tool did nothing.** A real mouse-down ran the browser's default
  focus change after the canvas handler, blurring the inline text editor the same click had just
  opened; its blur committed empty text and the empty-object rule discarded it. Fixed at the source
  (`preventDefault` on the canvas pointer-down for the Text tool) plus a one-shot stray-blur recovery
  in the editor. The gap that let this ship: the text tests covered commands and saving but never the
  interaction, and a first DOM-level test passed misleadingly because `dispatchEvent` does not run
  browser default actions. A packaged `[vectr-text]` report now drives the real canvas, blurs the
  editor the way a real click does, and proves typing works. Evidence: 126 unit tests and 58 packaged
  steps across five reports.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/layers-thumbnails`): Layers rows now
  show **live thumbnails** rendered by the real renderer from its recorded picture (no approximation,
  so a preview cannot disagree with the canvas). Deliberate limits, each asserted in the packaged run:
  top-level layers only, the first 12 rows, and a refusal when a bucket holds several roots rather
  than a preview that would show a layer's neighbours. Evidence: 51 packaged smoke steps across four
  reports, including `layer thumbnail renders a real preview` (144 bytes of PNG), `the thumbnail
  decodes as a 28×28 image`, and `a chunked bucket refuses a misleading thumbnail`.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/layers-panel-actions`): the Layers
  panel gained the foot Illustrator has — New Layer, Duplicate Selection, and Delete Selection —
  reachable from the panel foot, the Layers flyout, and the row context menu. `duplicateSubtree`
  deep-copies with fresh ids while sharing content-addressed image assets, and delete now uses one
  shared locked-aware policy everywhere. Thumbnails followed in their own branch (see the entry above). Evidence: 126 unit tests (5 new) and 48
  packaged smoke steps across four reports.
- UI enhancement, owner-requested, after Phase 1 (branch `feat/unsaved-changes-dialog`): the
  unsaved-changes warning is now Vectr's own modal instead of a native operating-system message box
  (`src/app/shell/UnsavedChangesDialog.tsx` with the copy in `src/app/files/unsavedPrompt.ts`,
  `aria-modal`, focus on Save, Tab kept inside, Escape cancels, buttons disabled while saving), and
  the same dialog now guards **New** and **Open**, which previously discarded unsaved work without
  asking — a real data-loss bug. Cancelling a save keeps the prompt open; discarding on close still
  writes the recovery snapshot first. Evidence: 121 unit tests (2 new) and 45 packaged smoke steps
  across four reports, including two new steps proving the guard raises the prompt and keeps the work.
- Phase 1 slice 6, durable local documents (issue #19, branch `feat/durable-documents`, PR #40):
  the project format (`src/file/format.ts`, `serialize.ts`, `validate.ts`, `atomicWrite.ts`,
  `recovery.ts`) — a `<name>.vectr/` directory with a canonical, byte-stable `manifest.json`, a
  separate `metadata.json`, and content-addressed `assets/<key>.<ext>` files, with no base64 in
  the manifest. `serializeDocument`/`deserializeDocument` are pure and round-trip exactly;
  `verifyAssets` checks presence, byte length, and content hash on open; version, foreign-file,
  JSON, and document-validation failures are refused with a code and never a partial load; saves
  write assets first and rename the manifest into place, so an interrupted save leaves the
  previous project intact, and prune unreferenced assets. New, Open, Save, Save As, and Recover
  Unsaved Work ship with Illustrator's chords, a dirty marker, status-bar state, and a native
  close guard; recovery is one rolling snapshot (30 s while dirty and before unload, no merge,
  newest wins, cleared on save).
- Slice 6 evidence: the packaged `[vectr-file]` run passes **11/11** steps on the real
  filesystem — `save writes a project`, `saving clears the dirty state`, `an edit after save is
  dirty`, `reopen restores the layer tree`, `reopen restores geometry, text, and the image`,
  `a reopened document resaves byte-identically` (3208 bytes), `reopened document is clean`,
  `recovery snapshot is written`, `recovery restores the unsaved work`, `recovery clears after it
  is consumed`, and `memory recorded after save and reopen` (**453.5 MiB** whole app with one image
  asset); 119 unit tests pass (12 new) with clean typecheck and build.
- Repository structure cleanup, on the owner's request (PRs #43 and the `chore/src-app-structure`
  follow-up): the proposal page and the wordmark moved out of the root into `docs/`, generated logs
  were deleted, scratch (`.ecc/tmp/`, `.ecc/issues/`, `tools` build output) is ignored, the missing
  root `README.md` and a `docs/README.md` index were added, an `npm run smoke` script exposes the
  evidence run, and `src/app/` was regrouped by role into `shell/`, `canvas/`, `menus/`, `panels/`,
  `editing/`, `files/`, and `ui/` with the benchmark window moved to `src/bench/`. Nothing was
  renamed and no behavior changed: 99 import specifiers rewritten, identical bundle hash, 119/119
  tests, and 37/37 packaged smoke steps. The audit and the layout decision are in `docs/PLAN.md`
  and `docs/DECISIONS.md`.

## Next

- **Phase 1 is complete** (see the section at the top of this file). Phase 2 now has an ECC-derived,
  dependency-ordered planning set: issues #64-#71 under epic #5 and the proposed plan in
  `docs/PLAN.md`. They are not agent-ready: multi-artboard coordinates, clipboard scope, RGB paint
  scope/initial blend modes, and vector clipping representation need owner decisions before any
  implementation starts. The one carry-over decision is the renderer: `PERF-01` stays open for the
  10,000-loose-primitives case recorded in issue #25.

### Older next-step notes, kept for context

- **Renderer gate amended by measurement (issue #25).** A candidate comparison ran
  end to end with criteria frozen before measurement, five packaged runs per
  candidate, on the same fixtures and protocol:
  - CanvasKit recorded-picture: 1,000 live layers 5.7 ms (pass), 10,000-leaf nested
    groups 19.2 ms (pass), 10,000 loose primitives 89.8 ms (**fail**); peak working
    set 861 MiB with a 271 MiB GPU process.
  - `vello_cpu` 0.3.0 built for wasm32 with SIMD128 (VectorCraft's rasterizer):
    1,000 live layers 8.3 ms (pass), 10,000-leaf groups 39.3 ms (fail), 10,000 loose
    primitives 125.6 ms (**fail**); peak working set 727 MiB; leak-clean.
  - VectorCraft's own native bench on this machine: 37.2 ms for 20,000 simpler
    shapes at 2880×1800 with worker threads (their README claims ~27 ms).
  - Not measured, not claimed: resvg-wasm/tiny-skia and CanvasKit WebGPU.
  - Outcome: no measured candidate meets 33 ms on 10,000 loose always-visible
    primitives, so the gate is **amended, not met**; CanvasKit recorded-picture is
    accepted with published limits and `PERF-01` stays open with revisit triggers.
    Evidence: `.ecc/benchmarks/renderer-comparison/`.

### Superseded next-step notes (everything listed here shipped during Phase 1)

- **Owner action: review and merge the aggregate-inverse pull request** (issue #34):
  a transaction may now contain many commands and undo/redo as one entry, and
  multi-object Hide/Lock are one undo step again. Classified big: it changes the
  command/undo model. Merged already: #21, #22, #24, #26, #27, #29, #31, #32, #30
  (slice 2), #33 (UI shell alignment).
- The UI shell alignment is merged (issue #28, PR #33), so the menu bar, tool palette,
  panel dock, theme tokens, and Illustrator-default shortcut map are the shell Phase 2
  builds into. `UI-01` stays `building` until save/reopen and platform coverage exist
  (#19) and the eighteen live divergences shrink.
- After #34: Phase 1 continues in order: #20 (layers and groups: interactive tree,
  reorder, group/ungroup, rename — composed edits are now one undo step), #16 (plain
  text), #17 (images), #19 (durable local documents, which also retires the missing
  File menu).
- If #34 is declined, the fallback is the #28 behavior: one history entry per node for
  multi-object flag changes, which is correct but diverges from Illustrator.
- **UI direction recorded and enforced (PRs #29 and #31).** Vectr's interface is a
  modern Illustrator (`AGENTS.md`, Product identity; `docs/DECISIONS.md`, 2026-10-14;
  catalog `UI-01`). Interface work must state its Illustrator mapping in its issue and
  pull request, divergence needs a recorded reason, and Adobe or VectorCraft assets,
  screenshots, or branding are never used.
- Issue #28 owns the shell alignment (menu bar, left tool palette, right panel dock,
  theme tokens, Illustrator-default shortcuts) and must land before Phase 2 adds
  tools, so no tool is built twice. Issue #20 must build the Illustrator-style Layers
  panel, docked in the same layout, with per-row visibility and lock.
- After #18 merges, Phase 1 continues in order: #20 (layers and groups), #16 (plain
  text), #17 (images), #19 (durable local documents) — one branch and one pull
  request each, with the UI mapping recorded for the slices that have an interface.
- `PERF-01` revisit triggers: wasm threads with COOP/COEP isolation, Phase 4
  profiling with culling and retained regions on realistic documents, or an
  owner-approved revision of the 10,000-loose-primitive limit.

## Known issues

The shipped product's current limits. Each is either a capability Vectr does not have yet or a
verification gap; none is a silent failure.

**Not built yet**

- Rulers, guides, grids, snapping, Smart Guides, and multiple artboards (`CAN-01`, `CAN-02`;
  Phase 2).
- Direct selection, lasso, anchor-level editing, and pen/Bézier paths (`SEL-01`, `PATH-02`).
- Object transforms — move, scale, rotate, reflect, shear, and numeric X/Y/W/H editing — plus
  align and distribute (`SEL-02`, `SEL-03`). The clipboard is absent: Ctrl+C / Ctrl+X / Ctrl+V
  and Ctrl+D are unbound, so copy, cut, paste, and Illustrator's paste offset do not exist.
  Duplicate does exist — the Layers panel foot, its flyout, the canvas and row context menus, and
  the Control panel's Selection row — but with no Object-menu item and no chord, since
  Illustrator's Ctrl+D is Transform Again.
- Appearance beyond a fill and the Line tool's stroke weight: stroke alignment, caps, joins,
  dashes, opacity, blend modes, gradients, and named swatches (`PAINT-01`–`PAINT-03`,
  `APP-01`). Properties and Appearance therefore report geometry and stroke as read-only values
  rather than offering controls that would change nothing.
- Isolation mode, vector clipping masks, compound paths, and Pathfinder-style booleans
  (`DOC-02`, `APP-02`, `PATH-04`, `BOOL-01`).
- Area text, text on a path, threaded text, and character/paragraph styles (`TYPE-01`–`TYPE-03`).
- Compiled React/Tailwind output itself: `COMP-01` and `COMP-02` are deferred until the core
  parity gate, although the document model is already the compiler's intended input.

**Verification gaps**

- No external GUI automation harness. Interaction evidence comes from `npm run smoke`, which
  drives the real DOM with scripted pointer and key events; native dialogs, true OS-level input,
  and the window close guard are covered by their pure logic and by construction rather than by
  driving the window.
- Platform coverage is Windows only. macOS and Linux build and launch are unverified, which is
  why catalog rows stay `building` rather than `verified`.
- No knowledge graph exists (`graphify-out/graph.json` is absent), so graph-first source
  exploration is unavailable until one is generated.
- The deferred Tauri comparison still cannot build on this machine (no MSVC linker). It is
  non-blocking and its temporary harness sits outside the repository.

**Accepted limits, recorded so they are not mistaken for defects**

- `PERF-01` is amended, not met: the frozen 1,000-shape document renders at p95 1.0–1.3 ms, but
  10,000 loose always-visible primitives run 82–90 ms against the 33 ms gate. Revisit triggers
  are recorded in `docs/PARITY_CATALOG.md`.
- CanvasKit does not return its WASM and GPU allocations promptly, so a session that closes a
  large document sits at its high-water mark until the window restarts. The recorded budgets
  (600 MiB idle, 1,200 MiB stress) are asserted in the packaged `[vectr-memory]` report, and the
  decoded-image cache is bounded and returns to 0 after close.
- Recovery keeps one rolling snapshot with no merge, so a crash after a long unsaved session can
  lose state from before that session's last snapshot.
- One editor window and one document at a time; no tabs.
- Deliberate Illustrator divergences are listed in `docs/DECISIONS.md`, one list per slice that
  added one. The record deliberately does not assert a running total: the counts stated here and
  in the catalog drifted every time a slice closed or opened a difference, so they now point at
  the lists instead of restating a number.
- `.ecc/tmp/*` scratch files and `.ecc/issues/*.md` (issue bodies used for creation) are
  untracked working files.

## UI-01 modern Illustrator shell refinement (2026-10-16, issue #62)

**Merged** as PR [#63](https://github.com/lleoparden/vectr/pull/63) (merge commit `7d849ed`).
The slice gave the existing editor a clearer modern-Illustrator hierarchy — layered chrome,
restrained hover/active/focus states, a quiet tool rail, and visibly separated dock tabs — without
changing the fixed shell geometry or any command behavior, and put a visible **Place image** /
**Link** pair in the Control panel that delegates to the existing embed and linked image flows
instead of pretending images are a persistent drawing tool.

**Evidence at the branch head:** `npm run typecheck`, `npm run build`, `npm test` (145/145), and
`npm run smoke` including the packaged UI steps for both image controls, plus `git diff --check`.

**Recorded verification gap:** normal- and high-DPI Windows desktop visual inspection was **not**
performed — the available UI-automation environment exposed no native desktop window to inspect.
The merge rested on the packaged smoke evidence, and a visual pass at the minimum supported desktop
width (contrast, and the new control pair not clipping) is still outstanding. It is recorded on the
pull request as well, so it is not mistaken for a completed check.
