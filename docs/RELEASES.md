<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **PDF import**: open a one-page vector PDF as an editable document.

### What changed

- **File ▸ Import PDF…** reads a one-page, uncompressed vector PDF through the desktop bridge, maps its content stream
  to editable paths and text, and opens a new unsaved document. Dirty work is refused.
- **Supported:** `q/Q/cm` transforms, fill/stroke colours and widths, line/path/rectangle/curve operators, fill/stroke
  paint, and simple text; the page MediaBox becomes the artboard.
- **Strict limits:** compressed streams, images/XObjects, shadings, Type0 fonts, multiple pages, clipping, and
  unsupported operators return named warnings and refuse the import. Text uses Helvetica. Gradients/patterns/brushes
  were flattened by the exporter, so a PDF cannot restore them.
- **No format change**: documents stay at v28.

### What is in this build

Everything from **0.8.3** — PDF export, SVG export/import, Phase 7 complete (appearance stacks, transparency, effects
and gallery, patterns, symbols and grid sets, art brushes, Recolour, freeform and grid mesh gradients), plus paths,
booleans, text, artboards, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (494 tests); `npm run smoke` (203 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **PDF import is a strict one-page uncompressed vector subset**; compressed PDFs, images, and fonts beyond Helvetica
  are refused.
- PDF export remains a one-page vector subset; print marks/bleed and `.ai` interchange are not built.
- SVG import remains strict; SVGZ is not supported.
- Mesh gradients are regular grids; art brushes stamp; symbol instances are snapshots.
- Character/paragraph styles remain the Phase 6 exception.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **494 unit tests**, production build, and **203 packaged steps** across six reports.
- New packaged step imports the exported PDF back into 51 editable nodes.
- Unit tests pin the exporter→importer round trip, MediaBox, compressed-stream refusal, and non-PDF refusal.
- The rendered proof (`docs/evidence/pdf-import-0.8.4.png`) shows the imported artwork.

</details>
