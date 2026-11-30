<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **PDF export**: the active artboard becomes a one-page vector PDF with geometry, solid paint,
opacity/blend, and Helvetica text.

### What changed

- **File ▸ Export PDF…** writes a valid one-page PDF (xref/trailer included) for the active artboard.
- **Exported:** groups/transforms, rect/ellipse/line/polygon/star/arc/path geometry, solid fills and strokes with
  width/cap/join/dash, fill/stroke/group opacity and common blend modes, and text in Helvetica.
- **Documented fallbacks:** gradients, patterns, brushes, freeform/mesh fields fall back to the solid fill; images,
  effects, masks/clips, knockout, stroke width profiles, and print marks/bleed are not represented; text is one line
  in Helvetica, not the document font.
- **No format change**: documents stay at v28.

### What is in this build

Everything from **0.8.2** — SVG export and strict SVG import, Phase 7 complete (appearance stacks, transparency,
effects and gallery, patterns, symbols and grid sets, art brushes, Recolour, freeform and grid mesh gradients), plus
paths, booleans, text, artboards, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (491 tests); `npm run smoke` (202 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **PDF export is a one-page vector subset**, not a print production engine; no PDF import or `.ai` interchange yet.
- Gradients/patterns/brushes/freeform/mesh fall back to solid; images/effects/masks/width profiles are omitted.
- SVG import remains strict; SVGZ is not supported.
- Mesh gradients are regular grids; art brushes stamp; symbol instances are snapshots.
- Character/paragraph styles remain the Phase 6 exception.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **491 unit tests**, production build, and **202 packaged steps** across six reports.
- New packaged step writes a 9,999-byte PDF through the desktop bridge and reads it back.
- Unit tests pin the header, page/MediaBox, geometry operators, text escaping, artboard offset, and every object's xref
  entry.
- The exported artifact is `docs/evidence/pdf-export-0.8.3.pdf`.

</details>
