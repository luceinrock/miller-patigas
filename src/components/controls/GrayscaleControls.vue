<script setup lang="ts">
import { computed } from 'vue'
import { useWorkspace } from '../../composables/workspaceContext'

const { workspace, setGrayscalePlacement, setKeyboardTarget } = useWorkspace()

const opacityPercent = computed(() =>
  Math.round(workspace.grayscaleOpacity * 100),
)

function onOpacityInput(event: Event): void {
  const raw = Number((event.target as HTMLInputElement).value)
  const clamped = Math.min(100, Math.max(0, raw)) / 100
  setGrayscalePlacement({ grayscaleOpacity: clamped })
}
</script>

<template>
  <fieldset class="controls" tabindex="0" @focus="setKeyboardTarget('grayscale')">
    <legend>Grayscale layer</legend>
    <label class="check">
      <input
        type="checkbox"
        :checked="workspace.grayscaleVisible"
        @change="
          setGrayscalePlacement({
            grayscaleVisible: ($event.target as HTMLInputElement).checked,
          })
        "
      />
      Visible (participates in cull)
    </label>
    <label class="opacity-row">
      <span class="opacity-label">Opacity {{ opacityPercent }}%</span>
      <input
        class="opacity-slider"
        type="range"
        min="0"
        max="100"
        step="1"
        :value="opacityPercent"
        :disabled="!workspace.grayscaleVisible"
        aria-label="Grayscale layer opacity"
        @input="onOpacityInput"
      />
    </label>
    <div class="row">
      <label>
        X
        <input
          type="number"
          :value="workspace.grayscaleX"
          @input="
            setGrayscalePlacement({
              grayscaleX: Number(($event.target as HTMLInputElement).value),
            })
          "
        />
      </label>
      <label>
        Y
        <input
          type="number"
          :value="workspace.grayscaleY"
          @input="
            setGrayscalePlacement({
              grayscaleY: Number(($event.target as HTMLInputElement).value),
            })
          "
        />
      </label>
      <label>
        Rotation (°)
        <input
          type="number"
          step="15"
          :value="workspace.grayscaleOrientationDegrees"
          @input="
            setGrayscalePlacement({
              grayscaleOrientationDegrees: Number(
                ($event.target as HTMLInputElement).value,
              ),
            })
          "
        />
      </label>
    </div>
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
.check {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 0.35rem;
  cursor: pointer;
  color: var(--text);
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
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
.opacity-row {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin-bottom: 0.4rem;
}
.opacity-label {
  font-size: 0.72rem;
  color: var(--text);
}
.opacity-slider {
  width: 100%;
  accent-color: var(--text-h);
}
.opacity-slider:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>