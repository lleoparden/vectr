<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** begins **Phase 8** with **SVG export**: the active artboard becomes a standalone SVG with vector
geometry, groups, gradients, strokes, and text.

### What changed

- **File ▸ Export SVG…** writes the active artboard. The save dialog and disk write live in the desktop main process;
  the mapping is a pure document-to-SVG function, so it is testable without Electron.
- **Exported:** groups with opacity/blend, rect/ellipse/line/polygon/star/arc/path geometry, solid fills and strokes
  with cap/join/dash, multi-stop linear/radial gradients, and one-line text. Hidden nodes are omitted.
- **Not exported (documented):** images (a comment marks each), effects, masks/clips, knockout, patterns, art brushes,
  freeform/mesh fields, stroke alignment/width profiles, and text wrapping. Group rotation is exported about the SVG
  origin.
- **No format change**: documents stay at v27.

### What is in this build

Everything from **0.8.0** — Phase 7 complete: appearance stacks, transparency, effects and gallery, patterns, symbols
and grid sets, art brushes, Recolour, freeform and grid mesh gradients, per-layer gradients, stacked fills/strokes,
paths, booleans, text, artboards, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (485 tests); `npm run smoke` (200 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **SVG export is a documented subset**, not a round-trip guarantee; the limits above are intentional.
- SVG import, SVGZ, PDF, and `.ai` interchange are not built yet.
- Mesh gradients are regular grids; freeform points are numeric fields; art brushes stamp rather than stretch.
- Symbol instances are snapshots; sets are grids; Recolour is an HSL shift.
- Character/paragraph styles remain the Phase 6 exception.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **485 unit tests**, production build, and **200 packaged steps** across six reports.
- New packaged step exports the current document through the desktop bridge and reads the SVG back (9,275 bytes).
- Unit tests pin the viewport/artboard offset, group opacity, primitive and path geometry, gradient defs, text
  escaping, hidden omission, and the explicit image-omission comment.
- The exported artifact is `docs/evidence/svg-export-0.8.1.svg`.

</details>
