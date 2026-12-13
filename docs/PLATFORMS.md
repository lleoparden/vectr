# Platform status

Phase 9.4. Windows is the reference platform; macOS and Linux are proven by the **Platforms** workflow
(`.github/workflows/platforms.yml`), which builds an unpacked app and runs the full packaged smoke (209 steps at
0.11.1) with `--smoke=stress --smoke-exit --smoke-output=smoke.json`.

| Platform | Build | Packaged launch | Evidence |
| --- | --- | --- | --- |
| Windows x64 | NSIS installer, per-user | Reference; local + CI | 6 reports / 207 steps in the 0.11.0 capture, [platforms-windows-0.11.0.json](evidence/platforms-windows-0.11.0.json) |
| macOS arm64/x64 | DMG, ad-hoc signed | CI, packaged app | 6 reports / 207 steps in the 0.11.0 capture, [platforms-macos-0.11.0.json](evidence/platforms-macos-0.11.0.json) |
| Linux x64 | AppImage via `npm run package:linux`; unpacked app in CI | CI under Xvfb | 6 reports / 207 steps in the 0.11.0 capture, [platforms-linux-0.11.0.json](evidence/platforms-linux-0.11.0.json) |

**CI run:** [Platforms #47506257676](https://github.com/lleoparden/vectr/actions/runs/47506257676) at 0.11.1 —
**6 reports / 209 steps**, all three jobs successful (Windows 1m37s, macOS 1m44s, Ubuntu 1m23s). The 0.11.0
capture ([run #46854967727](https://github.com/lleoparden/vectr/actions/runs/46854967727)) is the JSON evidence in the
table: 6 reports / 207 steps, all three jobs successful.

## What the platform run proves

- The packaged app starts with its preload bridge, CanvasKit renderer, and image/font assets.
- Six reports run: editor, files/recovery, text, UI, paths/files, and memory.
- All 212 steps pass, including save/reopen and the file round-trips.
- The main process writes the result to `smoke.json`; CI verifies six reports and the expected step count.

## Memory budgets by platform

- **Windows reference:** 600 MiB idle, 1,200 MiB stress.
- **macOS CI:** 650 MiB idle (owner-approved 2026-12-13). Idle measured 559-561 MiB on Electron 35 and 588-600 MiB on Electron 45, which put the old 600 MiB limit on the edge (one run failed at 600.4 MiB); the stress budget stays 1,200 MiB.
- **Linux CI:** measured 786.2 MiB idle; the documented budget is **900 MiB** because Chromium/CanvasKit run on
  software WebGL under Xvfb. The stress budget stays 1,200 MiB.

The Linux budget is a platform baseline, not a relaxation of the product's Windows budget. A Linux desktop with a
working GPU may measure lower; CI records the software-rendering case.

## Limits

- The macOS build is unsigned and not notarized; CI launches the unpacked app, not a quarantined DMG.
- Linux is CI-verified under Xvfb; it is not a published installer target in the release workflow yet.
- The Platforms workflow runs on pull requests and manual dispatch; it is not a required branch check.
- Windows remains the reference; platform-specific visual rendering is not compared pixel-for-pixel.

## Electron 45 (0.11.5)

The shell moved from Electron 35 to 45.7.0. The packaged 214-step smoke passes on Windows locally (unpacked and from the
`package:win` build) and on all three Platforms jobs. Idle and stress memory are unchanged within noise (idle 497 MiB,
stress peak 709 MiB, against budgets of 600 and 1,200 MiB). The installer itself was built but not run on a machine.
Linux sandbox behaviour on a real desktop (CI uses `--no-sandbox` under Xvfb) remains unverified.

**Linux software rendering changed.** The first Electron 45 Linux run fell back to the CPU renderer (`backend: cpu-fallback`) and the 1x zoom frame took about 400-540 ms instead of under 2 ms, failing the 33 ms step, because Chromium now makes its software WebGL fallback (SwiftShader) opt-in. The Linux CI run therefore passes `--enable-unsafe-swiftshader` beside `--disable-gpu`, which restores the WebGL backend (idle 770 MiB of the 900 MiB Linux budget). A Linux machine with no usable GPU and no such flag will use the slow CPU path; Linux has no published installer, and the app does not set the flag itself.
