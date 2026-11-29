<a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-Setup.exe"><img src="https://img.shields.io/badge/Download%20for%20Windows-Vectr%20<version>-A94A4A?style=for-the-badge&logo=windows&logoColor=F3EEE8" alt="Download Vectr <version> for Windows" height="40"></a> <a href="https://github.com/lleoparden/vectr/releases/download/v<version>/Vectr-<version>-arm64.dmg"><img src="https://img.shields.io/badge/Download%20for%20macOS%20(Apple%20Silicon)-Vectr%20<version>-242428?style=for-the-badge&logo=apple&logoColor=F3EEE8" alt="Download Vectr <version> for macOS on Apple Silicon" height="40"></a>

Windows x64 · per-user install · unsigned, so SmartScreen warns once · macOS arm64/x64 · ad-hoc signed

**Vectr <version>** — the vector editor that reads like Illustrator and writes React. **Opacity masks** arrive: a
group's topmost object now controls what shows through, with make, invert, and release in the Object menu and the
Appearance panel. The native format moves to **v19**.

### What changed

- **Opacity masks**: select two objects (or a group) and make a mask; the topmost art becomes the mask, white reveals,
  black hides, grey is partial, and Invert Swap flips it. The group renders as one composite, so overlapping children
  darken once and nested masks multiply. Object ▸ Make/Release/Invert Opacity Mask and the Transparency section of
  Appearance all act in one undo entry.
- **Per-layer stroke controls** (carried from 0.6.6): every stroke layer carries its own cap, join, dashes, alignment,
  opacity, and blend, with up/down reorder in Appearance — and the renderer now actually paints them.
- **Clipping masks work from the menu**: the catalog described Make/Release Clipping Mask, but no action handled the
  command. The same planner now backs both masks, so clipping is reachable and clips paths by their real outline.
- **Format v19**: groups gain optional `maskChildId` and `maskInverted`; older documents open unchanged and older builds
  refuse v19 cleanly.

### What is in this build

Everything from **0.6.6** — paths, booleans, compound paths, Simplify/Outline/Offset, live shapes, width profiles,
point/area/path/threaded/vertical text, Create Outlines, missing-font resolution, drop shadow, blur, glow, stacked
fills, and stacked strokes with per-layer line style — plus transforms, gradients, blend modes, artboards, layers,
images, autosave, and crash recovery.

<details>
<summary><strong>Install and other ways to run it</strong></summary>

**Windows:** run `Vectr-<version>-Setup.exe`; SmartScreen warns because it is unsigned — "More info", "Run anyway".
It installs per-user.

**macOS:** open `Vectr-<version>-arm64.dmg` (Apple Silicon) or `-x64.dmg` (Intel), drag **Vectr** to Applications,
then clear quarantine once: `xattr -cr /Applications/Vectr.app`.

**From source:** `npm install`, `npm run dev`; `npm test` (414 tests); `npm run smoke` (182 packaged steps).

</details>

<details>
<summary><strong>What this build deliberately does not do</strong></summary>

- **Masks are group-owned and solid-fill**: the mask is the group's topmost direct child, must be a filled leaf (not a
  group or line), and its luminance is its solid fill — a gradient or fill stack falls back to the fill colour. The
  mask's own stroke and effects are ignored, there is no feathering or mask editing, and hit testing selects by
  geometry rather than masked-out pixels.
- Isolation blend groups and knockout/transparency groups are not built; they are the rest of Phase 7.2.
- **Stack layers are solid colours**: no per-layer gradients, patterns, width profiles, or image fills. Reorder is
  arrows in Appearance, not drag, and each stack replaces its single fill/stroke rather than composing with it.
- Effects apply to vector shapes only; caches are parameter-keyed rather than budget-evicted.
- Character/paragraph styles remain the Phase 6 exception; threading has no unlink UI; Create Outlines uses the
  default variation master and ignores kerning.
- Phase 5 limits stand: Live Paint paints regions not edges, Divide faces are flattened, width profiles are per
  anchor, and a compound's own stroke is not outlined.

</details>

<details>
<summary><strong>Evidence</strong></summary>

- Typecheck, layer check, **414 unit tests**, production build, and **182 packaged steps** across six reports.
- New packaged steps make an opacity mask from two objects, invert it, release it, and make and release a clipping
  mask from the Object menu commands.
- Unit tests pin the mask command round trip and inverse, inverted state, refusals (non-group, outsider, group, line),
  validator rejection, two nested masks, save/reopen, and the mask fields in the content signature.
- A rendered proof (`docs/evidence/opacity-masks-0.6.7.png`) shows a white mask clipped to an ellipse, a 50% grey mask,
  and an inverted mask with its hole. A second proof (`docs/evidence/stroke-controls-0.6.6.png`) shows dashed,
  inside, and stacked outside strokes.
- A 300-masked-group memory fixture (900 shapes) measured **425 MiB working set / 505 MB private** on a fresh profile,
  inside the 600 MiB idle budget.

</details>
