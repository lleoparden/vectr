<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **grid symbol sets**: place a rows × columns array of one symbol's instances from the Symbols
dialog, grouped as one undo entry.

### What changed

- **Rows, Columns, and Gap** in Object ▸ Symbols… place a grid of the selected symbol at the active artboard's centre.
  A set is a normal group of snapshot instances, so it transforms, ungroups, and undoes like any group.
- **Instance counts** in the dialog include the set's instances, and individual Place/Detach still work.
- **No format change**: sets are ordinary groups; documents stay at v24.
- **Honest limit**: this is a grid set, not Illustrator's Symbol Sprayer or set-editing tools. Instances remain
  snapshots, so editing one does not update the definition.

### What is in this build

Everything from **0.7.6** — symbols and instances, Recolour Artwork, pattern swatches/fills, Effect Gallery, Phase 7.2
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

**From source:** `npm install`, `npm run dev`; `npm test` (466 tests); `npm run smoke` (196 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Sets are grids, not a sprayer**; instances are snapshots, so editing one does not update the definition. No Edit
  Symbol flow, no set-editing tools, and definitions are not shown in Layers.
- Art brushes and scatter/pattern brushes are not built; 7.4 remains in progress.
- Recolour is an HSL shift only; pattern-filled objects and images are skipped.
- Patterns paint the single fill only; mesh and freeform gradients remain, so 7.5 is in progress.
- The Effect Gallery is a seven-preset catalogue; knockout groups are vector-shape only.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **466 unit tests**, production build, and **196 packaged steps** across six reports.
- New packaged step places a 2×3 symbol set through the dialog and undoes it.
- Unit tests pin grid size, symbol links, distinct child ids per instance, one-entry undo, and the full symbol suite.
- The rendered proof (`docs/evidence/symbol-sets-0.7.7.png`) shows the grid, rows/columns/gap fields, and instance
  count.

</details>
