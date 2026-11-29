<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** — the vector editor that reads like Illustrator and writes React. **Groups have their own
transparency**: opacity, blend mode, and Isolate Blending, compositing the subtree as one unit. The native format moves
to **v21**.

### What changed

- **Group transparency**: select a group and set its opacity, blend mode, and Isolate Blending in Appearance. The
  group composites as one unit, so overlapping children darken once instead of per child, and Isolate Blending keeps
  the children's blend modes inside the group.
- **One transparency chain**: the scene now describes group layers, mask fields, and mask content in document order.
  A group layer wraps its own mask, nested groups and masks interleave correctly, and the existing opacity masks moved
  onto the same mechanism.
- **Format v21**: `opacity`, `blendMode`, and `isolated` are optional group fields; older documents open unchanged and
  older builds refuse v21 cleanly. Default values serialize as absent keys, and undo restores the exact field layout.

### What is in this build

Everything from **0.6.9** — reorderable effect stack, per-layer gradients, opacity and clipping masks, paths,
booleans, compound paths, Simplify/Outline/Offset, live shapes, width profiles, point/area/path/threaded/vertical text,
Create Outlines, missing-font resolution, drop shadow, blur, glow, stacked fills, and stacked strokes — plus
transforms, gradients, blend modes, artboards, layers, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (433 tests); `npm run smoke` (188 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Knockout groups are not built.** Group opacity, group blend, and isolate blending ship; objects inside a knockout
  group do not yet knock each other out.
- Groups have no effects of their own; effects remain on filled vector shapes. Group blending uses the same sixteen
  modes as objects.
- Masks are group-owned, vector-only, solid-fill luminance; text/image/gradient masks are refused, mask stroke and
  effects are ignored, and hit testing ignores masked-out alpha.
- Per-layer gradients are two stops; a per-layer radial is centred with a fixed radius. The effect stack is
  reorderable, but there is no effect gallery or per-effect visibility switch.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **433 unit tests**, production build, and **188 packaged steps** across six reports.
- New packaged step sets a group to 50% opacity, multiply, and isolated through the real Appearance controls.
- Unit tests pin the command round trip and inverse, locked/range/blend refusals, the validator, layer-chain order with
  a group and mask, nested group layers, signature changes, save/reopen, and the three group actions.
- Rendered proof (`docs/evidence/transparency-groups-0.6.10.png`) shows a 50% group, a multiplied group, and a masked
  group; (`docs/evidence/masks-regression-0.6.10.png`) re-renders the earlier mask cases unchanged after the chain
  refactor.
- A 300-group fixture (660 shapes, 60 masks, 300 group layers) measured **433 MiB working set / 579 MB private** on a
  fresh profile, inside the 600 MiB idle budget.

</details>
