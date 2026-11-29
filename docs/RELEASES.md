<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds the **Effect Gallery**: seven documented looks built from the same shadow, glow, and blur
effects, applied from Object ▸ Effect Gallery in one click and one undo entry.

### What changed

- **Effect Gallery** (Object ▸ Effect Gallery…): Soft Shadow, Hard Shadow, Lift, Outer Glow, Neon, Dream, and Depth.
  Each card names its effect types; Apply replaces the selected vector shapes' effect stack, closes the dialog, and is a
  single undo entry.
- **Same effects, no second model**: presets are validated by the same effect validator as commands and files, so a
  gallery look cannot draw anything Appearance cannot. No format change; documents stay at v22.
- **Honest scope**: no preview thumbnails, and applying replaces rather than appends. The dialog says so.

### What is in this build

Everything from **0.7.2** — Phase 7.2 transparency (group opacity/blend/isolate, knockout groups, opacity and clipping
masks), per-layer gradients, reorderable effects, paths, booleans, compound paths, Simplify/Outline/Offset, live
shapes, width profiles, point/area/path/threaded/vertical text, Create Outlines, missing-font resolution, stacked
fills, and stacked strokes — plus transforms, gradients, blend modes, artboards, layers, images, autosave, and crash
recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (443 tests); `npm run smoke` (190 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **The gallery is presets, not a filter catalogue**: no previews, no image filters, and applying replaces the effect
  stack rather than adding to it. Text and images are skipped because effects remain vector-shape only.
- Knockout groups are vector-shape only; effects are not part of the knocked-out silhouette and stroke bands are erased
  centred.
- Groups have no effects of their own. Masks are group-owned, vector-only, solid-fill luminance; hit testing ignores
  masked-out alpha.
- Per-layer gradients are two stops; a per-layer radial is centred with a fixed radius.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **443 unit tests**, production build, and **190 packaged steps** across six reports.
- New packaged step opens the gallery and applies Lift through the dialog, asserting the two-shadow stack and one undo
  entry.
- Unit tests pin preset validity and unique ids, one-entry apply plus undo, text selections untouched, workspace
  open/close, and unknown-preset no-op.
- The rendered proof (`docs/evidence/effect-gallery-0.7.3.png`) shows the gallery and its seven presets over the canvas.

</details>
