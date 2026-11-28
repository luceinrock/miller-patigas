<script setup lang="ts">
import { computed } from 'vue'
import { useWorkspace } from '../../composables/workspaceContext'
import {
  buildMatrixLayerOrder,
  effectiveGrayscaleStackIndex,
} from '../../domain/matrix/layer-order'

const {
  catalog,
  workspace,
  movePlaneInstanceInStack,
  setGrayscaleStackIndex,
} = useWorkspace()

const planeCount = computed(() => workspace.planeInstances.length)

const effectiveGrayIndex = computed(() =>
  effectiveGrayscaleStackIndex(workspace),
)

const stackLayers = computed(() => {
  const tokens = buildMatrixLayerOrder(workspace)
  return tokens.map((token, index) => {
    if (token.kind === 'grayscale') {
      return {
        key: `gray-${index}`,
        title: 'Grayscale bar',
        kind: 'grayscale' as const,
      }
    }
    const inst = workspace.planeInstances.find(
      (p) => p.instanceId === token.instanceId,
    )
    if (!inst) return null
    const def = catalog.planeDefinitions.find(
      (p) => p.id === inst.planeDefinitionId,
    )
    const hue = def
      ? catalog.principalHues.find((h) => h.id === def.hueId)
      : undefined
    return {
      key: `plane-${token.instanceId}`,
      title: hue?.label ?? inst.planeDefinitionId,
      kind: 'plane' as const,
      instanceId: token.instanceId,
    }
  }).filter((row): row is NonNullable<typeof row> => row != null)
})

const grayscaleStackLabel = computed(() => {
  const n = planeCount.value
  const idx = effectiveGrayIndex.value
  if (!workspace.grayscaleVisible) return 'Hidden'
  if (n === 0) return 'Only layer'
  if (idx === 0) return 'Behind all hue grids'
  if (idx >= n) return 'In front of all hue grids'
  return `After ${idx} grid(s) · before grid ${idx + 1}`
})

function onGrayscaleStackInput(event: Event): void {
  const raw = Number((event.target as HTMLInputElement).value)
  setGrayscaleStackIndex(raw)
}

function canMovePlaneBack(instanceId: string): boolean {
  const i = workspace.planeInstances.findIndex((p) => p.instanceId === instanceId)
  return i > 0
}

function canMovePlaneForward(instanceId: string): boolean {
  const i = workspace.planeInstances.findIndex((p) => p.instanceId === instanceId)
  return i >= 0 && i < workspace.planeInstances.length - 1
}

function nudgeGrayscaleStack(delta: -1 | 1): void {
  const cur = effectiveGrayIndex.value
  const max = planeCount.value
  setGrayscaleStackIndex(Math.min(max, Math.max(0, cur + delta)))
}
</script>

<template>
  <fieldset class="controls">
    <legend>Draw order</legend>
    <p class="hint">Bottom of the list is painted first (appears behind). Grill stays on top.</p>
    <p v-if="!stackLayers.length" class="hint">Add hues to stack hue grids.</p>
  <ol v-else class="stack-list">
      <li v-for="row in stackLayers" :key="row.key" class="stack-row">
        <span class="name">{{ row.title }}</span>
        <span v-if="row.kind === 'grayscale'" class="tag">gray</span>
        <div v-if="row.kind === 'plane'" class="btns">
          <button
            type="button"
            class="btn"
            :disabled="!canMovePlaneBack(row.instanceId)"
            title="Send backward"
            @click="movePlaneInstanceInStack(row.instanceId, -1)"
          >
            ↓
          </button>
          <button
            type="button"
            class="btn"
            :disabled="!canMovePlaneForward(row.instanceId)"
            title="Bring forward"
            @click="movePlaneInstanceInStack(row.instanceId, 1)"
          >
            ↑
          </button>
        </div>
        <div v-else-if="workspace.grayscaleVisible" class="btns">
          <button
            type="button"
            class="btn"
            :disabled="effectiveGrayIndex <= 0"
            title="Send grayscale backward"
            @click="nudgeGrayscaleStack(-1)"
          >
            ↓
          </button>
          <button
            type="button"
            class="btn"
            :disabled="effectiveGrayIndex >= planeCount"
            title="Bring grayscale forward"
            @click="nudgeGrayscaleStack(1)"
          >
            ↑
          </button>
        </div>
      </li>
    </ol>
    <template v-if="workspace.grayscaleVisible && planeCount > 0">
      <label class="stack-slider">
        Grayscale insert slot (0–{{ planeCount }})
        <input
          type="range"
          min="0"
          :max="planeCount"
          step="1"
          :value="effectiveGrayIndex"
          aria-label="Grayscale position in draw stack"
          @input="onGrayscaleStackInput"
        />
        <span class="stack-desc">{{ grayscaleStackLabel }}</span>
      </label>
    </template>
  </fieldset>
</template>

<style scoped>
.controls {
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 0.5rem 0.6rem 0.65rem;
  margin: 0;
  font-size: 0.78rem;
}
legend {
  padding: 0 0.25rem;
  font-weight: 600;
}
.hint {
  margin: 0.25rem 0 0;
  font-size: 0.72rem;
  color: var(--text);
  line-height: 1.35;
}
.stack-list {
  list-style: none;
  margin: 0.45rem 0 0.5rem;
  padding: 0;
}
.stack-row {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0;
  border-bottom: 1px solid var(--border);
}
.stack-row:last-child {
  border-bottom: none;
}
.name {
  flex: 1;
  min-width: 0;
  font-size: 0.75rem;
  color: var(--text-h);
}
.tag {
  font-size: 0.62rem;
  text-transform: uppercase;
  color: var(--text);
}
.btns {
  display: flex;
  gap: 0.2rem;
}
.btn {
  width: 1.65rem;
  font: inherit;
  font-size: 0.8rem;
  padding: 0.1rem 0;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  cursor: pointer;
}
.btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.stack-slider {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-top: 0.35rem;
  font-size: 0.72rem;
  color: var(--text);
}
.stack-slider input {
  width: 100%;
  accent-color: var(--cull-accent);
}
.stack-desc {
  font-size: 0.68rem;
  color: var(--text);
}
</style>