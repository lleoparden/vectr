/**
 * Appearance panel (issue #28, rebuilt in the UI pass).
 *
 * The same values Properties edits, gathered the way Illustrator's Appearance panel gathers them: the
 * fill, the stroke, and the transparency of the selection in one stack, editing live. It is not a
 * second appearance model — every control calls the same actions Properties does, so the two panels
 * cannot disagree.
 */

import { findNode } from '../../doc/document.ts'
import { isGroup, isImage, isLeaf, isShape, isText, type DropShadow, type FillGradient, type FillLayer, type FreeformStop, type Glow, type GroupNode, type MeshGradient } from '../../doc/types.ts'
import { BLEND_MODES, type BlendMode, type StrokeLayer } from '../../doc/types.ts'
import { STROKE_ALIGNS, STROKE_CAPS, STROKE_JOINS } from '../../doc/strokeStyle.ts'
import { PATTERN_MOTIFS } from '../../doc/patterns.ts'
import { resizeMesh } from '../../doc/mesh.ts'
import { useEditorState } from '../../state/useEditorState.ts'
import {
  addFillLayer,
  addSelectionEffect,
  addStrokeLayer,
  createBrushFromSelection,
  gradientAngle,
  invertOpacityMask,
  linearGradientFrom,
  makeOpacityMask,
  moveEffect,
  moveFillLayer,
  moveStrokeLayer,
  newPatternFromSelection,
  releaseOpacityMask,
  removeEffect,
  removeFillLayer,
  removeStrokeLayer,
  setSelectionBlendMode,
  setSelectionBrush,
  setSelectionFill,
  setSelectionFreeform,
  setSelectionGradient,
  setSelectionGroupBlendMode,
  setSelectionGroupIsolated,
  setSelectionGroupKnockout,
  setSelectionGroupOpacity,
  setSelectionMesh,
  setSelectionOpacity,
  setSelectionPattern,
  setSelectionStroke,
  setSelectionStrokeAlign,
  toggleSelectionBlur,
  updateEffect,
  updateFillLayer,
  updatePattern,
  updateSelectionBlur,
  updateStrokeLayer,
} from '../actions.ts'
import { ColorField, NumberField, PercentField, Readout, Section, SelectField, TextField, ToggleField } from '../ui/components/fields.tsx'
import { Button } from '../ui/components/Button.tsx'
import { EmptyState } from '../ui/components/EmptyState.tsx'
import { parseDashPattern } from '../ui/dash.ts'

const BLENDS: readonly BlendMode[] = ['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten']

export function AppearancePanel() {
  const state = useEditorState()
  const id = state.selection[0]
  const node = id === undefined ? null : findNode(state.document, id)

  if (node === null || !isLeaf(node)) {
    if (node !== null && isGroup(node)) return <GroupAppearance group={node} />
    return (
      <EmptyState>{"\n        Select a shape, text object, or group. Groups carry appearance through their children.\n      "}</EmptyState>
    )
  }

  if (isImage(node)) {
    return (
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden" data-panel-body="appearance">
        <Section title="Image">
          <Readout label="Fill" value="none" />
          <PercentField
            label="Opacity"
            value={node.style.opacity}
            onChange={(percent) => setSelectionOpacity(percent / 100)}
          />
          <p className="text-[10px] leading-snug text-ink-faint">
            An image&apos;s appearance is its pixels; its asset and crop live in Properties.
          </p>
        </Section>
      </div>
    )
  }

  const gradient = node.style.gradient ?? null
  const fills = node.style.fills ?? null
  const patterns = state.document.patterns ?? []
  const activePattern =
    node.style.patternId === undefined ? null : (patterns.find((pattern) => pattern.id === node.style.patternId) ?? null)
  const freeform = node.style.freeform ?? null
  const mesh = node.style.mesh ?? null
  const brushes = state.document.brushes ?? []
  const activeBrush =
    node.style.brushId === undefined ? null : (brushes.find((brush) => brush.id === node.style.brushId) ?? null)
  const strokes = node.style.strokes ?? null
  const stroke = node.style.stroke
  const effects = node.style.effects ?? []
  const stackEffects = effects.filter((effect) => effect.type !== 'blur')
  const blur = effects.find((effect) => effect.type === 'blur') ?? null
  const defaultFreeform = (): FreeformStop[] => [
    { x: 0.2, y: 0.2, color: node.style.fill },
    { x: 0.8, y: 0.25, color: '#F3EEE8' },
    { x: 0.5, y: 0.8, color: '#1B1B1F' },
  ]
  const defaultMesh = (): MeshGradient => ({
    rows: 3,
    columns: 3,
    colors: [
      node.style.fill, '#F3EEE8', node.style.fill,
      '#F3EEE8', '#1B1B1F', '#F3EEE8',
      node.style.fill, '#F3EEE8', node.style.fill,
    ],
  })
  const updateMeshColor = (index: number, color: string) => {
    if (mesh === null) return
    setSelectionMesh({ ...mesh, colors: mesh.colors.map((value, position) => (position === index ? color : value)) })
  }
  const updateFreeform = (index: number, patch: Partial<FreeformStop>) => {
    if (freeform === null) return
    setSelectionFreeform(freeform.map((stop, position) => (position === index ? { ...stop, ...patch } : stop)))
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden" data-panel-body="appearance">
      <Section title="Fill">
        {fills === null ? (
          <>
            {freeform === null && mesh === null && activePattern === null && (
              <ColorField label="Colour" value={node.style.fill} onChange={(color) => setSelectionFill(color)} />
            )}
            {freeform === null && mesh === null && (
              <>
                <SelectField
                  label="Pattern"
                  value={activePattern === null ? 'none' : activePattern.name}
                  options={['none', ...patterns.map((pattern) => pattern.name)]}
                  onChange={(name) => {
                    const chosen = patterns.find((pattern) => pattern.name === name)
                    setSelectionPattern(name === 'none' || chosen === undefined ? null : chosen.id)
                  }}
                />
                {activePattern !== null && (
                  <>
                    <SelectField
                      label="Motif"
                      value={activePattern.motif}
                      options={PATTERN_MOTIFS}
                      onChange={(motif) => updatePattern(activePattern.id, { motif })}
                    />
                    <NumberField
                      label="Scale"
                      value={activePattern.scale}
                      min={2}
                      max={128}
                      step={1}
                      suffix="px"
                      onChange={(scale) => updatePattern(activePattern.id, { scale })}
                    />
                    <ColorField
                      label="Fore"
                      value={activePattern.foreground}
                      onChange={(foreground) => updatePattern(activePattern.id, { foreground })}
                    />
                    <ColorField
                      label="Back"
                      value={activePattern.background}
                      onChange={(background) => updatePattern(activePattern.id, { background })}
                    />
                  </>
                )}
                <Button
                  variant="quiet"
                  size="sm"
                  data={{ 'data-new-pattern': 'true' }}
                  onClick={() => newPatternFromSelection()}
                >
                  New pattern
                </Button>
              </>
            )}
            {freeform === null && mesh === null && activePattern === null && (
              <>
                <ToggleField
                  label="Linear gradient"
                  checked={gradient !== null}
                  onChange={(checked) =>
                    setSelectionGradient(checked ? linearGradientFrom(90, node.style.fill, '#ffffff') : null)
                  }
                />
                <ToggleField
                  label="Freeform gradient"
                  checked={false}
                  onChange={() => setSelectionFreeform(defaultFreeform())}
                />
                <ToggleField
                  label="Mesh gradient"
                  checked={false}
                  onChange={() => setSelectionMesh(defaultMesh())}
                />
              </>
            )}
            {mesh !== null && (
              <>
                <Readout label="Mesh" value={`${mesh.rows} x ${mesh.columns}`} />
                <div className="grid grid-cols-2 gap-1.5">
                  <NumberField
                    label="Rows"
                    value={mesh.rows}
                    min={2}
                    max={6}
                    step={1}
                    onChange={(rows) => setSelectionMesh(resizeMesh(mesh, rows, mesh.columns, node.style.fill))}
                  />
                  <NumberField
                    label="Columns"
                    value={mesh.columns}
                    min={2}
                    max={6}
                    step={1}
                    onChange={(columns) => setSelectionMesh(resizeMesh(mesh, mesh.rows, columns, node.style.fill))}
                  />
                </div>
                {Array.from({ length: mesh.rows }, (_, row) => (
                  <div
                    key={row}
                    data-mesh-row={row}
                    className="flex min-w-0 flex-col gap-1 rounded-ui border border-hairline/70 p-1.5"
                  >
                    {Array.from({ length: mesh.columns }, (_, column) => (
                      <ColorField
                        key={column}
                        label={`${row + 1}.${column + 1}`}
                        value={mesh.colors[row * mesh.columns + column] ?? node.style.fill}
                        onChange={(color) => updateMeshColor(row * mesh.columns + column, color)}
                      />
                    ))}
                  </div>
                ))}
                <ToggleField
                  label="Mesh gradient"
                  checked
                  onChange={(checked) => {
                    if (!checked) setSelectionMesh(null)
                  }}
                />
              </>
            )}
            {freeform !== null && mesh === null && (
              <>
                <Readout label="Freeform" value={`${freeform.length} point${freeform.length === 1 ? '' : 's'}`} />
                {freeform.map((stop, index) => (
                  <div
                    key={index}
                    data-freeform-point={index}
                    className="flex min-w-0 flex-col gap-1 rounded-ui border border-hairline/70 p-1.5"
                  >
                    <div className="flex min-w-0 items-center gap-0.5">
                      <span className="min-w-0 flex-1 truncate text-[10px] font-medium uppercase tracking-wide text-ink-faint">
                        Point {index + 1}
                      </span>
                      <Button
                        variant="quiet"
                        size="xs"
                        label={`Remove freeform point ${index + 1}`}
                        disabled={freeform.length <= 2}
                        onClick={() => setSelectionFreeform(freeform.filter((_, position) => position !== index))}
                      >
                        ×
                      </Button>
                    </div>
                    <ColorField
                      label="Colour"
                      value={stop.color}
                      onChange={(color) => updateFreeform(index, { color })}
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <NumberField
                        label="X"
                        value={Math.round(stop.x * 100)}
                        min={0}
                        max={100}
                        step={1}
                        suffix="%"
                        onChange={(x) => updateFreeform(index, { x: x / 100 })}
                      />
                      <NumberField
                        label="Y"
                        value={Math.round(stop.y * 100)}
                        min={0}
                        max={100}
                        step={1}
                        suffix="%"
                        onChange={(y) => updateFreeform(index, { y: y / 100 })}
                      />
                    </div>
                  </div>
                ))}
                <Button
                  variant="quiet"
                  size="sm"
                  data={{ 'data-add-freeform-point': 'true' }}
                  disabled={freeform.length >= 16}
                  onClick={() =>
                    setSelectionFreeform([...freeform, { x: 0.5, y: 0.5, color: node.style.fill }])
                  }
                >
                  Add point
                </Button>
                <ToggleField
                  label="Freeform gradient"
                  checked
                  onChange={(checked) => {
                    if (!checked) setSelectionFreeform(null)
                  }}
                />
              </>
            )}
          </>
        ) : (
          fills.map((layer, index) => (
            <FillLayerRow key={index} index={index} count={fills.length} layer={layer} />
          ))
        )}
        <Button
          variant="quiet"
          size="sm"
          disabled={activePattern !== null || freeform !== null || mesh !== null}
          data={{ 'data-add-fill': 'true' }}
          onClick={() => addFillLayer()}
        >
          Add fill layer
        </Button>
      </Section>

      <Section title="Stroke">
        {strokes === null ? (
          <>
            <SelectField
              label="Brush"
              value={activeBrush === null ? 'none' : activeBrush.name}
              options={['none', ...brushes.map((brush) => brush.name)]}
              onChange={(name) => {
                const chosen = brushes.find((brush) => brush.name === name)
                setSelectionBrush(name === 'none' || chosen === undefined ? null : chosen.id)
              }}
            />
            <Button
              variant="quiet"
              size="sm"
              data={{ 'data-new-brush': 'true' }}
              onClick={() => createBrushFromSelection()}
            >
              New brush from shape
            </Button>
            {activeBrush !== null && (
              <p className="text-[10px] leading-snug text-ink-faint">
                Brush art paints the stroke along the path; Weight scales it. Brush art supplies its own colours.
              </p>
            )}
            {activeBrush === null && (
              <ColorField
                label="Colour"
                value={stroke === null ? node.style.fill : stroke.color}
                onChange={(color) => setSelectionStroke({ color })}
              />
            )}
            <NumberField
              label="Weight"
              value={stroke === null ? 0 : stroke.width}
              min={0}
              max={100}
              step={0.5}
              suffix="px"
              onChange={(width) => setSelectionStroke({ width })}
            />
            {activeBrush === null && (
              <>
                <SelectField
                  label="Align"
                  value={stroke?.align ?? 'center'}
                  options={STROKE_ALIGNS}
                  onChange={(align) => setSelectionStrokeAlign(align)}
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <SelectField label="Cap" value={stroke?.cap ?? 'butt'} options={STROKE_CAPS} onChange={(cap) => setSelectionStroke({ cap })} />
                  <SelectField label="Join" value={stroke?.join ?? 'miter'} options={STROKE_JOINS} onChange={(join) => setSelectionStroke({ join })} />
                </div>
                <TextField
                  label="Dashes"
                  value={(stroke?.dash ?? []).join(' ')}
                  placeholder="solid"
                  onChange={(value) => setSelectionStroke({ dash: parseDashPattern(value) })}
                />
              </>
            )}
          </>
        ) : (
          strokes.map((layer, index) => (
            <StrokeLayerRow key={index} index={index} count={strokes.length} layer={layer} />
          ))
        )}
        <Button variant="quiet" size="sm" data={{ 'data-add-stroke': 'true' }} onClick={() => addStrokeLayer()}>Add stroke layer</Button>
        {strokes !== null && (
          <p className="text-[10px] leading-snug text-ink-faint">
            Layers paint bottom to top. The stack replaces the base stroke, and a layer keeps its own ends, dashes,
            and alignment.
          </p>
        )}
      </Section>

      <Section title="Transparency">
        <PercentField
          label="Opacity"
          value={node.style.opacity}
          onChange={(percent) => setSelectionOpacity(percent / 100)}
        />
        <SelectField
          label="Blend"
          value={node.style.blendMode ?? 'normal'}
          options={BLENDS}
          onChange={(mode) => setSelectionBlendMode(mode)}
        />
      </Section>

      <Section title="Effects">
        <p className="text-[10px] leading-snug text-ink-faint">
          Shadows and glows paint in list order beneath the object. Blur is an object filter and always applies after
          the stack.
        </p>
        {stackEffects.map((effect, stackIndex) => (
          <EffectRow
            key={effects.indexOf(effect)}
            index={effects.indexOf(effect)}
            stackIndex={stackIndex}
            stackLength={stackEffects.length}
            label={
              effect.type === 'dropShadow'
                ? `Drop shadow ${stackEffects.slice(0, stackIndex + 1).filter((entry) => entry.type === 'dropShadow').length}`
                : `Glow ${stackEffects.slice(0, stackIndex + 1).filter((entry) => entry.type === 'glow').length}`
            }
            effect={effect}
          />
        ))}
        <div className="grid grid-cols-2 gap-1.5">
          <Button
            variant="quiet"
            size="sm"
            label="Add drop shadow"
            data={{ 'data-add-shadow': 'true' }}
            disabled={effects.length >= 8}
            onClick={() => addSelectionEffect('dropShadow')}
          >
            Add shadow
          </Button>
          <Button
            variant="quiet"
            size="sm"
            label="Add glow"
            data={{ 'data-add-glow': 'true' }}
            disabled={effects.length >= 8}
            onClick={() => addSelectionEffect('glow')}
          >
            Add glow
          </Button>
        </div>
        <ToggleField label="Blur" checked={blur !== null} onChange={() => toggleSelectionBlur()} />
        {blur !== null && (
          <NumberField
            label="Radius"
            value={blur.radius}
            min={0}
            max={100}
            step={1}
            suffix="px"
            onChange={(radius) => updateSelectionBlur(radius)}
          />
        )}
      </Section>

      {isText(node) && (
        <Section title="Type">
          <Readout label="Font" value={node.fontFamily} />
          <Readout label="Size" value={`${node.fontSize} px`} />
          <Readout label="Align" value={node.align} />
        </Section>
      )}
    </div>
  )
}

/**
 * One shadow or glow in the effects stack. The stack paints beneath the object in list order, so
 * reordering here is a real paint-order change; blur is handled separately as an object filter.
 */
function EffectRow({
  index,
  stackIndex,
  stackLength,
  label,
  effect,
}: {
  index: number
  stackIndex: number
  stackLength: number
  label: string
  effect: DropShadow | Glow
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-ui border border-hairline/70 p-1.5" data-effect-index={index}>
      <div className="flex min-w-0 items-center gap-0.5">
        <span className="min-w-0 flex-1 truncate text-[10px] font-medium uppercase tracking-wide text-ink-faint">{label}</span>
        <Button
          variant="quiet"
          size="xs"
          label={`Move ${label} up`}
          disabled={stackIndex >= stackLength - 1}
          onClick={() => moveEffect(stackIndex, 1)}
        >
          ↑
        </Button>
        <Button
          variant="quiet"
          size="xs"
          label={`Move ${label} down`}
          disabled={stackIndex === 0}
          onClick={() => moveEffect(stackIndex, -1)}
        >
          ↓
        </Button>
        <Button variant="quiet" size="xs" label={`Remove ${label}`} onClick={() => removeEffect(index)}>
          ×
        </Button>
      </div>
      {effect.type === 'dropShadow' ? (
        <>
          <NumberField label="X" value={effect.x} min={-200} max={200} step={1} suffix="px" onChange={(x) => updateEffect(index, { x })} />
          <NumberField label="Y" value={effect.y} min={-200} max={200} step={1} suffix="px" onChange={(y) => updateEffect(index, { y })} />
          <NumberField
            label="Blur"
            value={effect.blur}
            min={0}
            max={100}
            step={1}
            suffix="px"
            onChange={(radius) => updateEffect(index, { blur: radius })}
          />
          <NumberField
            label="Opacity"
            value={Math.round(effect.opacity * 100)}
            min={0}
            max={100}
            step={1}
            suffix="%"
            onChange={(percent) => updateEffect(index, { opacity: percent / 100 })}
          />
          <ColorField label="Colour" value={effect.color} onChange={(color) => updateEffect(index, { color })} />
        </>
      ) : (
        <>
          <NumberField
            label="Radius"
            value={effect.radius}
            min={0}
            max={100}
            step={1}
            suffix="px"
            onChange={(radius) => updateEffect(index, { radius })}
          />
          <NumberField
            label="Opacity"
            value={Math.round(effect.opacity * 100)}
            min={0}
            max={100}
            step={1}
            suffix="%"
            onChange={(percent) => updateEffect(index, { opacity: percent / 100 })}
          />
          <ColorField label="Colour" value={effect.color} onChange={(color) => updateEffect(index, { color })} />
        </>
      )}
    </div>
  )
}

/**
 * A group's transparency: its children carry the paint, but the group can hold an opacity mask.
 * Illustrator puts mask make/release/invert in the Transparency panel, so that is where they are.
 */
function GroupAppearance({ group }: { group: GroupNode }) {
  const maskChild =
    group.maskChildId === undefined || group.maskChildId === null
      ? null
      : (group.children.find((child) => child.id === group.maskChildId) ?? null)
  const knockoutSupported = group.children.every((child) => isShape(child))
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden" data-panel-body="appearance">
      <Section title="Transparency">
        <PercentField
          label="Opacity"
          value={group.opacity ?? 1}
          onChange={(percent) => setSelectionGroupOpacity(percent / 100)}
        />
        <SelectField
          label="Blend"
          value={group.blendMode ?? 'normal'}
          options={BLEND_MODES}
          onChange={(mode) => setSelectionGroupBlendMode(mode)}
        />
        <ToggleField
          label="Isolate blending"
          checked={group.isolated === true}
          onChange={() => setSelectionGroupIsolated(group.isolated !== true)}
        />
        {knockoutSupported || group.knockout === true ? (
          <ToggleField
            label="Knockout group"
            checked={group.knockout === true}
            onChange={() => setSelectionGroupKnockout(group.knockout !== true)}
          />
        ) : (
          <p className="text-[10px] leading-snug text-ink-faint">
            Knockout needs only vector shapes in the group; groups, text, and images are not supported.
          </p>
        )}
        <Readout label="Mask" value={maskChild === null ? 'none' : maskChild.name} />
        <Button
          variant="quiet"
          size="sm"
          label="Make opacity mask"
          data={{ 'data-make-opacity-mask': 'true' }}
          disabled={group.children.length < 2}
          onClick={() => makeOpacityMask()}
        >
          Make opacity mask
        </Button>
        {maskChild !== null && (
          <>
            <ToggleField label="Invert mask" checked={group.maskInverted === true} onChange={() => invertOpacityMask()} />
            <Button
              variant="quiet"
              size="sm"
              label="Release opacity mask"
              data={{ 'data-release-opacity-mask': 'true' }}
              onClick={() => releaseOpacityMask()}
            >
              Release opacity mask
            </Button>
          </>
        )}
        <p className="text-[10px] leading-snug text-ink-faint">
          The mask is the group&apos;s topmost object: white reveals, black hides, and the object is not painted on
          its own. Select two objects to group and mask them in one step.
        </p>
      </Section>
    </div>
  )
}

/**
 * One row of the fill stack: the same per-layer controls strokes have had, plus a two-stop gradient.
 * The solid colour is the fallback the gradient is seeded from and what returns when it is removed.
 */
function FillLayerRow({ index, count, layer }: { index: number; count: number; layer: FillLayer }) {
  const number = index + 1
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-ui border border-hairline/70 p-1.5" data-fill-layer={index}>
      <div className="flex min-w-0 items-center gap-0.5">
        <span className="min-w-0 flex-1 truncate text-[10px] font-medium uppercase tracking-wide text-ink-faint">
          Fill {number}
        </span>
        <Button
          variant="quiet"
          size="xs"
          label={`Move fill ${number} up`}
          disabled={index >= count - 1}
          onClick={() => moveFillLayer(index, 1)}
        >
          ↑
        </Button>
        <Button
          variant="quiet"
          size="xs"
          label={`Move fill ${number} down`}
          disabled={index === 0}
          onClick={() => moveFillLayer(index, -1)}
        >
          ↓
        </Button>
        <Button
          variant="quiet"
          size="xs"
          label={`Remove fill ${number}`}
          data={{ 'data-remove-fill': String(index) }}
          onClick={() => removeFillLayer(index)}
        >
          ×
        </Button>
      </div>
      {layer.gradient === undefined && (
        <ColorField label="Colour" value={layer.color} onChange={(color) => updateFillLayer(index, { color })} />
      )}
      <LayerGradientFields
        gradient={layer.gradient}
        baseColor={layer.color}
        onChange={(gradient) =>
          updateFillLayer(index, {
            gradient,
            ...(gradient === null ? {} : { color: gradient.stops[0]?.color ?? layer.color }),
          })
        }
      />
      <NumberField
        label="Opacity"
        value={Math.round(layer.opacity * 100)}
        min={0}
        max={100}
        step={1}
        suffix="%"
        onChange={(percent) => updateFillLayer(index, { opacity: percent / 100 })}
      />
      <SelectField
        label="Blend"
        value={layer.blendMode ?? 'normal'}
        options={BLEND_MODES}
        onChange={(blendMode) => updateFillLayer(index, { blendMode })}
      />
    </div>
  )
}

/**
 * The per-layer gradient controls shared by fills and strokes. Deliberately two stops: the full
 * multi-stop editor still belongs to the single gradient in Properties until a row-selection model
 * exists, and a two-stop gradient is honest about that.
 */
function LayerGradientFields({
  gradient,
  baseColor,
  onChange,
}: {
  gradient: FillGradient | undefined
  baseColor: string
  onChange: (gradient: FillGradient | null) => void
}) {
  const first = gradient?.stops[0]?.color ?? baseColor
  const last = gradient === undefined ? '#ffffff' : (gradient.stops[gradient.stops.length - 1]?.color ?? '#ffffff')
  const angle = gradient === undefined ? 90 : gradientAngle(gradient)
  const setStop = (position: 'first' | 'last', color: string) => {
    if (gradient === undefined) return
    onChange({
      ...gradient,
      stops: gradient.stops.map((stop, index) =>
        position === 'first' ? (index === 0 ? { ...stop, color } : stop) : index === gradient.stops.length - 1 ? { ...stop, color } : stop,
      ),
    })
  }
  return (
    <>
      <ToggleField
        label="Gradient"
        checked={gradient !== undefined}
        onChange={(checked) => onChange(checked ? linearGradientFrom(90, baseColor, '#ffffff') : null)}
      />
      {gradient !== undefined && (
        <>
          <SelectField
            label="Type"
            value={gradient.type}
            options={['linear' as const, 'radial' as const]}
            onChange={(type) =>
              onChange(
                type === 'radial'
                  ? { ...gradient, type, from: { x: 0.5, y: 0.5 }, to: { x: 1, y: 0.5 } }
                  : { ...gradient, ...linearGradientFrom(gradientAngle(gradient), first, last), type, stops: gradient.stops },
              )
            }
          />
          {gradient.type === 'linear' && (
            <NumberField
              label="Angle"
              value={angle}
              min={-360}
              max={360}
              step={15}
              suffix="°"
              onChange={(next) => onChange({ ...linearGradientFrom(next, first, last), stops: gradient.stops })}
            />
          )}
          <ColorField label="From" value={first} onChange={(color) => setStop('first', color)} />
          <ColorField label="To" value={last} onChange={(color) => setStop('last', color)} />
        </>
      )}
    </>
  )
}

/**
 * One row of the stroke stack. Every field Illustrator's Stroke panel offers is here per layer,
 * because a stack of identical solid strokes is not an appearance stack — the ends, dashes, and
 * alignment are what make a second stroke look like a second stroke.
 */
function StrokeLayerRow({ index, count, layer }: { index: number; count: number; layer: StrokeLayer }) {
  const number = index + 1
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-ui border border-hairline/70 p-1.5" data-stroke-layer={index}>
      <div className="flex min-w-0 items-center gap-0.5">
        <span className="min-w-0 flex-1 truncate text-[10px] font-medium uppercase tracking-wide text-ink-faint">
          Stroke {number}
        </span>
        <Button
          variant="quiet"
          size="xs"
          label={`Move stroke ${number} up`}
          disabled={index >= count - 1}
          onClick={() => moveStrokeLayer(index, 1)}
        >
          ↑
        </Button>
        <Button
          variant="quiet"
          size="xs"
          label={`Move stroke ${number} down`}
          disabled={index === 0}
          onClick={() => moveStrokeLayer(index, -1)}
        >
          ↓
        </Button>
        <Button
          variant="quiet"
          size="xs"
          label={`Remove stroke ${number}`}
          data={{ 'data-remove-stroke': String(index) }}
          onClick={() => removeStrokeLayer(index)}
        >
          ×
        </Button>
      </div>
      {layer.gradient === undefined && (
        <ColorField label="Colour" value={layer.color} onChange={(color) => updateStrokeLayer(index, { color })} />
      )}
      <LayerGradientFields
        gradient={layer.gradient}
        baseColor={layer.color}
        onChange={(gradient) =>
          updateStrokeLayer(index, {
            gradient,
            ...(gradient === null ? {} : { color: gradient.stops[0]?.color ?? layer.color }),
          })
        }
      />
      <NumberField
        label="Weight"
        value={layer.width}
        min={0}
        max={1000}
        step={0.5}
        suffix="px"
        onChange={(width) => updateStrokeLayer(index, { width })}
      />
      <NumberField
        label="Opacity"
        value={Math.round(layer.opacity * 100)}
        min={0}
        max={100}
        step={1}
        suffix="%"
        onChange={(percent) => updateStrokeLayer(index, { opacity: percent / 100 })}
      />
      <SelectField label="Align" value={layer.align ?? 'center'} options={STROKE_ALIGNS} onChange={(align) => updateStrokeLayer(index, { align })} />
      <div className="grid grid-cols-2 gap-1.5">
        <SelectField label="Cap" value={layer.cap ?? 'butt'} options={STROKE_CAPS} onChange={(cap) => updateStrokeLayer(index, { cap })} />
        <SelectField label="Join" value={layer.join ?? 'miter'} options={STROKE_JOINS} onChange={(join) => updateStrokeLayer(index, { join })} />
      </div>
      <TextField
        label="Dashes"
        value={(layer.dash ?? []).join(' ')}
        placeholder="solid"
        onChange={(value) => updateStrokeLayer(index, { dash: parseDashPattern(value) })}
      />
      <SelectField
        label="Blend"
        value={layer.blendMode ?? 'normal'}
        options={BLEND_MODES}
        onChange={(blendMode) => updateStrokeLayer(index, { blendMode })}
      />
    </div>
  )
}
