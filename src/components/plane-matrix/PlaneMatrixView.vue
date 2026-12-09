<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { useWorkspace } from '../../composables/workspaceContext'
import { useCoarsePointer } from '../../composables/useCoarsePointer'
import { CHIP_GAP, CHIP_SIZE } from '../../domain/geometry/constants'
import { planeInstanceToSvgTransform } from '../../domain/geometry/svg'
import type { WorkspacePlaneInstance } from '../../domain/types'
import { chipLocalPolygonAt } from '../../domain/geometry/polygon'
import { grillLocalToWorld } from '../../domain/geometry/transform'
import { apertureToWorldPolygon, computeGrillPivot } from '../../domain/grill/workspace'
import { planeGridPixelSize } from '../../domain/plane/layoutBounds'
import { effectivePlaneSwatchHex } from '../../domain/plane/display-hex'
import {
  angleDegreesFromOriginClockwise,
  shortestAngleDeltaDegrees,
} from '../../domain/geometry/transform'
import { buildMatrixLayerOrder } from '../../domain/matrix/layer-order'
import { polygonPointsString } from './polygonPoints'
import { clientToSvgPoint } from './svgPointer'

const {
  catalog,
  workspace,
  culledSwatchIds,
  inspectSwatch,
  selectedPlaneInstanceId,
  selectPlaneInstance,
  updatePlaneInstance,
  setGrillTransform,
  setGrayscalePlacement,
  setKeyboardTarget,
} = useWorkspace()

const svgRef = ref<SVGSVGElement | null>(null)
const { coarse } = useCoarsePointer()

const TAP_SLOP_PX = 10
const orientHandleR = computed(() => (coarse.value ? 12 : 6))
const pivotHandleR = computed(() => (coarse.value ? 14 : 8))
const blockChipInspectUntil = ref(0)

const grill = computed(() =>
  catalog.grillDefinitions.find((g) => g.id === workspace.grillId),
)

const grillPivot = computed(() =>
  grill.value ? computeGrillPivot(grill.value) : { x: 0, y: 0 },
)

const grillPivotWorld = computed(() =>
  grillLocalToWorld(
    grillPivot.value.x,
    grillPivot.value.y,
    grillPivot.value,
    workspace.grillTransform,
  ),
)

const aperturePolygons = computed(() => {
  if (!grill.value) return []
  const pivot = grillPivot.value
  return grill.value.apertures.map((ap) =>
    apertureToWorldPolygon(ap, pivot, workspace.grillTransform),
  )
})

const planeGridSize = computed(() =>
  planeGridPixelSize(catalog.planeLayout.rows, catalog.planeLayout.columns),
)

const planeGroups = computed(() =>
  workspace.planeInstances.map((instance) => {
    const def = catalog.planeDefinitions.find(
      (p) => p.id === instance.planeDefinitionId,
    )
    if (!def) return null
    const hue = catalog.principalHues.find((h) => h.id === def.hueId)
    return {
      instance,
      label: hue?.label ?? def.id,
      swatches: def.swatches.map((swatch) => ({
        swatchId: swatch.id,
        hex: effectivePlaneSwatchHex(
          catalog,
          workspace,
          def.id,
          swatch,
        ),
        points: polygonPointsString(
          chipLocalPolygonAt(swatch.column, swatch.row, CHIP_SIZE, CHIP_GAP),
        ),
        culled: culledSwatchIds.value.has(swatch.id),
      })),
    }
  }).filter((g): g is NonNullable<typeof g> => g !== null),
)

const planeGroupById = computed(
  () => new Map(planeGroups.value.map((g) => [g.instance.instanceId, g])),
)

type ResolvedMatrixLayer =
  | { kind: 'plane'; key: string; group: (typeof planeGroups.value)[number] }
  | { kind: 'grayscale'; key: string }

const matrixLayers = computed((): ResolvedMatrixLayer[] => {
  const layers: ResolvedMatrixLayer[] = []
  for (const [index, token] of buildMatrixLayerOrder(workspace).entries()) {
    if (token.kind === 'plane') {
      const group = planeGroupById.value.get(token.instanceId)
      if (!group) continue
      layers.push({
        kind: 'plane',
        key: `plane-${token.instanceId}-${index}`,
        group,
      })
    } else {
      layers.push({ kind: 'grayscale', key: `grayscale-${index}` })
    }
  }
  return layers
})

const graySize = computed(() =>
  planeGridPixelSize(
    1,
    Math.max(1, catalog.grayscaleDefinition.swatches.length),
  ),
)

const grayscaleSwatches = computed(() =>
  workspace.grayscaleVisible
    ? catalog.grayscaleDefinition.swatches.map((swatch) => ({
        swatchId: swatch.id,
        hex: swatch.hex,
        points: polygonPointsString(
          chipLocalPolygonAt(swatch.column, swatch.row, CHIP_SIZE, CHIP_GAP),
        ),
        culled: culledSwatchIds.value.has(swatch.id),
      }))
    : [],
)

type DragKind =
  | 'plane'
  | 'plane-orient'
  | 'grayscale'
  | 'grayscale-orient'
  | 'grill'
  | 'grill-orient'

interface DragState {
  kind: DragKind
  pointerId: number
  anchorSvgX: number
  anchorSvgY: number
  startClientX: number
  startClientY: number
  moved: boolean
  instanceId?: string
  originX: number
  originY: number
  originOrientationDegrees?: number
  startPointerAngleDegrees?: number
}

const ORIENT_HANDLE_OFFSET = 10
const GRILL_ORIENT_ARM = 22

const orientHandleLocal = computed(() => ({
  cx: planeGridSize.value.width + ORIENT_HANDLE_OFFSET,
  cy: planeGridSize.value.height / 2,
}))

const grayOrientHandleLocal = computed(() => ({
  cx: graySize.value.width + ORIENT_HANDLE_OFFSET,
  cy: graySize.value.height / 2,
}))

const grillOrientGraphic = computed(() => {
  if (!grill.value) return null
  const pivot = grillPivot.value
  const t = workspace.grillTransform
  const pivotW = grillPivotWorld.value
  const stemEnd = grillLocalToWorld(
    pivot.x + GRILL_ORIENT_ARM,
    pivot.y,
    pivot,
    t,
  )
  const knob = grillLocalToWorld(
    pivot.x + GRILL_ORIENT_ARM + ORIENT_HANDLE_OFFSET,
    pivot.y,
    pivot,
    t,
  )
  return { pivotW, stemEnd, knob }
})

const drag = ref<DragState | null>(null)

function startDrag(
  event: PointerEvent,
  kind: DragKind,
  originX: number,
  originY: number,
  instanceId?: string,
): void {
  const svg = svgRef.value
  if (!svg) return
  event.preventDefault()
  const p = clientToSvgPoint(svg, event.clientX, event.clientY)
  drag.value = {
    kind,
    pointerId: event.pointerId,
    anchorSvgX: p.x,
    anchorSvgY: p.y,
    startClientX: event.clientX,
    startClientY: event.clientY,
    moved: false,
    instanceId,
    originX,
    originY,
  }
  if (kind === 'plane' && instanceId) {
    selectPlaneInstance(instanceId)
  }
  if (kind === 'plane' || kind === 'grayscale' || kind === 'grill') {
    setKeyboardTarget(kind)
  }
  svg.setPointerCapture(event.pointerId)
}

function beginOrientationDrag(
  event: PointerEvent,
  kind: Extract<DragKind, `${string}-orient`>,
  pivotX: number,
  pivotY: number,
  originOrientationDegrees: number,
  keyboardTarget: 'plane' | 'grayscale' | 'grill',
  instanceId?: string,
): void {
  const svg = svgRef.value
  if (!svg) return
  event.preventDefault()
  const p = clientToSvgPoint(svg, event.clientX, event.clientY)
  drag.value = {
    kind,
    pointerId: event.pointerId,
    anchorSvgX: p.x,
    anchorSvgY: p.y,
    startClientX: event.clientX,
    startClientY: event.clientY,
    moved: false,
    instanceId,
    originX: pivotX,
    originY: pivotY,
    originOrientationDegrees,
    startPointerAngleDegrees: angleDegreesFromOriginClockwise(
      p.x,
      p.y,
      pivotX,
      pivotY,
    ),
  }
  if (kind === 'plane-orient' && instanceId) selectPlaneInstance(instanceId)
  setKeyboardTarget(keyboardTarget)
  svg.setPointerCapture(event.pointerId)
}

function startPlaneOrientDrag(
  event: PointerEvent,
  instance: WorkspacePlaneInstance,
): void {
  beginOrientationDrag(
    event,
    'plane-orient',
    instance.x,
    instance.y,
    instance.orientationDegrees,
    'plane',
    instance.instanceId,
  )
}

function startGrayscaleOrientDrag(event: PointerEvent): void {
  beginOrientationDrag(
    event,
    'grayscale-orient',
    workspace.grayscaleX,
    workspace.grayscaleY,
    workspace.grayscaleOrientationDegrees,
    'grayscale',
  )
}

function startGrillOrientDrag(event: PointerEvent): void {
  const pivot = grillPivotWorld.value
  beginOrientationDrag(
    event,
    'grill-orient',
    pivot.x,
    pivot.y,
    workspace.grillTransform.rotationDegrees,
    'grill',
  )
}

function applyOrientationFromDrag(p: { x: number; y: number }, state: DragState): void {
  if (
    state.originOrientationDegrees == null ||
    state.startPointerAngleDegrees == null
  ) {
    return
  }
  const pointerAngle = angleDegreesFromOriginClockwise(
    p.x,
    p.y,
    state.originX,
    state.originY,
  )
  const delta = shortestAngleDeltaDegrees(
    state.startPointerAngleDegrees,
    pointerAngle,
  )
  const degrees = Math.round(state.originOrientationDegrees + delta)
  if (state.kind === 'plane-orient' && state.instanceId) {
    updatePlaneInstance(state.instanceId, { orientationDegrees: degrees })
  } else if (state.kind === 'grayscale-orient') {
    setGrayscalePlacement({ grayscaleOrientationDegrees: degrees })
  } else if (state.kind === 'grill-orient') {
    setGrillTransform({ rotationDegrees: degrees })
  }
}

function pointerMovedBeyondTapSlop(state: DragState, event: PointerEvent): void {
  if (state.moved) return
  const dx = event.clientX - state.startClientX
  const dy = event.clientY - state.startClientY
  if (Math.hypot(dx, dy) > TAP_SLOP_PX) state.moved = true
}

function onPointerMove(event: PointerEvent): void {
  const state = drag.value
  const svg = svgRef.value
  if (!state || !svg || state.pointerId !== event.pointerId) return
  pointerMovedBeyondTapSlop(state, event)
  const p = clientToSvgPoint(svg, event.clientX, event.clientY)
  const dx = Math.round(p.x - state.anchorSvgX)
  const dy = Math.round(p.y - state.anchorSvgY)
  if (state.kind === 'plane' && state.instanceId) {
    updatePlaneInstance(state.instanceId, {
      x: state.originX + dx,
      y: state.originY + dy,
    })
  } else if (state.kind.endsWith('-orient')) {
    applyOrientationFromDrag(p, state)
  } else if (state.kind === 'grayscale') {
    setGrayscalePlacement({
      grayscaleX: state.originX + dx,
      grayscaleY: state.originY + dy,
    })
  } else if (state.kind === 'grill') {
    setGrillTransform({
      translateX: state.originX + dx,
      translateY: state.originY + dy,
    })
  }
}

function endDrag(event: PointerEvent): void {
  const svg = svgRef.value
  const state = drag.value
  if (state?.pointerId === event.pointerId) {
    pointerMovedBeyondTapSlop(state, event)
    if (state.moved) {
      blockChipInspectUntil.value = performance.now() + 350
    }
    drag.value = null
    svg?.releasePointerCapture(event.pointerId)
  }
}

function inspectSwatchFromChip(swatchId: string): void {
  if (performance.now() < blockChipInspectUntil.value) return
  inspectSwatch(swatchId)
}

onUnmounted(() => {
  drag.value = null
})
</script>

<template>
  <div class="panel">
    <h2 class="heading">Plane matrix · grill</h2>
    <p class="hint sr-only">
      Drag frames, knobs, and grill pivot. Arrows grill · Shift plane · Alt grayscale.
    </p>
    <svg
      ref="svgRef"
      class="matrix"
      viewBox="0 0 320 200"
      tabindex="0"
      role="application"
      aria-label="Workspace with hue planes, grayscale, and grill apertures"
      @focus="setKeyboardTarget('grill')"
      @pointermove="onPointerMove"
      @pointerup="endDrag"
      @pointercancel="endDrag"
    >
      <rect class="mat" height="200" width="320" x="0" y="0" />
      <template v-for="layer in matrixLayers" :key="layer.key">
        <g
          v-if="layer.kind === 'plane'"
          class="plane-layer"
          :transform="
            planeInstanceToSvgTransform(
              layer.group.instance.x,
              layer.group.instance.y,
              layer.group.instance.orientationDegrees,
            )
          "
        >
            <rect
              class="plane-handle"
              :class="{
                selected:
                  selectedPlaneInstanceId === layer.group.instance.instanceId,
              }"
              :height="planeGridSize.height"
              :width="planeGridSize.width"
              x="0"
              y="0"
              role="presentation"
              @pointerdown="
                startDrag(
                  $event,
                  'plane',
                  layer.group.instance.x,
                  layer.group.instance.y,
                  layer.group.instance.instanceId,
                )
              "
            />
            <title>{{ layer.group.label }} plane</title>
            <line
              class="orient-stem"
              :class="{
                selected:
                  selectedPlaneInstanceId === layer.group.instance.instanceId,
              }"
              :x1="planeGridSize.width"
              :x2="orientHandleLocal.cx"
              :y1="orientHandleLocal.cy"
              :y2="orientHandleLocal.cy"
            />
            <circle
              class="orient-handle"
              :class="{
                selected:
                  selectedPlaneInstanceId === layer.group.instance.instanceId,
              }"
              :cx="orientHandleLocal.cx"
              :cy="orientHandleLocal.cy"
              :r="orientHandleR"
              role="button"
              aria-label="Rotate plane"
              @pointerdown.stop="
                startPlaneOrientDrag($event, layer.group.instance)
              "
            >
              <title>Drag to rotate {{ layer.group.label }} plane</title>
            </circle>
            <g
              v-for="sw in layer.group.swatches"
              :key="sw.swatchId"
              class="chip"
              :class="{ culled: sw.culled }"
            >
              <polygon
                :fill="sw.hex"
                :points="sw.points"
                stroke="currentColor"
                stroke-width="1"
                @pointerup.stop="inspectSwatchFromChip(sw.swatchId)"
              />
            </g>
        </g>
        <g
          v-else-if="layer.kind === 'grayscale' && grayscaleSwatches.length"
          class="grayscale-layer"
          :opacity="workspace.grayscaleOpacity"
          :transform="
            planeInstanceToSvgTransform(
              workspace.grayscaleX,
              workspace.grayscaleY,
              workspace.grayscaleOrientationDegrees,
            )
          "
        >
          <rect
            class="gray-handle"
            :height="graySize.height"
            :width="graySize.width"
            x="0"
            y="0"
            @pointerdown="
              startDrag(
                $event,
                'grayscale',
                workspace.grayscaleX,
                workspace.grayscaleY,
              )
            "
          />
          <line
            class="orient-stem gray"
            :x1="graySize.width"
            :x2="grayOrientHandleLocal.cx"
            :y1="grayOrientHandleLocal.cy"
            :y2="grayOrientHandleLocal.cy"
          />
          <circle
            class="orient-handle gray"
            :cx="grayOrientHandleLocal.cx"
            :cy="grayOrientHandleLocal.cy"
            :r="orientHandleR"
            role="button"
            aria-label="Rotate grayscale bar"
            @pointerdown.stop="startGrayscaleOrientDrag($event)"
          >
            <title>Drag to rotate grayscale bar</title>
          </circle>
          <g
            v-for="chip in grayscaleSwatches"
            :key="chip.swatchId"
            class="chip grayscale"
            :class="{ culled: chip.culled }"
          >
            <polygon
              :fill="chip.hex"
              :points="chip.points"
              stroke="currentColor"
              stroke-width="1"
              @pointerup.stop="inspectSwatchFromChip(chip.swatchId)"
            />
          </g>
        </g>
      </template>
      <g class="grill-layer">
        <polygon
          v-for="(poly, i) in aperturePolygons"
          :key="`ap-${i}`"
          class="aperture"
          :points="polygonPointsString(poly)"
        />
      </g>
      <template v-if="grillOrientGraphic">
        <line
          class="orient-stem grill"
          :x1="grillOrientGraphic.pivotW.x"
          :x2="grillOrientGraphic.stemEnd.x"
          :y1="grillOrientGraphic.pivotW.y"
          :y2="grillOrientGraphic.stemEnd.y"
        />
        <circle
          class="orient-handle grill"
          :cx="grillOrientGraphic.knob.x"
          :cy="grillOrientGraphic.knob.y"
          :r="orientHandleR"
          role="button"
          aria-label="Rotate grill"
          @pointerdown.stop="startGrillOrientDrag($event)"
        >
          <title>Drag to rotate grill around pivot</title>
        </circle>
      </template>
      <circle
        :cx="grillPivotWorld.x"
        :cy="grillPivotWorld.y"
        :r="pivotHandleR"
        class="pivot-handle"
        @pointerdown="
          startDrag(
            $event,
            'grill',
            workspace.grillTransform.translateX,
            workspace.grillTransform.translateY,
          )
        "
      />
    </svg>
    <p class="transform-readout">
      Grill: translate ({{ workspace.grillTransform.translateX }},
      {{ workspace.grillTransform.translateY }}), rot
      {{ workspace.grillTransform.rotationDegrees }}°, mirror X
      {{ workspace.grillTransform.mirroredX ? 'on' : 'off' }}
    </p>
  </div>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  flex: 1;
  min-height: 0;
}
.heading {
  font-size: 1rem;
  margin: 0;
  font-weight: 600;
}
.hint,
.transform-readout {
  margin: 0;
  font-size: 0.75rem;
  color: var(--text);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}
.matrix {
  width: 100%;
  flex: 1;
  min-height: 0;
  height: auto;
  max-height: 100%;
  border: 1px solid var(--border);
  border-radius: 4px;
  color: var(--text-h);
  touch-action: none;
  outline: none;
}
.matrix:focus-visible {
  box-shadow: inset 0 0 0 2px var(--cull-accent);
}
.mat {
  fill: var(--bg);
}
.plane-handle,
.gray-handle {
  fill: rgba(45, 106, 79, 0.06);
  stroke: var(--border);
  stroke-width: 1;
  cursor: grab;
}
.plane-handle.selected {
  stroke: var(--cull-accent);
  stroke-width: 2;
}
.gray-handle {
  fill: rgba(90, 90, 90, 0.08);
}
.plane-handle:active,
.gray-handle:active,
.orient-handle:active,
.pivot-handle:active {
  cursor: grabbing;
}
.orient-stem {
  stroke: var(--border);
  stroke-width: 1;
  pointer-events: none;
}
.orient-stem.selected {
  stroke: var(--cull-accent);
}
.orient-stem.gray {
  stroke: rgba(90, 90, 90, 0.55);
}
.orient-stem.grill {
  stroke: var(--accent, #8b5cf6);
  opacity: 0.75;
}
.orient-handle {
  fill: #0d9488;
  opacity: 0.85;
  cursor: grab;
  stroke: var(--bg);
  stroke-width: 1.5;
}
.orient-handle.selected {
  fill: #14b8a6;
  stroke: var(--cull-accent);
  stroke-width: 2;
}
.orient-handle.grill {
  fill: var(--accent, #8b5cf6);
  opacity: 0.9;
}
.orient-handle.gray {
  fill: #64748b;
  opacity: 0.9;
}
.chip.culled polygon {
  stroke-width: 2.5;
  stroke: var(--cull-accent, #2d6a4f);
  filter: drop-shadow(0 0 2px var(--cull-accent, #2d6a4f));
}
.chip.grayscale polygon {
  opacity: 1;
}
.aperture {
  fill: rgba(170, 59, 255, 0.08);
  stroke: var(--accent, #8b5cf6);
  stroke-width: 2;
  stroke-dasharray: 4 3;
  pointer-events: none;
}
.pivot-handle {
  fill: var(--accent, #8b5cf6);
  opacity: 0.75;
  cursor: grab;
  stroke: var(--bg);
  stroke-width: 1.5;
}
</style>