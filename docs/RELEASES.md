<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** — the vector editor that reads like Illustrator and writes React. **Every stroke in a stack now has
its own line style**, and the renderer finally paints the caps, dashes, and alignment the panels have been storing. The
native format moves to **v18**.

### What changed

- **Per-layer stroke controls**: each layer carries colour, weight, opacity, align, cap, join, dashes, and blend, with
  up/down reorder and Remove in Appearance. A new layer inherits the style of the stroke it was added above.
- **Stroke style is painted**: cap, join, dash, and inside/outside alignment now reach Skia for both the single stroke
  and every stack layer. Alignment clips to the outline at double width, so inside and outside show the half asked for.
- **Stacks repaint**: the bucket signature includes `fills` and `strokes`; editing a stack used to change the document
  without redrawing the picture.
- **Format v18**: `style.strokes` layers accept the optional line-style fields; older documents open unchanged and
  older builds refuse v18 cleanly.

### What is in this build

Everything from **0.6.5** — paths, booleans, compound paths, Simplify/Outline/Offset, live shapes, width profiles,
point/area/path/threaded/vertical text, Create Outlines, missing-font resolution, drop shadow, blur, glow, stacked
fills, and stacked strokes — plus transforms, gradients, blend modes, artboards, layers, images, autosave, and crash
recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (404 tests); `npm run smoke` (177 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Stack layers are solid colours**: no per-layer gradients, patterns, width profiles, or image fills. Reorder is
  arrows in Appearance, not drag, and each stack replaces its single fill/stroke rather than composing with it.
- Stroke stacks apply to vector shapes; text keeps its single fill and does not draw a stroke.
- Effects apply to vector shapes only; caches are parameter-keyed rather than budget-evicted.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.
- Phase 5 limits stand: Live Paint paints regions not edges, Divide faces are flattened, width profiles are per
  anchor, and a compound's own stroke is not outlined.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **404 unit tests**, production build, and the packaged steps across six reports.
- New packaged steps edit a stroke layer's dashes and cap through the Appearance controls and reorder the stack.
- Unit tests pin the per-layer round trip and inverse, refusal of unknown caps/joins/alignments and unusable dash
  patterns, a tampered document refused by validation, and the stack fields in the content signature.

</details>
