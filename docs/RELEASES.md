<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version> starts Phase 10**: File ▸ Export React… turns the active artboard into one TSX component tree with
Tailwind geometry and paint.

### What changed

- **One component per layer**, stable collision-safe names, groups compose child components, deterministic output.
- **Tailwind first**: arbitrary position/size/background/border/radius classes; inline CSS only for transforms,
  gradients, shadows, blur, and text metrics.
- **Inline SVG** for lines, polygons, stars, arcs, and Bézier paths; rect/ellipse become `div`s.
- **Explicit warnings** in the generated header for patterns/brushes/freeform/mesh fallbacks, stacks, masks, text on a
  path, threaded/vertical text, and referenced-but-not-emitted image assets.
- **No runtime**: the TSX imports nothing and targets React's automatic JSX runtime.
- New **File ▸ Export React…** command.

### What is in this build

Everything from **0.10.0** — Phase 9 complete in scope, Phase 8 file interchange, the editor, path, type, and
appearance work before it.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (522 tests); `npm run smoke` (207 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- Image assets are referenced at `./assets/<assetId>` but not emitted.
- Fill/stroke stacks use the first layer; patterns, brushes, freeform/mesh fall back to solid; clip/mask/knockout and
  group rotation warn.
- Text on a path, threaded text, and vertical text are exported as straight horizontal frames.
- Export preview, round-trip comparison, and a generated support matrix remain Phase 10.2-10.4.
- Native `.ai`/EPS and font embedding remain deferred from Phase 8.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **522 unit tests**, production build.
- **207 packaged steps**, including writing a 21,679-byte TSX and checking `export function Drawing` and Tailwind
  classes; the generated file parses with esbuild.
- **93 artifact checks**; receipt `docs/evidence/artifact-0.11.0.json` matches the ASAR.
- Contract/matrix: [`docs/COMPILER.md`](docs/COMPILER.md); artifact `docs/evidence/react-compiler-0.11.0.tsx`.

</details>
