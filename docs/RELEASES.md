<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **PDF print marks and bleed**: export options for a 0–20 mm bleed, a real TrimBox, and corner
crop marks.

### What changed

- **File ▸ Export PDF…** now opens an options dialog with **Bleed (mm)** and **Crop marks**. Export still writes one
  page for the active artboard.
- **Page boxes:** MediaBox/BleedBox grow by the bleed; TrimBox marks the artboard. The artwork is offset so it stays on
  the trim.
- **Crop marks:** four corner rules sit in the bleed margin. No registration marks or colour bars are claimed.
- **Limits:** bleed is millimetres only; PDF import still uses MediaBox, so re-importing a bleed PDF gives a larger
  artboard; `.ai` and font embedding remain.

### What is in this build

Everything from **0.8.4** — PDF export/import, SVG export/import, Phase 7 complete (appearance stacks, transparency,
effects and gallery, patterns, symbols and grid sets, art brushes, Recolour, freeform and grid mesh gradients), plus
paths, booleans, text, artboards, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (495 tests); `npm run smoke` (203 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Print marks are crop rules only**; no registration/colour bars or slug.
- PDF import is a strict one-page uncompressed vector subset and ignores TrimBox.
- PDF export remains a one-page vector subset; `.ai` and font embedding are not built.
- SVG import remains strict; SVGZ is not supported.
- Mesh gradients are regular grids; art brushes stamp; symbol instances are snapshots.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **495 unit tests**, production build, and **203 packaged steps** across six reports.
- New packaged PDF step writes a **10,409-byte** PDF with 5 mm bleed and marks, then imports it back.
- Unit tests pin bleed geometry, MediaBox/BleedBox/TrimBox, and crop-mark operators.
- Artifacts: `docs/evidence/pdf-print-marks-0.8.5.pdf` and the options dialog screenshot
  `docs/evidence/pdf-print-marks-0.8.5.png`.

</details>
