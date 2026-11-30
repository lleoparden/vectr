<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **SVG import**: open an SVG as a new editable document. The importer is strict — unsupported
features refuse the import with named reasons instead of dropping artwork.

### What changed

- **File ▸ Import SVG…** reads the file in the desktop main process, parses it with a testable XML reader, validates the
  result, and opens a new unsaved document. Dirty work is refused, never discarded.
- **Supported:** groups with translate/scale/rotate, opacity and inherited styles; rect/circle/ellipse/line/polygon/
  polyline/path (M/L/H/V/C/S/Q/T/Z), solid and gradient fills, strokes with width/cap/join/dash, `fill="none"` via a new
  fill-opacity field, and one-line text.
- **Format v28**: optional `Style.fillOpacity`; older documents open unchanged and older builds refuse v28 cleanly.
- **Strict limits:** arcs, matrix/skew transforms, user-space gradients, external CSS/classes, images, filters,
  masks/clips, patterns, brushes, freeform/mesh, and `use`/`symbol` are refused with warnings.

### What is in this build

Everything from **0.8.1** — SVG export, Phase 7 complete (appearance stacks, transparency, effects and gallery,
patterns, symbols and grid sets, art brushes, Recolour, freeform and grid mesh gradients), plus paths, booleans, text,
artboards, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (489 tests); `npm run smoke` (201 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **SVG import is a strict subset**, not a general SVG engine; unsupported features refuse the file with warnings.
- SVGZ, PDF, and `.ai` interchange are not built yet.
- Mesh gradients are regular grids; freeform points are numeric fields; art brushes stamp rather than stretch.
- Symbol instances are snapshots; sets are grids; Recolour is an HSL shift.
- Character/paragraph styles remain the Phase 6 exception.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **489 unit tests**, production build, and **201 packaged steps** across six reports.
- New packaged step imports the SVG exported earlier back into 47 editable top-level nodes.
- Unit tests pin the supported subset mapping, gradients/strokes/fill opacity, strict warnings, malformed XML refusal,
  and an export→import round trip.
- The rendered proof (`docs/evidence/svg-import-0.8.2.png`) shows the imported artwork and layer list.

</details>
