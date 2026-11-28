<script setup lang="ts">
import { computed } from 'vue'
import { useWorkspace } from '../../composables/workspaceContext'

const {
  catalog,
  workspace,
  selectedPlaneInstanceId,
  selectPlaneInstance,
  updatePlaneInstance,
  movePlaneInstanceInStack,
  setKeyboardTarget,
  setRicherPlaneColors,
} = useWorkspace()

const instances = computed(() => workspace.planeInstances)

const selected = computed(() =>
  instances.value.find((i) => i.instanceId === selectedPlaneInstanceId.value),
)

const selectedStackIndex = computed(() => {
  if (!selectedPlaneInstanceId.value) return -1
  return instances.value.findIndex(
    (i) => i.instanceId === selectedPlaneInstanceId.value,
  )
})

function labelForInstance(planeDefinitionId: string): string {
  const def = catalog.planeDefinitions.find((p) => p.id === planeDefinitionId)
  const hue = def
    ? catalog.principalHues.find((h) => h.id === def.hueId)
    : undefined
  return hue?.label ?? planeDefinitionId
}
</script>

<template>
  <fieldset class="controls" tabindex="0" @focus="setKeyboardTarget('plane')">
    <legend>Plane instances</legend>
    <label class="check richer">
      <input
        type="checkbox"
        :checked="workspace.richerPlaneColors"
        @change="
          setRicherPlaneColors(
            ($event.target as HTMLInputElement).checked,
          )
        "
      />
      Richer planes
    </label>
    <p class="hint richer-hint">
      Wider placeholder ramps on each 3×5 grid (screen only; not historical
      pigments).
    </p>
    <p v-if="!instances.length" class="hint">Select hues on the wheel to add planes.</p>
    <template v-else>
      <label class="pick">
        Active plane
        <select
          :value="selectedPlaneInstanceId ?? ''"
          @change="
            selectPlaneInstance(
              ($event.target as HTMLSelectElement).value || null,
            )
          "
        >
          <option value="">—</option>
          <option
            v-for="inst in instances"
            :key="inst.instanceId"
            :value="inst.instanceId"
          >
            {{ labelForInstance(inst.planeDefinitionId) }}
          </option>
        </select>
      </label>
      <template v-if="selected">
        <div class="row">
          <label>
            X
            <input
              type="number"
              :value="selected.x"
              @input="
                updatePlaneInstance(selected.instanceId, {
                  x: Number(($event.target as HTMLInputElement).value),
                })
              "
            />
          </label>
          <label>
            Y
            <input
              type="number"
              :value="selected.y"
              @input="
                updatePlaneInstance(selected.instanceId, {
                  y: Number(($event.target as HTMLInputElement).value),
                })
              "
            />
          </label>
          <label>
            Orientation (°)
            <input
              type="number"
              step="15"
              :value="selected.orientationDegrees"
              @input="
                updatePlaneInstance(selected.instanceId, {
                  orientationDegrees: Number(
                    ($event.target as HTMLInputElement).value,
                  ),
                })
              "
            />
          </label>
        </div>
        <div class="stack-btns">
          <button
            type="button"
            class="btn"
            :disabled="selectedStackIndex <= 0"
            @click="
              movePlaneInstanceInStack(selected.instanceId, -1)
            "
          >
            Send grid back
          </button>
          <button
            type="button"
            class="btn"
            :disabled="selectedStackIndex < 0 || selectedStackIndex >= instances.length - 1"
            @click="
              movePlaneInstanceInStack(selected.instanceId, 1)
            "
          >
            Bring grid forward
          </button>
        </div>
      </template>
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
.check.richer {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0.25rem 0 0;
  cursor: pointer;
  color: var(--text-h);
  font-size: 0.78rem;
}
.richer-hint {
  margin-top: 0.2rem;
  font-size: 0.68rem;
}
.hint {
  margin: 0.25rem 0 0;
  font-size: 0.75rem;
  color: var(--text);
}
.pick {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  width: 100%;
}
select {
  font: inherit;
  padding: 0.25rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  color: var(--text-h);
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  color: var(--text);
}
input[type='number'] {
  width: 4.5rem;
  font: inherit;
  padding: 0.2rem 0.35rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  color: var(--text-h);
}
.stack-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.45rem;
}
.btn {
  font: inherit;
  font-size: 0.72rem;
  padding: 0.25rem 0.45rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  cursor: pointer;
}
.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>