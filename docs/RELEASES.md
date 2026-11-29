<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** — the vector editor that reads like Illustrator and writes React. **Knockout groups** finish the
transparency work: inside a knockout group, each object clears its siblings beneath it instead of blending. The native
format moves to **v22**.

### What changed

- **Knockout groups**: a group in Appearance can be marked Knockout. Each direct child erases the parts of the
  siblings beneath it before painting, so a 50% overlap shows only the top member instead of a darker blend. The flag is
  one undo entry and composes with group opacity, group blend, isolate, and masks.
- **Refused when ambiguous**: knockout needs vector-shape direct children. Enabling it with a group, text, or image
  child is refused, and inserting or dragging such a child into a knockout group is refused by the destination
  validator; a hand-edited file is rejected on load. The panel explains the rule instead of showing a dead control.
- **Format v22**: `knockout` is an optional group flag; older documents open unchanged and older builds refuse v22
  cleanly. The renderer opens a group layer even at opacity 1 so erasing happens against the group's own backdrop.

### What is in this build

Everything from **0.6.10** — group opacity/blend/isolate, opacity and clipping masks, reorderable effects, per-layer
gradients, paths, booleans, compound paths, Simplify/Outline/Offset, live shapes, width profiles,
point/area/path/threaded/vertical text, Create Outlines, missing-font resolution, drop shadow, blur, glow, stacked
fills, and stacked strokes — plus transforms, gradients, blend modes, artboards, layers, images, autosave, and crash
recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (439 tests); `npm run smoke` (189 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Knockout is vector-shape only.** Group, text, and image children are refused rather than approximated; effects are
  not part of the knocked-out silhouette, and stroke bands are cleared at the centred width.
- Groups have no effects of their own; effects remain on filled vector shapes. Masks are group-owned, vector-only,
  solid-fill luminance; hit testing ignores masked-out alpha.
- Per-layer gradients are two stops; a per-layer radial is centred with a fixed radius. The effect stack is
  reorderable, but there is no effect gallery or per-effect visibility switch.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **439 unit tests**, production build, and **189 packaged steps** across six reports.
- New packaged step turns a group into a knockout group through the real Appearance control.
- Unit tests pin the flag round trip and inverse, the enable/insert/move/load refusals, the scene layer and member
  flags, save/reopen, and the action with undo.
- The rendered proof (`docs/evidence/knockout-groups-0.6.11.png`) compares a normal 50% group with a knockout 50%
  group: the overlap is darker in the first and shows only the top member in the second.
- A 300-knockout-group fixture (600 shapes) measured **414 MiB working set / 488 MB private** on a fresh profile,
  inside the 600 MiB idle budget.

</details>
