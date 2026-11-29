/**
 * Appearance panel (issue #28, rebuilt in the UI pass).
 *
 * The same values Properties edits, gathered the way Illustrator's Appearance panel gathers them: the
 * fill, the stroke, and the transparency of the selection in one stack, editing live. It is not a
 * second appearance model — every control calls the same actions Properties does, so the two panels
 * cannot disagree.
 */

import { findNode } from '../../doc/document.ts'
import { isGroup, isImage, isLeaf, isText, type FillGradient, type FillLayer, type GroupNode } from '../../doc/types.ts'
import { BLEND_MODES, type BlendMode, type StrokeLayer } from '../../doc/types.ts'
import { STROKE_ALIGNS, STROKE_CAPS, STROKE_JOINS } from '../../doc/strokeStyle.ts'
import { useEditorState } from '../../state/useEditorState.ts'
import {
  addFillLayer,
  addStrokeLayer,
  gradientAngle,
  invertOpacityMask,
  linearGradientFrom,
  makeOpacityMask,
  moveFillLayer,
  moveStrokeLayer,
  releaseOpacityMask,
  removeFillLayer,
  removeStrokeLayer,
  setSelectionBlendMode,
  setSelectionFill,
  setSelectionGradient,
  setSelectionOpacity,
  setSelectionStroke,
  setSelectionStrokeAlign,
  toggleSelectionBlur,
  toggleSelectionGlow,
  toggleSelectionShadow,
  updateFillLayer,
  updateSelectionBlur,
  updateSelectionGlow,
  updateSelectionShadow,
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
  const strokes = node.style.strokes ?? null
  const stroke = node.style.stroke
  const shadow = node.style.effects?.find((effect) => effect.type === 'dropShadow') ?? null
  const blur = node.style.effects?.find((effect) => effect.type === 'blur') ?? null
  const glow = node.style.effects?.find((effect) => effect.type === 'glow') ?? null

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden" data-panel-body="appearance">
      <Section title="Fill">
        {fills === null ? (
          <ColorField label="Colour" value={node.style.fill} onChange={(color) => setSelectionFill(color)} />
        ) : (
          fills.map((layer, index) => (
            <FillLayerRow key={index} index={index} count={fills.length} layer={layer} />
          ))
        )}
        {fills === null && (
          <ToggleField
            label="Linear gradient"
            checked={gradient !== null}
            onChange={(checked) =>
              setSelectionGradient(checked ? linearGradientFrom(90, node.style.fill, '#ffffff') : null)
            }
          />
        )}
        <Button variant="quiet" size="sm" data={{ 'data-add-fill': 'true' }} onClick={() => addFillLayer()}>
          Add fill layer
        </Button>
      </Section>

      <Section title="Stroke">
        {strokes === null ? (
          <>
            <ColorField
              label="Colour"
              value={stroke === null ? node.style.fill : stroke.color}
              onChange={(color) => setSelectionStroke({ color })}
            />
            <NumberField
              label="Weight"
              value={stroke === null ? 0 : stroke.width}
              min={0}
              max={100}
              step={0.5}
              suffix="px"
              onChange={(width) => setSelectionStroke({ width })}
            />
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
        <ToggleField label="Drop shadow" checked={shadow !== null} onChange={() => toggleSelectionShadow()} />
        <ToggleField label="Glow" checked={glow !== null} onChange={() => toggleSelectionGlow()} />
        {glow !== null && (
          <>
            <NumberField
              label="Radius"
              value={glow.radius}
              min={0}
              max={100}
              step={1}
              suffix="px"
              onChange={(radius) => updateSelectionGlow({ radius })}
            />
            <PercentField
              label="Opacity"
              value={glow.opacity}
              onChange={(percent) => updateSelectionGlow({ opacity: percent / 100 })}
            />
            <ColorField label="Colour" value={glow.color} onChange={(color) => updateSelectionGlow({ color })} />
          </>
        )}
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
        {shadow !== null && (
          <>
            <NumberField
              label="X"
              value={shadow.x}
              min={-200}
              max={200}
              step={1}
              suffix="px"
              onChange={(x) => updateSelectionShadow({ x })}
            />
            <NumberField
              label="Y"
              value={shadow.y}
              min={-200}
              max={200}
              step={1}
              suffix="px"
              onChange={(y) => updateSelectionShadow({ y })}
            />
            <NumberField
              label="Blur"
              value={shadow.blur}
              min={0}
              max={100}
              step={1}
              suffix="px"
              onChange={(blur) => updateSelectionShadow({ blur })}
            />
            <PercentField
              label="Opacity"
              value={shadow.opacity}
              onChange={(percent) => updateSelectionShadow({ opacity: percent / 100 })}
            />
            <ColorField label="Colour" value={shadow.color} onChange={(color) => updateSelectionShadow({ color })} />
          </>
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
 * A group's transparency: its children carry the paint, but the group can hold an opacity mask.
 * Illustrator puts mask make/release/invert in the Transparency panel, so that is where they are.
 */
function GroupAppearance({ group }: { group: GroupNode }) {
  const maskChild =
    group.maskChildId === undefined || group.maskChildId === null
      ? null
      : (group.children.find((child) => child.id === group.maskChildId) ?? null)
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden" data-panel-body="appearance">
      <Section title="Transparency">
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
