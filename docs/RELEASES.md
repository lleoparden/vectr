<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **stability at scale**: malformed projects fail closed, nesting is bounded, and a
10,000-primitive document round-trips.

### What changed

- **Malformed native projects refuse instead of throwing.** `deserializeDocument` catches malformed node trees and
  validation exceptions; the fuzz case that found a `children is not iterable` exception now returns
  `invalid-document`.
- **Nesting cap:** documents deeper than **256 levels** refuse with `depth-limit` before recursive render/serialize
  walks. The SVG reader keeps its 512-level cap.
- **Large-document proof:** a 10,000-primitive document validates, serializes, and reopens with all 10,000 nodes.
- **Documented evidence:** `docs/STABILITY.md` records the crash boundaries, budgets, recovery proof, and limits.
- No user-visible behavior change for valid documents.

### What is in this build

Everything from **0.9.2** — Phase 8 complete in scope (SVG/SVGZ, PDF with print marks, PDF-compatible AI, File
Fidelity), the Phase 9 capability audit, import hardening, Phase 7, and the editor, path, type, and appearance work
before it.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (512 tests); `npm run smoke` (206 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- Phase 9 remains in progress: macOS/Linux launch proof, performance closures and `PERF-01`, accessibility, and
  localization scaffolding.
- The 10,000-primitive renderer limit is measured, not eliminated.
- There is no OS-level crash reporter or telemetry.
- Illustrator-native `.ai`/EPS and font embedding remain deferred from Phase 8.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **512 unit tests**, production build, and **206 packaged steps**.
- `tests/stability.test.ts`: deep-tree refusal, 10,000-primitive round-trip, and 60 mutated native manifests.
- **93 artifact checks**; receipt `docs/evidence/artifact-0.9.3.json` matches the ASAR.

</details>
