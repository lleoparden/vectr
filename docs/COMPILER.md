# React + Tailwind compiler

Phase 10.1-10.3 contract and support matrix. Vectr turns the **active artboard** into one TSX file with one
exported component per visible layer; groups compose child components, and a preview shows the compiled scene,
per-layer fidelity, and a read-back of the emitted TSX.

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
- **Preview and round trip.** File ▸ Preview React Export… shows the active artboard beside the compiled scene,
  lists one outcome per exported component (`exact`, `approximate`, or `omitted`) with the warnings that caused it,
  and reads the emitted TSX back to compare component names, positions, sizes, text, asset paths, fills, and SVG
  geometry. The reader is a parser for Vectr's own output: it never evaluates the TSX, imports no DOM, and reports a
  named parse error instead of crashing. The preview is a **value preview**; the developer's Tailwind build resolves
  the generated classes in the real app.

## Outcome vocabulary

- **Exact:** every visible property of the layer maps without loss.
- **Approximate:** the layer is emitted, but at least one property is named as different (first fill/stroke layer,
  pattern/brush/mesh fallback, crop, text path, threaded/vertical text, group rotation, unsupported clip shape,
  stroke gradient fallback, and the effects that ride on the wrapper).
- **Omitted:** the layer has no usable mapping (an image with no exportable asset descriptor, or a node type with no
  mapping yet).

## Support matrix (0.11.3)

Generated from `src/file/reactMatrix.ts` by `npm run matrix`; a test fails if this table is edited by hand. Every
compiler warning is one row of the matrix, and the preview dialog lists the rows the open document hits.
Statuses: **Supported** maps without loss; **Partial** emits part of the property; **Fallback** substitutes a simpler
output; **Not exported** is named and left out.

<!-- matrix:start -->
| Capability | Mapping | Status |
| --- | --- | --- |
| Rect, ellipse | `div` with Tailwind size/radius/background; ellipse `rounded-full` | Supported |
| Corner radius | `rounded-[Npx]` | Supported |
| Solid fill | `bg-[#hex]` | Supported |
| Linear/radial fill gradient | CSS `backgroundImage` on boxes; SVG `<defs>` + `fill="url(#...)"` on SVG shapes | Supported |
| Stroke | Tailwind `border-[Npx] border-[#hex]` on boxes; SVG stroke attrs on paths, including stroke gradients | Supported; first stroke layer |
| Opacity, blend mode | Inline `opacity`, `mixBlendMode` | Supported |
| Drop shadow / glow / blur | Inline `boxShadow`, `filter: blur()` | Supported |
| Text | `<p>` with font size/family/line height/align/colour; newlines preserved | Supported |
| Line, polygon, star, arc, path | Inline `<svg>` with geometry from the document | Supported |
| Groups | Positioned wrapper; child components | Supported |
| Vector clipping masks | Group `clipChildId` becomes a `<clipPath>` from the leaf's geometry and transform | Supported; one leaf clip child |
| Images | `<img src="./assets/...">` with a content-addressed file beside the TSX | Supported |
| Effects combined with SVG paths | CSS on the wrapping `<svg>` | Partial |
| Fill stacks | First fill layer | Partial |
| Stroke stacks | First stroke layer | Partial |
| Stroke gradients on boxes | Solid stroke colour | Fallback |
| Pattern fills | Solid fill | Fallback |
| Freeform/mesh gradients | Solid fill | Fallback |
| Art brushes | Not emitted | Not exported |
| Text on a path | Straight text | Fallback |
| Vertical text | Horizontal text | Fallback |
| Threaded text | Independent frames | Fallback |
| Text gradients | Solid fill | Fallback |
| Image crop | Full asset | Fallback |
| Raster masks | Not emitted | Not exported |
| Image without an exportable asset | Component omitted | Not exported |
| Group as clipping mask | Not emitted | Not exported |
| Line or open arc as clipping mask | Not emitted | Not exported |
| Opacity masks | Not emitted | Not exported |
| Knockout groups | Not emitted | Not exported |
| Group rotation | Not emitted | Not exported |
| Node type with no mapping | Component omitted | Not exported |
<!-- matrix:end -->

## What comes next

- Image crop and raster-mask export, opacity-mask/knockout export, group rotation, and text gradients remain named
  warnings until a later slice maps them.
