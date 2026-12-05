# React + Tailwind compiler

Phase 10.1-10.2 contract and support matrix. Vectr turns the **active artboard** into one TSX file with one
exported component per visible layer; groups compose child components.

## Contract

- **One component per layer.** Names are PascalCase, stable, and collision-safe (`Card`, `Card2`).
- **Groups compose.** A group component renders its child components inside one positioned wrapper.
- **Deterministic output.** Same document and artboard produce the same file; no random ids or timestamps.
- **Tailwind first.** Geometry and paint use arbitrary Tailwind values (`left-[120px]`, `bg-[#a94a4a]`,
  `rounded-[16px]`, `border-[2px]`); CSS is an adjunct only for transforms, gradients, shadows, blur, and text metrics.
- **No hidden loss.** Unsupported appearance is named in the generated header and returned as warnings.
- **No runtime.** The file contains components only; it imports nothing and targets React's automatic JSX runtime.
- **Assets are emitted beside the TSX.** Images reference `./assets/<hash>.<png|jpg>`, derived from the content id
  and MIME type; the desktop bridge writes those bytes first and the TSX last. A missing descriptor or bytes refuses
  the whole export with a named error, and the compiler itself stays a pure document transform.

## Support matrix (0.11.1)

| Capability | Mapping | Status |
| --- | --- | --- |
| Rect, ellipse | `div` with Tailwind size/radius/background; ellipse `rounded-full` | Supported |
| Corner radius | `rounded-[Npx]` | Supported |
| Solid fill | `bg-[#hex]` | Supported |
| Linear/radial fill gradient | CSS `backgroundImage` on boxes; SVG `<defs>` + `fill="url(#...)"` on SVG shapes | Supported |
| Stroke | Tailwind `border-[Npx] border-[#hex]` on boxes; SVG stroke attrs on paths, including stroke gradients | Supported; first stroke layer |
| Opacity, blend mode | Inline `opacity`, `mixBlendMode` | Supported |
| Drop shadow / glow / blur | Inline `boxShadow`, `filter: blur()` | Supported |
| Text | `<p>` with font size/family/line height/align/colour; newlines preserved | Supported; area/path/thread/vertical and text gradients are warned |
| Line, polygon, star, arc, path | Inline `<svg>` with geometry from the document | Supported |
| Groups | Positioned wrapper; child components | Supported |
| Vector clipping masks | Group `clipChildId` becomes a `<clipPath>` from the leaf's geometry and transform | Supported for one leaf clip child; group clip children warned |
| Opacity masks, knockout groups, group rotation | Not emitted | Warned |
| Images | `<img src="./assets/...">` with a content-addressed file beside the TSX | Supported; crop and raster masks warned |
| Fill/stroke stacks | First fill and first stroke layer | Partial |
| Patterns, brushes | Fallback solid; warning | Partial |
| Freeform/mesh gradients | Fallback solid; warning | Partial |
| Effects combined with SVG paths | CSS on the wrapping `<svg>` | Partial |
| Shape depth beyond the supported document limits | Not reached because documents are validated | Not applicable |

## What comes next

- Export preview and a round-trip comparison against the canvas (10.3).
- A per-capability support matrix generated from the same analysis as File Fidelity (10.4).
- Image crop and raster-mask export, opacity-mask/knockout export, group rotation, and text gradients remain named
  warnings until a later slice maps them.
