<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** starts **Phase 9** with import hardening: malformed SVG, PDF, and AI files now fail with a named
refusal instead of reaching a crash path.

### What changed

- **Untrusted readers fail closed.** `svgToDocument`, `pdfToDocument`, and `aiToDocument` return a refusal result if
  their internal reader raises.
- **Deep SVG nesting is capped** at 512 before the recursive walk, so a crafted document cannot exhaust the stack.
- **Deterministic fuzzing** covers 150 mutated SVG inputs, 150 mutated PDF inputs, malformed AI manifests, and an
  800-deep SVG case.
- **No user-visible behavior change**; valid files read exactly as before.

### What is in this build

Everything from **0.9.0** — Phase 8 complete in scope: SVG/SVGZ, PDF export/import with print marks, a PDF-compatible
`.ai` round-trip, and File Fidelity — plus Phase 7 and the editor, type, path, and appearance work before it.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (506 tests); `npm run smoke` (206 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- Phase 9 is in progress; the capability audit, macOS/Linux launch proof, performance closures, accessibility, and
  localization scaffolding remain.
- Illustrator-native `.ai`/EPS and font embedding are deferred from Phase 8 with reasons.
- External compressed PDFs, images/shading, and Type0 fonts still refuse with a named report.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **506 unit tests**, production build, and **206 packaged steps**.
- `tests/importFuzz.test.ts` runs the deterministic corpus and the deep-nesting refusal.
- **93 artifact checks**; receipt `docs/evidence/artifact-0.9.1.json` matches the ASAR.

</details>
