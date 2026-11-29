<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** — the vector editor that reads like Illustrator and writes React. **Effects are a real stack**:
many shadows and glows per object, each editable and reorderable, with blur as the object filter that sits after
them.

### What changed

- **Reorderable effect stack**: add as many drop shadows and glows as you need (up to eight effects), give each its
  own offset, blur, radius, colour, and opacity, and move them up or down. Shadows and glows paint beneath the object
  in list order, so reordering changes the pixels instead of just the panel.
- **Toggles fixed**: Object ▸ Drop Shadow used to clear the entire effect list, including a glow; toggles now add or
  remove only their own effect type.
- **Blur is honest**: one object blur per shape, applied after the beneath stack, and presented separately rather
  than pretending its list position matters.
- **Shared validation**: stack size, the single blur, ranges, colours, and unsupported targets (text, images, groups,
  lines) are checked by the command and by file validation. No format change; the document stays at v20.

### What is in this build

Everything from **0.6.8** — per-layer gradients, opacity and clipping masks, paths, booleans, compound paths,
Simplify/Outline/Offset, live shapes, width profiles, point/area/path/threaded/vertical text, Create Outlines,
missing-font resolution, drop shadow, blur, glow, stacked fills, and stacked strokes — plus transforms, gradients,
blend modes, artboards, layers, images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (426 tests); `npm run smoke` (187 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- Effects apply to filled vector shapes only; text and images refuse them, and there is no effect gallery or
  per-effect visibility switch. Blur is a single object filter after the stack, not an ordered entry.
- Per-layer gradients are two stops; a per-layer radial is centred with a fixed radius. Masking is group-owned and
  vector-only, and isolation/knockout transparency groups are not built.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.
- Phase 5 limits stand: Live Paint paints regions not edges, Divide faces are flattened, width profiles are per
  anchor, and a compound's own stroke is not outlined.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **426 unit tests**, production build, and **187 packaged steps** across six reports.
- New packaged steps build a two-shadow plus glow stack through Appearance, reorder it, and turn shadows off while
  asserting the glow survives.
- Unit tests pin multiple-effect round trip and inverse, the single-blur and range/colour refusals, tampered files,
  save/reopen, order-sensitive signatures, and the add/edit/reorder/remove/toggle actions.
- The rendered proof (`docs/evidence/effect-stack-0.6.9.png`) shows two shadows, a glow, and the three effect rows.
- A 300-shape fixture carrying 1,200 effect entries measured **447 MiB working set / 525 MB private** on a fresh
  profile, inside the 600 MiB idle budget.

</details>
