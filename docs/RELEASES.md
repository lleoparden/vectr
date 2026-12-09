<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version> opens the Phase 10 compiler up for inspection**: File ▸ Preview React Export now shows the
compiled scene beside the source artboard, reports how faithfully every layer maps, and reads the emitted TSX back
to prove it still represents the document.

### What changed

- **Preview before writing.** File ▸ Preview React Export opens the active artboard beside a value preview of the
  compiled scene. The preview resolves the emitted Tailwind values inline; the panel says plainly that a
  developer's own Tailwind build resolves the real classes, so the preview is never mistaken for a browser render.
- **Every layer gets an outcome.** Each exported component is `exact`, `approximate`, or `omitted`, with the
  reasons that produced it: first fill/stroke layer, pattern/brush/mesh fallback, image crop and raster mask, text
  on a path, threaded or vertical text, group rotation, opacity masks, knockout, unsupported clips, and missing
  assets. The generated header carries the same warnings.
- **A real round trip.** The dialog reads the emitted TSX with a parser constrained to Vectr's own output grammar and
  compares component names, positions, sizes, text, asset paths, fills, and SVG geometry against the document. A
  clean document reports zero differences; a changed class, fill, text run, asset path, or malformed file is named
  by component and field instead of being trusted.
- **The output is unchanged.** Compiler output remains byte-identical to 0.11.1, pinned by a golden test against the
  recorded evidence file. The preview adds analysis and a dialog, not a second emitter.
- **No execution, no new dependency.** The dialog never evaluates generated TSX, imports no DOM, and adds no runtime
  to the exported file.

### What is in this build

Everything from **0.11.1** — Phase 10.2's image assets, SVG gradients, and clipping masks — and **0.11.0**, the
one-component-per-layer compiler — plus the editor, path, type, appearance, and file-interchange work before it.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (538 tests); `npm run smoke` (212 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- The preview is a value preview: it does not execute the generated TSX or bundle Tailwind. There is no pixel-diff
  overlay against the canvas yet.
- Image crop and raster masks export the full asset and a warning; there is no cropped or masked copy yet.
- Opacity masks, knockout groups, group rotation, and text gradients remain warnings.
- A group used as a clip child and line/open-arc clip shapes warn instead of producing a `clipPath`.
- Fill/stroke stacks use the first layer; patterns, brushes, freeform/mesh fall back to solid.
- Text on a path, threaded text, and vertical text are exported as straight horizontal frames.
- A generated support matrix (10.4) is still ahead.
- Native `.ai`/EPS and font embedding remain deferred from Phase 8.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **538 unit tests** (including 13 compiler tests, 7 round-trip tests, and syntactic TSX
  parsing), production build.
- **212 packaged steps** (was 209), including a real File ▸ Preview React Export run that opens the dialog, finds
  the source snapshot and compiled scene, reports four exact components with zero round-trip differences, then
  reopens with a pattern layer and names its approximation and reason.
- Generated TSX and asset receipt: `docs/evidence/react-assets-0.11.1.tsx`,
  `docs/evidence/react-assets-0.11.1.json`. The golden test compiles that scene and compares byte-for-byte.
- Preview evidence: `docs/evidence/react-preview-0.11.2.png` (the dialog on a four-layer document) and
  `docs/evidence/react-preview-0.11.2.json` (counts, outcomes, round-trip result, and assertions).
- Contract, outcome vocabulary, and matrix: [`docs/COMPILER.md`](docs/COMPILER.md).

</details>
