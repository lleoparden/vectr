<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version> closes Phase 7.** The final feature is **rectangular grid mesh gradients**: a rows × columns grid of
colour nodes interpolated across the fill. The native format moves to **v27**.

### What changed

- **Mesh gradient** in the Fill section: Rows and Columns (2–6 each) and one colour field per node. Every edit is one
  undo entry and the fill updates live.
- **Rendering** samples the grid bilinearly into a cached 96×96 image, clips it to the shape, and draws it with the
  object's opacity and blend. Precedence is fill stack, pattern, mesh, freeform, gradient, solid.
- **Format v27**: `mesh` is an optional style field; older documents open unchanged and older builds refuse v27
  cleanly.
- **Honest limits:** a regular rectangular grid with implicit node positions — no arbitrary mesh lines, warping, or
  per-patch handles; a bounded raster field, so extreme zoom can soften it; single fill only.

### Phase 7 is complete in scope

Appearance stacks, per-layer gradients, transparency/knockout/opacity masks, effects and the Effect Gallery, patterns,
symbols and grid sets, art brushes, Recolour, freeform gradients, and grid mesh gradients all ship. Deliberate limits
are recorded per feature rather than implied.

### What is in this build

Everything from **0.7.9** plus mesh gradients: art brushes, symbols and grid sets, Recolour Artwork, pattern
swatches/fills, freeform gradients, Effect Gallery, Phase 7.2 transparency, per-layer gradients, reorderable effects,
paths, booleans, compound paths, Simplify/Outline/Offset, live shapes, width profiles, point/area/path/threaded/vertical
text, Create Outlines, missing-font resolution, stacked fills, and stacked strokes — plus transforms, gradients, blend
modes, artboards, layers, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (482 tests); `npm run smoke` (199 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Mesh is a regular grid**, not Illustrator's arbitrary mesh; no mesh warp or per-patch handles.
- Freeform points are colour/X/Y fields, not on-canvas handles; both fields are bounded rasters.
- Art brushes stamp one shape and do not stretch around a path; scatter/pattern brushes remain out of scope.
- Symbol instances are snapshots; sets are grids.
- Recolour is an HSL shift only; patterns paint the single fill only.
- The Effect Gallery is a seven-preset catalogue; knockout groups are vector-shape only.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **482 unit tests**, production build, and **199 packaged steps** across six reports.
- New packaged step toggles a 3×3 mesh, changes it to 2×3 through Appearance, and undoes.
- Unit tests pin mesh validation, corner/centre bilinear sampling, resize mapping, scene/signature changes,
  save/reopen, text refusal, and the one-entry set/clear/undo action.
- The rendered proof (`docs/evidence/mesh-gradients-0.8.0.png`) shows a 3×3 and a 3×4 mesh with the node grid.

</details>
