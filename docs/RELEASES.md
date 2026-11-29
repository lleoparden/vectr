<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **pattern swatches and fills**: named two-colour tiles — dots, stripes, grid, and checks —
created in Appearance and painted as repeating fills that move and scale with the object. The native format moves to
**v23**.

### What changed

- **Pattern swatches** are document data: up to 64 named patterns, each with a motif, foreground, background, and a
  2–128 scene-unit scale. A pattern still used by artwork cannot be removed, so a document never holds a dangling fill.
- **Pattern fills** repeat in the shape's own box, so they move and scale with the object. Appearance offers a Pattern
  picker, **New pattern**, and live Motif, Scale, Fore, and Back controls; editing a pattern updates every object using
  it. A fill stack takes precedence over a pattern, which takes precedence over the gradient and solid fill.
- **Format v23**: `patterns` and `patternId` are optional; older documents open unchanged and older builds refuse v23
  cleanly.
- **Deliberate limits:** single fill only (a fill stack ignores the pattern), four built-in motifs with no rotation or
  arbitrary geometry, text/image/line fills refused, a raster tile that extreme zoom can reveal, and no pattern
  deletion UI yet.

### What is in this build

Everything from **0.7.3** — Effect Gallery, Phase 7.2 transparency (group opacity/blend/isolate, knockout groups,
opacity and clipping masks), per-layer gradients, reorderable effects, paths, booleans, compound paths,
Simplify/Outline/Offset, live shapes, width profiles, point/area/path/threaded/vertical text, Create Outlines,
missing-font resolution, stacked fills, and stacked strokes — plus transforms, gradients, blend modes, artboards,
layers, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (450 tests); `npm run smoke` (192 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Patterns paint the single fill only**: a fill stack wins and ignores the pattern. Motifs are dots, stripes, grid,
  and checks with no rotation or custom artwork; the tile is a raster shader, so extreme zoom can show its resolution.
- Art brushes and symbols/sets are not built yet; 7.4 remains in progress.
- The Effect Gallery is a seven-preset catalogue, not a filter engine; presets replace the effect stack.
- Knockout groups are vector-shape only; effects are not part of the knocked-out silhouette.
- Per-layer gradients are two stops; freeform/mesh gradients and recolour remain 7.5.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **450 unit tests**, production build, and **192 packaged steps** across six reports.
- New packaged steps create a pattern through Appearance, assert the document swatch and fill reference, and change
  the motif live.
- Unit tests pin pattern round trip and inverse, duplicate/range refusals, edit-in-place, the removal guard, validator
  reference and text refusals, scene resolution, signature changes, save/reopen, and the New pattern/clear/edit actions.
- The rendered proof (`docs/evidence/pattern-fills-0.7.4.png`) shows a dots fill and a checks fill with the pattern
  controls.
- A 300-pattern-fill fixture with two swatches measured **396 MiB working set / 456 MB private** on a fresh profile,
  inside the 600 MiB idle budget.

</details>
