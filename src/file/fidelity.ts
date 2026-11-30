/**
 * File-fidelity diagnostics (Phase 8).
 *
 * One pure analysis of the document against the three export formats, used by the File Fidelity
 * dialog and the published matrix. It names what is exact, what is approximated, and what is omitted
 * for the features this document actually uses.
 */

import type { Document, LayerNode } from '../doc/types.ts'
import { isGroup } from '../doc/types.ts'

export type FidelityReport = {
  format: 'SVG' | 'PDF' | 'AI'
  exact: string[]
  approximate: string[]
  omitted: string[]
}

type Used = {
  gradient: boolean
  pattern: boolean
  brush: boolean
  freeform: boolean
  mesh: boolean
  effects: boolean
  fills: boolean
  strokes: boolean
  widthProfile: boolean
  text: boolean
  areaText: boolean
  image: boolean
  maskClip: boolean
  knockout: boolean
  transparency: boolean
  blend: boolean
}

function usedFeatures(document: Document): Used {
  const used: Used = {
    gradient: false,
    pattern: false,
    brush: false,
    freeform: false,
    mesh: false,
    effects: false,
    fills: false,
    strokes: false,
    widthProfile: false,
    text: false,
    areaText: false,
    image: false,
    maskClip: false,
    knockout: false,
    transparency: false,
    blend: false,
  }
  const walk = (node: LayerNode) => {
    if (isGroup(node)) {
      if (node.clipChildId != null || node.maskChildId != null) used.maskClip = true
      if (node.knockout === true) used.knockout = true
      if ((node.opacity ?? 1) < 1) used.transparency = true
      if (node.blendMode !== undefined && node.blendMode !== 'normal') used.blend = true
      for (const child of node.children) walk(child)
      return
    }
    const style = node.style
    if (style.gradient !== null && style.gradient !== undefined) used.gradient = true
    if (style.patternId !== undefined) used.pattern = true
    if (style.brushId !== undefined) used.brush = true
    if (style.freeform !== undefined) used.freeform = true
    if (style.mesh !== undefined) used.mesh = true
    if (style.effects !== undefined && style.effects.length > 0) used.effects = true
    if (style.fills !== undefined) {
      used.fills = true
      if (style.fills.some((layer) => layer.gradient !== undefined)) used.gradient = true
    }
    if (style.strokes !== undefined) {
      used.strokes = true
      if (style.strokes.some((layer) => layer.gradient !== undefined)) used.gradient = true
    }
    if (style.stroke?.widthProfile !== undefined) used.widthProfile = true
    if (style.opacity < 1) used.transparency = true
    if (style.blendMode !== undefined && style.blendMode !== null && style.blendMode !== 'normal') used.blend = true
    if (node.type === 'text') {
      used.text = true
      if (node.textType === 'area') used.areaText = true
    }
    if (node.type === 'image') used.image = true
  }
  for (const child of document.root.children) walk(child)
  return used
}

function reportsFor(used: Used): FidelityReport[] {
  const svgExact = ['Shape geometry (rect, ellipse, line, polygon, star, arc, path)', 'Groups, transforms, and the active artboard', 'Solid fills and strokes with cap/join/dash']
  const svgApprox: string[] = ['Text is exported as one line; area wrapping and threading are not preserved']
  const svgOmitted: string[] = ['Images are omitted with a comment']
  const pdfExact = ['Shape geometry as editable paths', 'Groups, transforms, and the active artboard', 'Solid fills and strokes with cap/join/dash', 'Fill/stroke/group opacity and common blend modes']
  const pdfApprox: string[] = ['Text uses Helvetica, not the document font']
  const pdfOmitted: string[] = ['Images, effects, masks/clips, knockout, and width profiles']
  const aiExact = ['A normal one-page PDF page for viewers and Illustrator', 'Vectr’s exact layer tree via the embedded native manifest']
  const aiApprox = ['Illustrator sees the PDF page, not native Vectr layers', 'Text uses Helvetica; see the PDF approximations']
  const aiOmitted = ['Images (assets are not embedded)', 'Effects, masks/clips, knockout, and width profiles']

  if (used.gradient) {
    svgExact.push('Linear and radial gradients with multiple stops')
    pdfApprox.push('Gradients fall back to the solid fill')
    aiApprox.push('Gradients fall back to the solid fill')
  }
  if (used.text) {
    svgExact.push('Point text with size, family, alignment, and fill')
  }
  if (used.areaText) {
    svgApprox.push('Area text loses its wrapping box')
    pdfApprox.push('Area text is one line')
    aiApprox.push('Area text is one line')
  }
  if (used.pattern) {
    svgOmitted.push('Pattern fills fall back to the solid fill')
    pdfApprox.push('Pattern fills fall back to the solid fill')
    aiApprox.push('Pattern fills fall back to the solid fill')
  }
  if (used.brush) {
    svgOmitted.push('Art-brush strokes are not represented')
    pdfOmitted.push('Art-brush strokes')
    aiOmitted.push('Art-brush strokes')
  }
  if (used.freeform) {
    svgOmitted.push('Freeform-gradient fields are not represented')
    pdfApprox.push('Freeform gradients fall back to the solid fill')
    aiApprox.push('Freeform gradients fall back to the solid fill')
  }
  if (used.mesh) {
    svgOmitted.push('Mesh-gradient fields are not represented')
    pdfApprox.push('Mesh gradients fall back to the solid fill')
    aiApprox.push('Mesh gradients fall back to the solid fill')
  }
  if (used.fills || used.strokes) {
    pdfApprox.push('Only the first fill and stroke layer are exported')
    aiApprox.push('Only the first fill and stroke layer reach the PDF page')
  }
  if (used.effects) {
    svgOmitted.push('Drop shadows, glows, and blur are not represented')
  }
  if (used.maskClip) {
    svgOmitted.push('Group clipping and opacity masks are not represented')
  }
  if (used.knockout) svgOmitted.push('Knockout groups are not represented')
  if (used.widthProfile) svgOmitted.push('Stroke width profiles fall back to a uniform stroke')
  if (used.blend) {
    svgExact.push('Group and object blend modes')
  }
  if (used.transparency) {
    svgExact.push('Group and object opacity')
  }
  if (used.image) {
    svgOmitted.push('Images are omitted')
    pdfOmitted.push('Images')
    aiOmitted.push('Images')
  }

  return [
    {
      format: 'SVG',
      exact: [...new Set(svgExact)],
      approximate: [...new Set(svgApprox)],
      omitted: [...new Set(svgOmitted)],
    },
    {
      format: 'PDF',
      exact: [...new Set(pdfExact)],
      approximate: [...new Set(pdfApprox)],
      omitted: [...new Set(pdfOmitted)],
    },
    {
      format: 'AI',
      exact: [...new Set(aiExact)],
      approximate: [...new Set(aiApprox)],
      omitted: [...new Set(aiOmitted)],
    },
  ]
}

export function fidelityReports(document: Document): FidelityReport[] {
  return reportsFor(usedFeatures(document))
}
