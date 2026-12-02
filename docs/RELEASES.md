<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version> closes Phase 9** — the core parity gate. Performance budgets are recorded, accessibility is audited,
and localization scaffolding is in place.

### What changed

- **`PERF-01` closes for the accepted gate:** frozen 1,000-shape p95, memory budgets, and three-platform packaged
  evidence. The 10,000-loose-primitive case remains a published **82–90 ms limit**; culling/retained regions are not
  built. Details in `docs/PERFORMANCE.md`.
- **Accessibility audit:** keyboard paths, dialog roles/focus/Escape, global focus ring, live status, and WCAG AA
  contrast are checked in `docs/ACCESSIBILITY.md` and `tests/accessibility.test.ts`.
- **Localization scaffolding:** one English catalogue with `t()` interpolation, visible missing keys, locale fallback,
  and a localized window title. Only English ships; command labels remain English.
- **No workflow-breaking behavior change**; normal starts are unchanged.

### Phase 9 result

| Slice | Result |
| --- | --- |
| 9.1 Import hardening | Completed |
| 9.2 Capability audit | Completed, 39 rows classified |
| 9.3 Stability at scale | Completed |
| 9.4 Platforms | Windows/macOS/Linux packaged smoke passed |
| 9.5 Performance | Completed for the accepted gate |
| 9.6 Accessibility | Completed in scope, limits named |
| 9.7 Localization | Completed scaffolding |

### What is in this build

Everything from **0.9.4** — Phase 8 complete in scope, import hardening, the capability audit, stability-at-scale
evidence, and packaged platform proof — plus the editor, path, type, appearance, and file work before it.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (518 tests); `npm run smoke` (206 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- 10,000 loose primitives remains 82–90 ms; no culling or retained regions yet.
- No canvas screen-reader representation, forced-colors theme, or text-scaling setting.
- Only English ships; no translated catalogue or locale switcher.
- Illustrator-native `.ai`/EPS and font embedding remain deferred from Phase 8.
- Platform CI launches unpacked builds; macOS is unsigned; Linux is not a release asset yet.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **518 unit tests**, production build.
- **206 packaged steps** on Windows, macOS, and Linux, all green ([Platforms run](https://github.com/lleoparden/vectr/actions/runs/46718861854)).
- **93 artifact checks**; receipt `docs/evidence/artifact-0.10.0.json` matches the ASAR.
- Performance/accessibility/localization docs and tests listed above.

</details>
