# File fidelity

What Vectr preserves when it writes and reads SVG, SVGZ, PDF, and PDF-compatible `.ai` files. The same
matrix is available in the app under **File ▸ File Fidelity…**, computed from the current document so
it only names features that are actually used.

**Last updated:** 0.9.0. A missing row means the feature is not represented.

| Feature | SVG / SVGZ export | PDF export | AI (Vectr to Vectr) | Import |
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
| PDF bleed, TrimBox, crop marks | — | Exact | Exact as PDF page | **TrimBox-aware**: bleed pages reopen at trim size, marks ignored |
| Registration marks and colour bar | — | Exact | Exact as PDF page | Marks are in a second stream and are not imported as artwork |
| SVGZ container | Exact (gzip of the SVG) | — | — | `.svgz` is decompressed and read by the SVG importer |
| Native layer tree | — | — | Exact | Only from Vectr `.ai` with the manifest |

## Import refusals

- **SVG/SVGZ:** strict subset; arcs, matrix/skew transforms, external CSS/classes, images, filters, masks,
  patterns, brushes, freeform/mesh, and `use`/`symbol` refuse with named warnings.
- **PDF:** one page, uncompressed stream, Helvetica text, vector operators only. Compressed streams,
  images/shading, Type0 fonts, and unsupported operators refuse.
- **AI:** Vectr's manifest is preferred. External `.ai` files fall back to the PDF importer and refuse
  what the strict PDF subset cannot represent.

## What "exact" means

Exact means the exported file carries the feature with no documented loss, not that every viewer
renders identically. SVG and PDF fonts, for example, are resolved by the viewer; Vectr does not embed
a font in either format. Vectr's own `.ai` round-trip is exact for Vectr because it embeds the native
manifest; Illustrator sees the PDF page, not native Vectr layers.

## Phase 8 closure (0.9.0)

Phase 8 closed in scope with the formats above. Three limits are recorded rather than implied:

- **Illustrator-native `.ai` / EPS editing** is deferred. Adobe's private object format is not a public
  contract; the supported handoff is a PDF page plus Vectr's manifest.
- **Font embedding/subsetting** is deferred. PDF text uses Helvetica; SVG names the document family.
  Embedding Inter needs Type0/CID subsetting and a paired text importer.
- **PNG and JPEG export** ship (0.11.6); EPS, DXF, EMF/WMF, PSD, clipboard interchange, and linked-asset management are outside the shipped scope.
