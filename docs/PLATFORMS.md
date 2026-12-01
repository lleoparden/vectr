# Platform status

Phase 9.4. Windows is the reference platform; macOS and Linux are proven by the **Platforms** workflow
(`.github/workflows/platforms.yml`), which builds an unpacked app and runs the full 206-step packaged smoke with
`--smoke=stress --smoke-exit --smoke-output=smoke.json`.

| Platform | Build | Packaged launch | Evidence |
| --- | --- | --- | --- |
| Windows x64 | NSIS installer, per-user | Reference; local + CI | 206-step packaged smoke; [artifact-0.9.3.json](evidence/artifact-0.9.3.json) |
| macOS arm64/x64 | DMG, ad-hoc signed | CI (Platforms workflow) | results uploaded as `smoke-macos-latest` |
| Linux x64 | AppImage via `npm run package:linux`; unpacked app in CI | CI under Xvfb | results uploaded as `smoke-ubuntu-latest` |

## What the platform run proves

- The packaged app starts with its preload bridge, CanvasKit renderer, and image/font assets.
- Six reports run: editor, files/recovery, text, UI, paths/files, and memory.
- All 206 steps pass, including save/reopen and the file round-trips.
- The result is written by the main process to `smoke.json`; CI verifies six reports and 206 steps.

## Limits

- The macOS build is unsigned and not notarized; CI launches the unpacked app, not a quarantined DMG.
- Linux is CI-verified under Xvfb; it is not a published installer target in the release workflow yet.
- The Platforms workflow is manual (`workflow_dispatch`) and is not a required check.
- Windows remains the reference; platform-specific visual rendering is not compared pixel-for-pixel.

## Result log

The workflow artifacts are the record for each run. Windows packaged smoke also passed locally on 2026-12-01 with
6 reports and 206 steps. macOS/Linux results are attached to the Platforms run.
