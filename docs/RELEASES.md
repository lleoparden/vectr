<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version> closes Phase 8.** File interchange now covers SVG and SVGZ, one-page PDF with print marks, a
PDF-compatible `.ai` round-trip, and a published fidelity report.

### What changed

- **SVGZ** exports through the SVG writer and imports through the strict SVG reader; gzip is handled by the desktop
  process.
- **TrimBox-aware PDF import**: a bleed PDF reopens at its trim size with the bleed offset removed, instead of using
  the full MediaBox.
- **Print marks**: PDF export options add registration crosshairs and an eight-swatch process/spot colour bar alongside
  bleed and crop marks. Marks are written in a second page stream, so importing a PDF never turns them into artwork.
- **Phase 8 is closed in scope**; `docs/FIDELITY.md` is the authoritative matrix.

### What is deliberately deferred

- **Illustrator-native `.ai` / EPS editing.** Adobe’s private object format is not a public contract; the supported
  handoff is a PDF page plus Vectr’s native manifest.
- **Font embedding.** PDF text uses Helvetica; SVG carries the family name. Embedding Inter needs Type0/CID subsetting
  and a paired text importer.
- **Raster export, clipboard interchange, and linked-asset management** remain outside this scope.

### What is in this build

Everything from **0.8.7** — File Fidelity, PDF-compatible AI, PDF bleed/crop marks, PDF import, SVG export/import,
Phase 7 complete (appearance stacks, transparency, effects and gallery, patterns, symbols and grid sets, art brushes,
Recolour, freeform and grid mesh gradients), plus paths, booleans, text, artboards, images, autosave, and crash
recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (502 tests); `npm run smoke` (206 packaged steps).

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **502 unit tests**, production build, and **206 packaged steps** across six reports.
- New packaged SVGZ round-trip, a 5 mm PDF with crop, registration, and colour-bar marks, TrimBox-aware import (51
  nodes), PDF-compatible AI, and File Fidelity.
- **93 artifact checks**; receipt `docs/evidence/artifact-0.9.0.json` matches the ASAR.
- Artifacts: `docs/evidence/pdf-marks-0.9.0.pdf` and `pdf-marks-0.9.0.png`.

</details>
