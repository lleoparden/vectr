<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **art brushes**: turn a vector shape into reusable brush art and stamp it along a stroke path.
The native format moves to **v25**.

### What changed

- **Appearance ▸ Stroke** gains a Brush picker and **New brush from shape**. A brush is document data (up to 64 named
  single-shape artworks); Weight sets the stamp scale, and the brush art supplies its own colours.
- **Rendering** follows the path tangent using Skia's contour measure, spacing stamps by the scaled art width, so the
  artwork follows straight and curved outlines. A brushed object replaces its stroke stack with the brush stroke.
- **Format v25**: `brushes` and `brushId` are optional; older documents open unchanged and older builds refuse v25
  cleanly. A brush in use cannot be removed.
- **Honest limits:** one vector-shape artwork per brush, stamped rather than stretched around the path, no scatter or
  pattern brush variants, no brush editing/rename UI, and brush art effects are ignored.

### What is in this build

Everything from **0.7.7** — symbols and grid sets, Recolour Artwork, pattern swatches/fills, Effect Gallery, Phase 7.2
transparency (group opacity/blend/isolate, knockout groups, opacity and clipping masks), per-layer gradients,
reorderable effects, paths, booleans, compound paths, Simplify/Outline/Offset, live shapes, width profiles,
point/area/path/threaded/vertical text, Create Outlines, missing-font resolution, stacked fills, and stacked strokes —
plus transforms, gradients, blend modes, artboards, layers, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (472 tests); `npm run smoke` (197 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Art brushes stamp one shape**; they do not stretch artwork around a path, have no scatter/pattern variants, and
  cannot be renamed or edited. Brush art effects are ignored, and a brush replaces the stroke stack.
- Symbol instances are snapshots, so editing one does not update the definition; sets are grids, not a sprayer.
- Recolour is an HSL shift only; patterns paint the single fill only.
- Mesh and freeform gradients remain, so 7.5 is in progress; 7.4 is complete in scope.
- The Effect Gallery is a seven-preset catalogue; knockout groups are vector-shape only.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **472 unit tests**, production build, and **197 packaged steps** across six reports.
- New packaged step turns a shape into an art brush through Appearance and asserts the brush reference, stroke, and
  document brush.
- Unit tests pin brush round trip/inverse, duplicate/type refusals, the removal guard, validator reference, scene
  resolution, signature, save/reopen, and create/apply/clear actions.
- The rendered proof (`docs/evidence/art-brushes-0.7.8.png`) shows brushed rectangle and ellipse outlines with the
  Brush controls.
- A 200-brushed-shape fixture measured **390 MiB working set / 445 MB private** on a fresh profile, inside the 600 MiB
  idle budget.

</details>
