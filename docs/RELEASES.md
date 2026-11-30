<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **freeform gradients**: 2–16 colour points normalised to the object, edited in Appearance and
interpolated into one smooth fill. The native format moves to **v26**.

### What changed

- **Freeform gradient** in the Fill section seeds three points from the current fill; each point has a colour and X/Y
  percentages, with add/remove (2–16). Every edit is one undo entry and the fill updates live.
- **Rendering** bakes an inverse-distance-weighted colour field into a small cached image, clips it to the shape, and
  draws it with the object's opacity and blend. Precedence is fills stack, pattern, freeform, gradient, solid.
- **Format v26**: `freeform` is an optional style field; older documents open unchanged and older builds refuse v26
  cleanly.
- **Honest limits:** points are edited numerically in Appearance, not with on-canvas handles; the field is a 64×64
  raster scaled to the box, so extreme zoom can soften it; freeform paints the single fill only; mesh gradients remain.

### What is in this build

Everything from **0.7.8** — art brushes, symbols and grid sets, Recolour Artwork, pattern swatches/fills, Effect
Gallery, Phase 7.2 transparency (group opacity/blend/isolate, knockout groups, opacity and clipping masks), per-layer
gradients, reorderable effects, paths, booleans, compound paths, Simplify/Outline/Offset, live shapes, width profiles,
point/area/path/threaded/vertical text, Create Outlines, missing-font resolution, stacked fills, and stacked strokes —
plus transforms, gradients, blend modes, artboards, layers, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (476 tests); `npm run smoke` (198 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Freeform points have no on-canvas handles**; they are colour/X/Y fields. The interpolated field is a bounded raster.
- Mesh gradients are not built; 7.5 remains in progress.
- Art brushes stamp one shape and do not stretch around a path; scatter/pattern brushes remain out of scope.
- Symbol instances are snapshots; sets are grids.
- Recolour is an HSL shift only; patterns paint the single fill only.
- The Effect Gallery is a seven-preset catalogue; knockout groups are vector-shape only.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **476 unit tests**, production build, and **198 packaged steps** across six reports.
- New packaged step toggles a freeform gradient, asserts three points, adds a fourth, and undoes.
- Unit tests pin point validation, scene and signature changes, save/reopen, text refusal, and the one-entry
  set/clear/undo action.
- The rendered proof (`docs/evidence/freeform-gradients-0.7.9.png`) shows a rose and a blue freeform fill with the point
  controls.
- A 120-freeform-shape fixture measured **380 MiB working set / 438 MB private** on a fresh profile.

</details>
