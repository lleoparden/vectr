<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** closes **Phase 7.2 — Transparency**. Appearance stacks, per-layer gradients, opacity and clipping
masks, group opacity/blend/isolate, and knockout groups are all in this build. Release numbering now names the phase and
slice directly: this is Phase 7, slice 2.

### What changed

- **Transparency is complete in scope**: group opacity, group blend mode, Isolate Blending, and knockout groups for
  vector-shape children, alongside group-owned luminance opacity masks and clipping masks. Groups composite as one unit,
  so overlapping children no longer darken twice.
- **Knockout**: each direct vector-shape child erases the siblings beneath it before painting. The shape-only rule is
  enforced on enable, insert, move, and load rather than approximated.
- **Appearance stacks**: multiple fills and strokes with per-layer colour, opacity, blend, line style, two-stop
  gradients, and reorder; a reorderable shadow/glow stack with one object blur.
- **Format v22**: group transparency and knockout fields are optional; older documents open unchanged.

### What is in this build

Everything from **7.1** — paths, booleans, compound paths, Simplify/Outline/Offset, live shapes, width profiles,
point/area/path/threaded/vertical text, Create Outlines, missing-font resolution, effects, stacked fills and strokes,
per-layer gradients, and group transparency — plus transforms, gradients, blend modes, artboards, layers, images,
autosave, and crash recovery.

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

- **Knockout is vector-shape only**; group, text, and image children are refused. Effects are not part of the
  knocked-out silhouette, and stroke bands are erased centred.
- Groups have no effects of their own. Masks are group-owned, vector-only, solid-fill luminance; hit testing ignores
  masked-out alpha.
- Per-layer gradients are two stops; a per-layer radial is centred with a fixed radius. There is no effect gallery or
  per-effect visibility switch.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **439 unit tests**, production build, and **189 packaged steps** across six reports.
- Artifact verification: 67 checks against the packaged ASAR from this source.
- Rendered proofs for knockout groups, transparency groups, opacity-mask regression, per-layer gradients, effect
  stacks, and stroke styles are in `docs/evidence/`.
- Memory fixtures: 300 knockout groups at 414 MiB working set, 300 transparent groups at 433 MiB, 1,200 gradient layer
  paints at 418 MiB, and 1,200 effect entries at 447 MiB, all inside the 600 MiB idle budget.

</details>
