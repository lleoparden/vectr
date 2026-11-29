<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** — the vector editor that reads like Illustrator and writes React. **Every fill and stroke layer can
now paint its own gradient**, and fill layers finally get the per-layer controls strokes already had. The native format
moves to **v20**.

### What changed

- **Per-layer gradients**: any layer in a fill or stroke stack can be solid or a linear/radial gradient with its own
  opacity and blend. Appearance edits the type, angle, and From/To colours; the renderer builds the shader in the
  node's own box, so a gradient travels with the object.
- **Fill-layer parity**: fill rows now carry colour, opacity, blend, up/down reorder, and Remove — the same per-layer
  treatment stroke rows have. Adding a layer to a gradient-filled or gradient-stroked shape seeds the stack from that
  gradient instead of dropping it.
- **One gradient definition**: the command that accepts a layer gradient and the document validator use the same
  checks for stops, offsets, colours, endpoints, and radial radius.
- **Format v20**: `FillLayer.gradient` and `StrokeLayer.gradient` are optional; older documents open unchanged and
  older builds refuse v20 cleanly.

### What is in this build

Everything from **0.6.7** — opacity masks, clipping masks, paths, booleans, compound paths, Simplify/Outline/Offset,
live shapes, width profiles, point/area/path/threaded/vertical text, Create Outlines, missing-font resolution, drop
shadow, blur, glow, stacked fills, and stacked strokes with per-layer line style — plus transforms, gradients, blend
modes, artboards, layers, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (421 tests); `npm run smoke` (185 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Per-layer gradients are two stops** (type, angle, From, To), and a per-layer radial is centred with a fixed
  radius. The single gradient in Properties still edits up to eight stops; a per-row eight-stop editor needs a
  selected appearance row, which is later work.
- A layer gradient always paints its own fill or stroke: no per-layer gradient target, width profile, pattern, or drag
  reordering. The effect stack is still three fixed toggles, not a reorderable list.
- **Masks are group-owned, vector-only, solid-fill luminance**: text/image/gradient masks are refused, mask stroke and
  effects are ignored, and hit testing ignores masked-out alpha. Isolation and knockout groups are not built.
- Effects apply to vector shapes only; caches are parameter-keyed rather than budget-evicted.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.
- Phase 5 limits stand: Live Paint paints regions not edges, Divide faces are flattened, width profiles are per
  anchor, and a compound's own stroke is not outlined.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **421 unit tests**, production build, and **185 packaged steps** across six reports.
- New packaged steps turn on a fill layer's gradient, change its type and angle, reorder the fill, and turn on a
  stroke layer's gradient through the real Appearance controls.
- Unit tests pin the per-layer round trip and inverse, the shared gradient refusals, a tampered document rejected by
  validation, save/reopen, signature changes, stack seeding from the single gradient, and the fill/stroke actions.
- The rendered proof (`docs/evidence/layer-gradients-0.6.8.png`) shows a radial fill over a translucent layer, a
  gradient stroke over a solid base stroke, and a linear fill.
- A 400-shape fixture carrying 1,200 gradient layer paints measured **418 MiB working set / 477 MB private** on a
  fresh profile, inside the 600 MiB idle budget.

</details>
