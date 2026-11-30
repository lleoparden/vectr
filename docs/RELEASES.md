<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **File Fidelity**: an in-app matrix that says exactly what SVG, PDF, and AI export preserve, approximate, or omit for the current document.

### What changed

- **File ▸ File Fidelity…** analyses the document and lists exact, approximated, and omitted features for SVG, PDF, and AI — only the features actually in use.
- **Published matrix** at `docs/FIDELITY.md`, using the same vocabulary as the dialog so the product and the claim cannot drift.
- **AI note**: the dialog states that AI is a PDF page plus Vectr’s manifest, not native Illustrator layers.
- **No format change**; no export behavior changed.

### What is in this build

Everything from **0.8.6** — PDF-compatible AI round-trip, PDF export/import with bleed/marks, SVG export/import, Phase 7 complete (appearance stacks, transparency, effects and gallery, patterns, symbols and grid sets, art brushes, Recolour, freeform and grid mesh gradients), plus paths, booleans, text, artboards, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (500 tests); `npm run smoke` (205 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- Fidelity is a behavior report, not a byte-level guarantee for every external viewer.
- Illustrator-native `.ai`, font embedding, TrimBox-aware PDF import, SVGZ, and registration/colour bars remain.
- PDF import is a strict one-page uncompressed vector subset.
- SVG import remains strict.
- Mesh gradients are regular grids; art brushes stamp; symbol instances are snapshots.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **500 unit tests**, production build, and **205 packaged steps** across six reports.
- New packaged step opens File Fidelity and asserts the SVG/PDF/AI sections and the AI-native note.
- Unit tests pin feature detection and per-format classification.
- The screenshot `docs/evidence/fidelity-report-0.8.7.png` shows the dialog on a gradient/effect document.

</details>
