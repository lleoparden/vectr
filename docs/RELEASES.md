<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **symbols**: turn a group into reusable artwork, place instances, and detach one into an
ordinary group. The native format moves to **v24**.

### What changed

- **Object ▸ Symbols…** creates a symbol from one selected group, lists document symbols with their instance counts,
  places an instance at the active artboard's centre, and detaches the selected instance into an ordinary group.
- **Instances stay ordinary groups** carrying `symbolId` and a fresh-id snapshot of the definition, so layers,
  transforms, duplicate, hit testing, and undo work exactly as before. Defining a symbol does not change the drawing.
- **Document data**: up to 64 named definitions, each a group; a symbol still placed cannot be removed. `defineSymbol`
  has an exact batch inverse, and `setSymbolRef` detaches/restores an instance.
- **Honest limits**: editing an instance does **not** update the definition (there is no Edit Symbol flow yet), symbol
  sets are not built, definitions are not shown in Layers, and placement uses the artboard centre rather than a click.

### What is in this build

Everything from **0.7.5** — Recolour Artwork, pattern swatches/fills, Effect Gallery, Phase 7.2 transparency (group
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

**From source:** `npm install`, `npm run dev`; `npm test` (464 tests); `npm run smoke` (195 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Instances are snapshots**: editing one does not update the definition; no Edit Symbol/update flow, no symbol sets,
  and definitions are not shown in the Layers panel. Placement is at the artboard centre.
- Art brushes and scatter/pattern brushes are not built; 7.4 remains in progress.
- Recolour is an HSL shift only; pattern-filled objects and images are skipped.
- Patterns paint the single fill only; a fill stack wins. The tile is a raster shader with four built-in motifs.
- Mesh and freeform gradients remain, so 7.5 is in progress.
- The Effect Gallery is a seven-preset catalogue; knockout groups are vector-shape only.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **464 unit tests**, production build, and **195 packaged steps** across six reports.
- New packaged steps create a symbol from a group, place an instance, and detach it through the real Symbols dialog.
- Unit tests pin the definition/inverse, fresh child ids per instance, detach/undo, the removal guard, validator
  reference refusal, save/reopen, scene unchanged, and create/place/detach actions.
- The rendered proof (`docs/evidence/symbols-0.7.6.png`) shows the dialog with two instances and the Detach action.
- A 300-instance symbol fixture (600 shapes plus the definition) measured **403 MiB working set / 469 MB private** on
  a fresh profile, inside the 600 MiB idle budget.

</details>
