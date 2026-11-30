# File fidelity

What Vectr preserves when it writes and reads SVG, PDF, and PDF-compatible `.ai` files. The same
matrix is available in the app under **File ▸ File Fidelity…**, computed from the current document so
it only names features that are actually used.

**Last updated:** 0.8.7. A missing row means the feature is not represented.

| Feature | SVG export | PDF export | AI (Vectr → Vectr) | Import |
| --- | --- | --- | --- | --- |
| Shape geometry (rect, ellipse, line, polygon, star, arc, path) | Exact | Exact as paths | Exact via native manifest | SVG/PDF paths; primitives become paths |
| Groups, transforms, active artboard | Exact | Exact | Exact | SVG transforms; PDF CTM baked into paths |
| Solid fills and strokes (cap/join/dash) | Exact | Exact | Exact | SVG/PDF |
| Linear/radial gradients | Exact, multi-stop | Fall back to solid | Exact via manifest | SVG gradients; PDF gradients are not recoverable |
| Fill/stroke stacks | First layer only | First layer only | Exact via manifest | Not from SVG/PDF |
| Patterns | Fall back to solid | Fall back to solid | Exact via manifest | Not from SVG/PDF |
| Art brushes | Omitted | Omitted | Exact via manifest | Not from SVG/PDF |
| Freeform gradients | Omitted | Fall back to solid | Exact via manifest | Not from SVG/PDF |
| Mesh gradients | Omitted | Fall back to solid | Exact via manifest | Not from SVG/PDF |
| Opacity and blend modes | Exact | Exact for common modes | Exact via manifest | SVG/PDF opacity where supported |
| Text | One line, document family | One line, Helvetica | Exact via manifest | SVG/PDF text as one line |
| Images | Omitted with a comment | Omitted | **Refused** (assets not embedded) | SVG/PDF images refused |
| Effects (shadow/glow/blur) | Omitted | Omitted | Exact via manifest | Not from SVG/PDF |
| Masks, clipping, knockout | Omitted | Omitted | Exact via manifest | Not from SVG/PDF |
| Stroke width profiles | Omitted | Omitted | Exact via manifest | Not from SVG/PDF |
| PDF bleed / TrimBox / crop marks | — | Exact | Exact as PDF page | **Import uses MediaBox**, so bleed pages open at page size |
| Native layer tree | — | — | Exact | Only from Vectr `.ai` with the manifest |

## Import refusals

- **SVG:** strict subset; arcs, matrix/skew transforms, external CSS/classes, images, filters, masks,
  patterns, brushes, freeform/mesh, and `use`/`symbol` refuse with named warnings.
- **PDF:** one page, uncompressed stream, Helvetica text, vector operators only. Compressed streams,
  images/shading, Type0 fonts, and unsupported operators refuse.
- **AI:** Vectr's manifest is preferred. External `.ai` files fall back to the PDF importer.

## What “exact” means

Exact means the exported file carries the feature with no documented loss, not that every viewer
renders identically. SVG and PDF fonts, for example, are resolved by the viewer. Vectr's own `.ai`
round-trip is exact for Vectr because it embeds the native manifest; Illustrator sees the PDF page,
not native Vectr layers.
