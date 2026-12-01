<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** adds **platform proof**: the packaged 206-step smoke now runs and passes on Windows, macOS, and
Linux.

### What changed

- **Platforms workflow** builds an unpacked app on all three OSes, launches the real executable, and verifies six
  reports / 206 steps.
- **Smoke result file:** the main process writes `smoke.json` after the reports, so packaged GUI apps do not depend on
  console capture; `--smoke-exit` closes automatically.
- **Linux packaging:** `npm run package:linux` builds an AppImage; CI runs the unpacked app under Xvfb.
- **Documented Linux baseline:** 786.4 MiB idle on software WebGL; the Linux budget is 900 MiB, while Windows/macOS
  stay at 600 MiB and stress stays at 1,200 MiB.
- **No user-visible behavior change** for normal starts.

### Platform results

| Platform | Result |
| --- | --- |
| Windows x64 | 6 reports / 206 steps, passed |
| macOS (arm64 runner) | 6 reports / 206 steps, passed |
| Ubuntu under Xvfb | 6 reports / 206 steps, passed |

CI: [Platforms #46718861854](https://github.com/lleoparden/vectr/actions/runs/46718861854). Evidence is in
`docs/evidence/platforms-{windows,macos,linux}-0.9.4.json`; details in `docs/PLATFORMS.md`.

### What is in this build

Everything from **0.9.3** — Phase 8 complete in scope, Phase 9 import hardening, the capability audit, and
stability-at-scale evidence — plus the editor, path, type, appearance, and file work before it.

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

- Platform CI launches unpacked builds, not installed DMG/NSIS/AppImage packages.
- macOS remains unsigned and not notarized; Linux is not a published release asset yet.
- Phase 9 remains in progress: performance/`PERF-01`, accessibility, and localization.
- Illustrator-native `.ai`/EPS and font embedding remain deferred from Phase 8.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **512 unit tests**, production build.
- **206 packaged steps on Windows, macOS, and Linux**, all green in the Platforms workflow.
- **93 artifact checks**; receipt `docs/evidence/artifact-0.9.4.json` matches the ASAR.

</details>
