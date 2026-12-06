<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version> finishes the Phase 10 asset pass**: File ▸ Export React… now writes the images a drawing uses as
real files beside the TSX, paints gradients inside inline SVG shapes, and compiles group clipping masks.

### What changed

- **Image assets are emitted.** Each referenced image becomes `./assets/<sha256>.<png|jpg>` beside the chosen TSX;
  the main process writes assets first and the TSX last, so a failure leaves the previous export intact. A missing
  descriptor or unsupported MIME type refuses the export with a named error instead of a broken `src`.
- **Gradients work inside inline SVG.** Line, polygon, star, arc, and path components emit `<defs>` and paint fills and
  strokes with `url(#...)`, using the same bounding-box mapping as SVG export.
- **Vector clipping masks compile.** A group's clip object becomes a deterministic `clipPath`, and the clip object is
  not painted as a visible layer.
- **Remaining image limits are explicit:** crop and raster masks, opacity masks, knockout groups, group rotation, text
  gradients, group clip children, and line/open-arc clips warn in the generated header.
- **No runtime**: the TSX still imports nothing and targets React's automatic JSX runtime. Components, names, and
  Tailwind mapping are unchanged from 0.11.0.

### What is in this build

Everything from **0.11.0** — Phase 10.1's one-component-per-layer compiler and the editor, path, type, appearance,
and file-interchange work before it.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (531 tests); `npm run smoke` (209 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- Image crop and raster masks export the full asset and a warning; there is no cropped or masked copy yet.
- Opacity masks, knockout groups, group rotation, and text gradients remain warnings.
- A group used as a clip child and line/open-arc clip shapes warn instead of producing a `clipPath`.
- Fill/stroke stacks use the first layer; patterns, brushes, freeform/mesh fall back to solid.
- Text on a path, threaded text, and vertical text are exported as straight horizontal frames.
- Export preview and round-trip comparison (10.3) and a generated support matrix (10.4) are still ahead.
- Native `.ai`/EPS and font embedding remain deferred from Phase 8.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **531 unit tests** (including 13 compiler tests and syntactic TSX parsing), production build.
- **209 packaged steps** (was 207), including a real File ▸ Export React run that writes a gradient path, a clipped
  group, and an 89-byte PNG, reads the asset back, and finds `clipPath` and `url(#` in the TSX.
- Generated TSX and asset receipt: `docs/evidence/react-assets-0.11.1.tsx`,
  `docs/evidence/react-assets-0.11.1.json`.
- Contract/matrix: [`docs/COMPILER.md`](docs/COMPILER.md).

</details>
