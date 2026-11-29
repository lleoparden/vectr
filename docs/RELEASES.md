<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** — the vector editor that reads like Illustrator and writes React. **Glow** completes the first
set of appearance effects, and the native format moves to **v15**.

### What changed

- **Glow** on vector shapes: radius, colour, and opacity, editable in **Appearance ▸ Effects** and available from
  **Object ▸ Glow**. It stacks with a drop shadow and a blur in the same effect list, and each toggle is one undo entry.
- **Rendered as a blurred silhouette** in the glow colour beneath the object, using Skia's blur filter; paints are
  cached by radius/colour/opacity, like the shadow and blur paints.
- **Format v15.** A glow in `effects` is unknown to v14 builds, so the bump lets them refuse the file cleanly.

### What is in this build

Everything from **0.6.2** — paths, booleans, compound paths, Simplify/Outline/Offset, live shapes, width profiles,
point/area/path/threaded/vertical text, Create Outlines, missing-font resolution, drop shadow and blur — plus
transforms, gradients, blend modes, artboards, layers, images, autosave, and crash recovery.

<details>
<summary><strong>Install, requirements, and other ways to run it</strong></summary>

#### Install on Windows

1. Download `Vectr-<version>-Setup.exe` and run it.
2. SmartScreen warns that the publisher is unknown: the installer is **not code-signed**. Choose "More info" and
   "Run anyway" if you trust the source.
3. It installs per-user (no admin prompt) and creates a Start-menu shortcut.

#### Install on macOS

Download **`Vectr-<version>-arm64.dmg`** on Apple Silicon or **`Vectr-<version>-x64.dmg`** on an Intel Mac.

1. Open the DMG and drag **Vectr** into **Applications**.
2. First launch may warn that the app is from an unidentified developer or is **damaged**; it is neither corrupt nor
   signed by Apple — it is **ad-hoc signed** and still carries the download quarantine.
3. Clear the quarantine once and open it:

   ```bash
   xattr -cr /Applications/Vectr.app
   open /Applications/Vectr.app
   ```

   Or right-click the app, choose **Open**, and confirm once.

#### Run from source

```bash
npm install
npm run dev        # Vite + Electron with hot reload
npm test           # layer check, 396 unit tests, UI standards
npm run build
npm run smoke      # 173 packaged steps, six reports
```

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Effects apply to vector shapes only**; text and images refuse them. Glow has no spread/knockout controls, and there
  is one glow per object rather than a reorderable stack UI.
- Shadow and glow do not expand selection bounds; the three effect caches are keyed by parameters rather than evicted
  by a memory budget.
- Character/paragraph styles remain the Phase 6 exception; vertical Latin is an upright stack; threading has no unlink
  UI; Create Outlines uses the default variation master and ignores kerning.
- Phase 5 limits stand: Live Paint paints regions not edges, Divide faces are flattened, width profiles are per
  anchor, and a compound's own stroke is not outlined.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **396 unit tests**, production build, and **173 packaged steps** across six reports.
- New packaged step toggles a glow, asserts its radius and opacity, and undoes.
- A rendered proof confirmed the halo is visible.
- Unit tests pin glow storage with colour/opacity, refusal of out-of-range opacity and radius, and validation of the
  combined effect list.

</details>
