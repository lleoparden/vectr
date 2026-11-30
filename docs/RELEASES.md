<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **PDF-compatible `.ai` interchange**: export a one-page AI/PDF with Vectr's native layer tree
embedded, and reopen it exactly in Vectr.

### What changed

- **File ▸ Export AI… / Import AI…**: the `.ai` is a normal one-page PDF — Illustrator and viewers open the page — with
  the native manifest embedded as PDF comments. Vectr reopens the exact layer tree; files without the marker fall back
  to the strict PDF importer.
- **Honest limit**: this is **not Illustrator's native editable AI format**. Illustrator sees a PDF page, not Vectr
  layers. Images are refused because asset bytes are not embedded yet.
- **No format change**: documents stay at v28.

### What is in this build

Everything from **0.8.5** — PDF export/import with bleed and crop marks, SVG export/import, Phase 7 complete
(appearance stacks, transparency, effects and gallery, patterns, symbols and grid sets, art brushes, Recolour,
freeform and grid mesh gradients), plus paths, booleans, text, artboards, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (498 tests); `npm run smoke` (204 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **AI is not Illustrator-native editable**; it is a PDF page plus a Vectr manifest. Images are refused.
- PDF import remains a strict one-page uncompressed vector subset and ignores TrimBox.
- PDF export remains a one-page vector subset; font embedding and registration/colour bars are not built.
- SVG import remains strict; SVGZ is not supported.
- Mesh gradients are regular grids; art brushes stamp; symbol instances are snapshots.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **498 unit tests**, production build, and **204 packaged steps** across six reports.
- New packaged step exports a **153,740-byte** `.ai` and reopens **59 native nodes**.
- Unit tests pin the native round trip, PDF fallback, and asset refusal.
- Artifacts: `docs/evidence/ai-interchange-0.8.6.ai` and `ai-interchange-0.8.6.png`.

</details>
