# React + Tailwind compiler

Phase 10.1 contract and support matrix. Vectr turns the **active artboard** into one TSX file with one exported
component per visible layer; groups compose child components.

## Contract

- **One component per layer.** Names are PascalCase, stable, and collision-safe (`Card`, `Card2`).
- **Groups compose.** A group component renders its child components inside one positioned wrapper.
- **Deterministic output.** Same document and artboard produce the same file; no random ids or timestamps.
- **Tailwind first.** Geometry and paint use arbitrary Tailwind values (`left-[120px]`, `bg-[#a94a4a]`,
  `rounded-[16px]`, `border-[2px]`); CSS is an adjunct only for transforms, gradients, shadows, blur, and text metrics.
- **No hidden loss.** Unsupported appearance is named in the generated header and returned as warnings.
- **No runtime.** The file contains components only; it imports nothing and targets React's automatic JSX runtime.
- **Assets are referenced, not emitted.** Images point at `./assets/<assetId>` and emit a warning until asset packaging ships.

## Support matrix (0.11.0)

| Capability | Mapping | Status |
| --- | --- | --- |
| Rect, ellipse | `div` with Tailwind size/radius/background; ellipse `rounded-full` | Supported |
| Corner radius | `rounded-[Npx]` | Supported |
| Solid fill | `bg-[#hex]` | Supported |
| Linear/radial fill gradient | CSS `backgroundImage` from the gradient stops | Supported on rect/ellipse; SVG shapes fall back |
| Stroke | Tailwind `border-[Npx] border-[#hex]` on boxes; SVG stroke attrs on paths | Supported; first stroke layer |
| Opacity, blend mode | Inline `opacity`, `mixBlendMode` | Supported |
| Drop shadow / glow / blur | Inline `boxShadow`, `filter: blur()` | Supported |
| Text | `<p>` with font size/family/line height/align/colour; newlines preserved | Supported; area/path/thread/vertical are warned |
| Line, polygon, star, arc, path | Inline `<svg>` with geometry from the document | Supported |
| Groups | Positioned wrapper; child components | Supported; clip/mask/knockout/group rotation warned |
| Images | `<img src="./assets/...">` | Referenced only; asset bytes not emitted |
| Fill/stroke stacks | First fill and first stroke layer | Partial |
| Patterns, brushes | Fallback solid; warning | Partial |
| Freeform/mesh gradients | Fallback solid; warning | Partial |
| Effects combined with SVG paths | CSS on the wrapping `<svg>` | Partial |
| Shape depth beyond the supported document limits | Not reached because documents are validated | Not applicable |

## What comes next

- Asset output (copy assets beside the TSX, rewrite paths).
- Gradient/clip/mask support inside SVG shapes.
- Export preview and a round-trip comparison against the canvas.
- A per-capability support matrix generated from the same analysis as File Fidelity.
