<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** completes the **Phase 9 capability audit**: every catalog row is now verified, partial with a named
gap, planned, or deferred with a reason.

### What changed

- **39 capabilities audited** in [`docs/AUDIT_PHASE9.md`](docs/AUDIT_PHASE9.md): 22 verified, 5 partial, 6 planned, 6
  deferred. The audit is deliberately stricter than the catalog's old `building` labels.
- **Partial rows name their gaps**: free transform without shear/reflect, vertical text without proven bidirectional
  layout, canvas colour books, a fixed panel dock, and performance closures.
- **Mechanical guard**: a test fails if a catalog row is missing from the audit, duplicated, has an unknown verdict, or
  a deferred row loses its reason.
- **Stale audit counts corrected** to 509 tests / 206 packaged steps / six reports.
- No product behavior changes.

### What is in this build

Everything from **0.9.1** — Phase 8 complete in scope (SVG/SVGZ, PDF with print marks, PDF-compatible AI, File
Fidelity), Phase 7, and the editor, path, type, and appearance work before it.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (509 tests); `npm run smoke` (206 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- Phase 9 remains in progress: stability at scale, macOS/Linux launch proof, performance closures, accessibility, and
  localization scaffolding.
- SEL-02, TYPE-03, PAINT-02, UI-01, and PERF-01 are explicitly partial in the audit.
- Illustrator-native `.ai`/EPS and font embedding remain deferred from Phase 8.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **509 unit tests**, production build, and **206 packaged steps**.
- `docs/AUDIT_PHASE9.md` is the line-by-line audit; `tests/catalogAudit.test.ts` enforces its coverage and the
  deferred-reason rule.
- **93 artifact checks**; receipt `docs/evidence/artifact-0.9.2.json` matches the ASAR.

</details>
