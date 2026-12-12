<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version> closes Phase 10 with a generated support matrix**: every capability the React compiler maps,
approximates, or leaves out is one row of a single registry, and both the docs and the preview dialog read from it.

### What changed

- **One registry, no drift.** `src/file/reactMatrix.ts` lists every capability with its status (Supported, Partial,
  Fallback, Not exported). The compiler's fidelity warnings now read their text from it, and the table in
  `docs/COMPILER.md` is generated from it by `npm run matrix`; a test fails if the table is edited by hand or a
  warning has no row.
- **See the limits before exporting.** File ▸ Preview React Export lists the matrix rows your document hits, such as
  "Pattern fills: Fallback", beside the per-layer outcomes.
- **The output is unchanged.** Compiler output remains byte-identical to 0.11.2, pinned by the golden test.
- **No new dependency, no document change.**

### What is in this build

Everything from **0.11.2** — the export preview and round-trip comparison — **0.11.1**, image assets, SVG gradients, and
clipping masks, and **0.11.0**, the one-component-per-layer compiler — plus the editor, path, type, appearance, and file-interchange work before it.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (541 tests); `npm run smoke` (213 packaged steps).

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
- The matrix describes limits; it does not remove any. Every warned feature above still waits for a later slice.
- Native `.ai`/EPS and font embedding remain deferred from Phase 8.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **541 unit tests** (including 13 compiler tests, 7 round-trip tests, 3 matrix drift tests, and syntactic TSX
  parsing), production build.
- **213 packaged steps** (was 212), including the File ▸ Preview React Export run, which now also finds the
  "Pattern fills: Fallback" matrix row for a document with a pattern layer.
- Generated TSX and asset receipt: `docs/evidence/react-assets-0.11.1.tsx`,
  `docs/evidence/react-assets-0.11.1.json`. The golden test compiles that scene and compares byte-for-byte.
- Contract, outcome vocabulary, and matrix: [`docs/COMPILER.md`](docs/COMPILER.md).

</details>
