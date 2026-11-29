<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** — the vector editor that reads like Illustrator and writes React. **Shapes can carry a stack of
strokes** now, completing the first appearance-stack pass; the native format moves to **v17**.

### What changed

- **Stacked strokes**: up to eight solid stroke layers per shape with colour, width, opacity, and blend, painted
  bottom-to-top. Appearance lists them with colour/Remove plus Add stroke layer; Object exposes Add Stroke Layer. Each
  change is one undo entry, and the renderer plus bucket signature carry the stack so edits repaint.
- **Format v17**: `style.strokes` is optional and replaces the single stroke when present; older documents open
  unchanged and older builds refuse v17 cleanly.

### What is in this build

Everything from **0.6.4** — paths, booleans, compound paths, Simplify/Outline/Offset, live shapes, width profiles,
point/area/path/threaded/vertical text, Create Outlines, missing-font resolution, drop shadow, blur, glow, and stacked
fills — plus transforms, gradients, blend modes, artboards, layers, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (400 tests); `npm run smoke` (175 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Stacked fills and strokes are solid layers only**; no per-layer gradients, no reorder, and each stack replaces its
  single fill/stroke rather than composing with it. Strokes ignore cap/join/dash per layer.
- Effects apply to vector shapes only; caches are parameter-keyed rather than budget-evicted.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.
- Phase 5 limits stand: Live Paint paints regions not edges, Divide faces are flattened, width profiles are per
  anchor, and a compound's own stroke is not outlined.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **400 unit tests**, production build, and **175 packaged steps** across six reports.
- New packaged step adds a second stroke layer, asserts the stack, and undoes.
- Unit tests pin the stroke-stack round trip and inverse, and refusal of an empty stack and a negative width.

</details>
