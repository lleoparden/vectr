<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **Recolour Artwork**: rotate hue, scale saturation, and shift lightness across the selection's
fills, strokes, gradient stops, stacked paint layers, and shadow/glow colours in one undo entry.

### What changed

- **Object ▸ Recolour Artwork…** offers Hue (-180°..180°), Saturation (0..200%), and Lightness (-100..100) with
  Reset, Apply, and Cancel. Apply is one undo entry and closes the dialog.
- **Every painted colour moves together**: solid fills and strokes, both gradient stops in the single style, every
  layer's colour and gradient in the fill/stroke stacks, and shadow/glow colours. Images and pattern-filled objects are
  skipped because their colour is shared or pixel data.
- **No format change**: the shift is applied through the existing `setStyle` command, so documents stay at v23 and
  history, locking, and validation use the existing doors.
- **Honest scope**: a hue/saturation/lightness shift only — no palette mapping or per-colour replacement, and no live
  preview before Apply.

### What is in this build

Everything from **0.7.4** — pattern swatches and fills, Effect Gallery, Phase 7.2 transparency (group
opacity/blend/isolate, knockout groups, opacity and clipping masks), per-layer gradients, reorderable effects, paths,
booleans, compound paths, Simplify/Outline/Offset, live shapes, width profiles, point/area/path/threaded/vertical text,
Create Outlines, missing-font resolution, stacked fills, and stacked strokes — plus transforms, gradients, blend modes,
artboards, layers, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (456 tests); `npm run smoke` (193 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Recolour is an HSL shift**: no assign-colours, colour groups, palette mapping, or per-colour replacement, and no
  live preview. Pattern-filled objects and images are skipped.
- Art brushes and symbols/sets are not built; 7.4 remains in progress.
- Mesh and freeform gradients are not built; 7.5 remains in progress.
- Patterns paint the single fill only; a fill stack wins and ignores the pattern. The tile is a raster shader and the
  four motifs are built-in.
- The Effect Gallery is a seven-preset catalogue, not a filter engine.
- Knockout groups are vector-shape only; effects are not part of the knocked-out silhouette.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **456 unit tests**, production build, and **193 packaged steps** across six reports.
- New packaged step opens Recolour Artwork, sets Hue 120, applies, asserts the resulting fill, and undoes.
- Unit tests pin HSL round trip and shift values, every style location, input immutability, the pattern skip, one-entry
  apply plus undo, identity/pattern/locked refusals, and the dialog flag.
- The rendered proof (`docs/evidence/recolour-0.7.5.png`) shows the dialog over a three-object selection.

</details>
